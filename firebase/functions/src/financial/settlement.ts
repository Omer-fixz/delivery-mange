import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

const db = admin.firestore();

/**
 * نظام العُهدة المالي
 * يتم تنفيذه عند تسليم الطلب
 */

// ==================== أنواع البيانات ====================

interface Order {
  id: string;
  agentId: string;
  restaurantId: string;
  orderTotal: number;
  deliveryFee: number;
  platformCommission: number;
  agentCommission: number;
  status: string;
  cashCollected: boolean;
  deliveredAt?: number;
}

interface Agent {
  id: string;
  name: string;
  phone: string;
  active: boolean;
  currentBalance: number;
  maxAllowedBalance: number;
  totalCollected: number;
  totalSettled: number;
  lastSettlementAt?: number;
}

interface LedgerEntry {
  id: string;
  agentId: string;
  orderId: string;
  type: 'collection' | 'settlement' | 'adjustment';
  amount: number;
  description: string;
  balanceBefore: number;
  balanceAfter: number;
  createdAt: number;
  createdBy: string;
}

// ==================== عند تسليم الطلب ====================

/**
 * Trigger: عند تحديث حالة الطلب إلى "delivered"
 * الوظيفة: حساب العُهدة وتحديث أرصدة المندوب
 */
export const onOrderDelivered = functions.firestore
  .document('orders/{orderId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data() as Order;
    const after = change.after.data() as Order;
    const orderId = context.params.orderId;

    // تحقق من تغيير الحالة إلى delivered
    if (before.status !== 'delivered' && after.status === 'delivered') {
      try {
        await processOrderDelivery(after, orderId);
      } catch (error) {
        console.error('Error processing order delivery:', error);
        // إرجاع الحالة السابقة في حالة الخطأ
        await db.collection('orders').doc(orderId).update({
          status: before.status,
        });
        throw error;
      }
    }
  });

/**
 * معالجة تسليم الطلب
 */
async function processOrderDelivery(order: Order, orderId: string) {
  const agentRef = db.collection('agents').doc(order.agentId);
  const agentDoc = await agentRef.get();
  const agent = agentDoc.data() as Agent;

  if (!agent) {
    throw new Error(`Agent ${order.agentId} not found`);
  }

  // إذا تم جمع النقد من العميل
  if (order.cashCollected) {
    // حساب المبلغ الذي يجب على المندوب تسليمه
    const amountToSettle = order.orderTotal - order.agentCommission;

    // تحديث رصيد المندوب
    const newBalance = agent.currentBalance + amountToSettle;

    // تسجيل العملية في السجل المالي
    const ledgerEntry: LedgerEntry = {
      id: db.collection('ledger').doc().id,
      agentId: order.agentId,
      orderId: orderId,
      type: 'collection',
      amount: amountToSettle,
      description: `جمع نقد من الطلب #${orderId.slice(0, 8)}`,
      balanceBefore: agent.currentBalance,
      balanceAfter: newBalance,
      createdAt: Date.now(),
      createdBy: 'system',
    };

    // تحديث بيانات المندوب
    await agentRef.update({
      currentBalance: newBalance,
      totalCollected: agent.totalCollected + order.orderTotal,
      lastUpdatedAt: Date.now(),
    });

    // تسجيل العملية
    await db.collection('ledger').doc(ledgerEntry.id).set(ledgerEntry);

    // تحديث بيانات المطعم
    const restaurantRef = db.collection('restaurants').doc(order.restaurantId);
    const restaurantDoc = await restaurantRef.get();
    const restaurant = restaurantDoc.data();

    if (restaurant) {
      await restaurantRef.update({
        totalDue: (restaurant.totalDue || 0) + order.orderTotal,
        totalOrders: (restaurant.totalOrders || 0) + 1,
      });
    }

    // التحقق من تجاوز الحد الأقصى للرصيد
    if (newBalance > agent.maxAllowedBalance) {
      console.warn(
        `Agent ${order.agentId} balance exceeded max allowed: ${newBalance}`
      );
      // يمكن إرسال إشعار للإدارة هنا
    }
  }
}

