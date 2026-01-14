import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

const db = admin.firestore();

/**
 * نظام العُهدة التلقائي
 * يتم تنفيذه عند قبول المندوب للطلب
 */
export const createSettlement = functions.firestore
  .document('orders/{orderId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();

    // إذا تم قبول الطلب
    if (before.status === 'pending' && after.status === 'accepted') {
      const agentId = after.agentId;
      const orderId = context.params.orderId;
      const amount = after.amount;
      const commission = after.commission;

      try {
        // الحصول على بيانات المندوب
        const agentDoc = await db.collection('agents').doc(agentId).get();
        const agent = agentDoc.data();

        if (!agent) {
          throw new Error('Agent not found');
        }

        // التحقق من أن المندوب لديه رصيد كافي
        // (في حالة الطلبات المدفوعة مقدماً)
        if (agent.balance < 0) {
          throw new Error('Insufficient balance');
        }

        // إنشاء سجل العُهدة
        const settlementRef = db.collection('settlements').doc();
        await settlementRef.set({
          id: settlementRef.id,
          agentId: agentId,
          orderId: orderId,
          restaurantId: after.restaurantId,
          amount: amount,
          commission: commission,
          netAmount: amount - commission, // المبلغ الذي يجب تسليمه
          status: 'pending', // قيد الانتظار
          createdAt: admin.firestore.Timestamp.now(),
          updatedAt: admin.firestore.Timestamp.now(),
        });

        // تسجيل المعاملة
        const transactionRef = db.collection('transactions').doc();
        await transactionRef.set({
          id: transactionRef.id,
          agentId: agentId,
          orderId: orderId,
          type: 'debit', // خصم من رصيد المندوب
          amount: amount,
          description: `عُهدة طلب #${orderId.slice(0, 8)}`,
          createdAt: admin.firestore.Timestamp.now(),
        });

        // تحديث رصيد المندوب
        await db.collection('agents').doc(agentId).update({
          balance: agent.balance - amount,
          totalDeliveries: (agent.totalDeliveries || 0) + 1,
        });

        console.log(`Settlement created for order ${orderId}`);
      } catch (error) {
        console.error('Error creating settlement:', error);
        // إرجاع الطلب إلى حالة pending
        await db.collection('orders').doc(orderId).update({
          status: 'pending',
          agentId: null,
        });
      }
    }

    // إذا تم تسليم الطلب
    if (before.status === 'picked' && after.status === 'delivered') {
      const agentId = after.agentId;
      const orderId = context.params.orderId;

      try {
        // تحديث حالة العُهدة
        const settlementQuery = await db
          .collection('settlements')
          .where('orderId', '==', orderId)
          .limit(1)
          .get();

        if (!settlementQuery.empty) {
          const settlementDoc = settlementQuery.docs[0];
          const settlement = settlementDoc.data();

          // تحديث حالة العُهدة إلى مكتملة
          await settlementDoc.ref.update({
            status: 'completed',
            deliveredAt: admin.firestore.Timestamp.now(),
          });

          // إضافة المبلغ المستحق إلى رصيد المندوب
          const agentDoc = await db.collection('agents').doc(agentId).get();
          const agent = agentDoc.data();

          await db.collection('agents').doc(agentId).update({
            balance: (agent?.balance || 0) + settlement.commission,
          });

          // تسجيل معاملة الإضافة
          const transactionRef = db.collection('transactions').doc();
          await transactionRef.set({
            id: transactionRef.id,
            agentId: agentId,
            orderId: orderId,
            type: 'credit', // إضافة إلى الرصيد
            amount: settlement.commission,
            description: `عمولة طلب #${orderId.slice(0, 8)}`,
            createdAt: admin.firestore.Timestamp.now(),
          });
        }

        console.log(`Settlement completed for order ${orderId}`);
      } catch (error) {
        console.error('Error completing settlement:', error);
      }
    }
  });

/**
 * منع المندوب من استقبال طلبات جديدة إذا:
 * 1. تجاوز الرصيد حد معين (سالب)
 * 2. لم تُسلم عُهدة سابقة
 * 3. الحساب غير موثق
 */
export const validateAgentEligibility = functions.https.onCall(
  async (data, context) => {
    const agentId = data.agentId;

    try {
      // التحقق من المصادقة
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'User must be authenticated'
        );
      }

      // الحصول على بيانات المندوب
      const agentDoc = await db.collection('agents').doc(agentId).get();
      const agent = agentDoc.data();

      if (!agent) {
        throw new functions.https.HttpsError('not-found', 'Agent not found');
      }

      // التحقق من الشروط
      const errors: string[] = [];

      // 1. التحقق من الرصيد
      if (agent.balance < -1000) {
        errors.push('الرصيد متجاوز الحد المسموح');
      }

      // 2. التحقق من العُهدات المعلقة
      const pendingSettlements = await db
        .collection('settlements')
        .where('agentId', '==', agentId)
        .where('status', '==', 'pending')
        .get();

      if (pendingSettlements.size > 0) {
        errors.push('لديك عُهدات معلقة يجب تسليمها');
      }

      // 3. التحقق من حالة الحساب
      if (agent.status !== 'active') {
        errors.push('حسابك غير مفعل');
      }

      if (errors.length > 0) {
        return {
          eligible: false,
          errors: errors,
        };
      }

      return {
        eligible: true,
        errors: [],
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

/**
 * منع تغيير حالة الطلب بدون ترتيب منطقي
 */
export const validateOrderStatusChange = functions.firestore
  .document('orders/{orderId}')
  .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();

    const validTransitions: Record<string, string[]> = {
      pending: ['accepted', 'cancelled'],
      accepted: ['picked', 'cancelled'],
      picked: ['delivered', 'cancelled'],
      delivered: [],
      cancelled: [],
    };

    const currentStatus = before.status;
    const newStatus = after.status;

    if (!validTransitions[currentStatus]?.includes(newStatus)) {
      console.error(
        `Invalid status transition: ${currentStatus} -> ${newStatus}`
      );
      // إرجاع الحالة السابقة
      await change.after.ref.update({
        status: currentStatus,
      });
    }
  });