// ==================== حساب الرصيد ====================

/**
 * حساب رصيد المندوب الحالي
 * currentBalance = مجموع (orderTotal - agentCommission) - مجموع settlements
 */
export const calculateAgentBalance = functions.https.onCall(
  async (data, context) => {
    const agentId = data.agentId;

    if (!context.auth) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'User must be authenticated'
      );
    }

    try {
      // الحصول على جميع الطلبات المسلمة للمندوب
      const ordersSnapshot = await db
        .collection('orders')
        .where('agentId', '==', agentId)
        .where('status', '==', 'delivered')
        .where('cashCollected', '==', true)
        .get();

      let totalCollected = 0;
      ordersSnapshot.docs.forEach((doc) => {
        const order = doc.data() as Order;
        totalCollected += order.orderTotal - order.agentCommission;
      });

      // الحصول على جميع التسويات
      const settlementsSnapshot = await db
        .collection('settlements')
        .where('agentId', '==', agentId)
        .get();

      let totalSettled = 0;
      settlementsSnapshot.docs.forEach((doc) => {
        const settlement = doc.data();
        totalSettled += settlement.amount;
      });

      const currentBalance = totalCollected - totalSettled;

      return {
        agentId,
        totalCollected,
        totalSettled,
        currentBalance,
        calculatedAt: Date.now(),
      };
    } catch (error) {
      console.error('Error calculating balance:', error);
      throw new functions.https.HttpsError(
        'internal',
        'Error calculating balance'
      );
    }
  }
);

// ==================== منع التلاعب ====================

/**
 * التحقق من أهلية المندوب لاستقبال طلبات جديدة
 */
export const validateAgentEligibility = functions.https.onCall(
  async (data, context) => {
    const agentId = data.agentId;

    if (!context.auth) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'User must be authenticated'
      );
    }

    try {
      const agentDoc = await db.collection('agents').doc(agentId).get();
      const agent = agentDoc.data() as Agent;

      if (!agent) {
        throw new functions.https.HttpsError('not-found', 'Agent not found');
      }

      const errors: string[] = [];

      // 1. التحقق من أن الحساب نشط
      if (!agent.active) {
        errors.push('حسابك غير مفعل');
      }

      // 2. التحقق من الرصيد
      if (agent.currentBalance > agent.maxAllowedBalance) {
        errors.push(
          `رصيدك تجاوز الحد المسموح: ${agent.currentBalance} ج.س`
        );
      }

      // 3. التحقق من وجود طلبات معلقة
      const pendingOrders = await db
        .collection('orders')
        .where('agentId', '==', agentId)
        .where('status', 'in', ['pending', 'accepted', 'picked'])
        .get();

      if (pendingOrders.size > 0) {
        errors.push(`لديك ${pendingOrders.size} طلبات معلقة`);
      }

      return {
        eligible: errors.length === 0,
        errors,
        agentId,
        currentBalance: agent.currentBalance,
        maxAllowedBalance: agent.maxAllowedBalance,
      };
    } catch (error) {
      console.error('Error validating agent eligibility:', error);
      throw new functions.https.HttpsError(
        'internal',
        'Error validating eligibility'
      );
    }
  }
);

// ==================== منع تعديل الطلب بعد التسليم ====================

/**
 * منع أي تعديل على الطلب بعد التسليم
 */
export const preventOrderModificationAfterDelivery = functions.firestore
  .document('orders/{orderId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data() as Order;
    const after = change.after.data() as Order;

    // إذا كان الطلب مسلم بالفعل
    if (before.status === 'delivered') {
      // تحقق من أي تغيير في الحقول المهمة
      if (
        before.orderTotal !== after.orderTotal ||
        before.agentCommission !== after.agentCommission ||
        before.cashCollected !== after.cashCollected
      ) {
        throw new Error(
          'Cannot modify order after delivery. Contact support.'
        );
      }
    }
  });
