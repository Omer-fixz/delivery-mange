import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

const db = admin.firestore();

/**
 * إنشاء طلب تسوية جديد
 */
export const createSettlement = functions.https.onCall(
  async (data, context) => {
    const { agentId, amount, method, notes } = data;

    try {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'User must be authenticated'
        );
      }

      // التحقق من أن المندوب يطلب تسويته فقط
      if (context.auth.uid !== agentId && !isAdmin(context.auth.uid)) {
        throw new functions.https.HttpsError(
          'permission-denied',
          'You can only create your own settlement'
        );
      }

      // التحقق من صحة البيانات
      if (!amount || amount <= 0) {
        throw new functions.https.HttpsError(
          'invalid-argument',
          'Amount must be greater than 0'
        );
      }

      if (!method || !['cash', 'transfer'].includes(method)) {
        throw new functions.https.HttpsError(
          'invalid-argument',
          'Invalid settlement method'
        );
      }

      // الحصول على بيانات المندوب
      const agentDoc = await db.collection('agents').doc(agentId).get();
      const agent = agentDoc.data();

      if (!agent) {
        throw new functions.https.HttpsError('not-found', 'Agent not found');
      }

      // التحقق من أن المندوب لديه رصيد كافي
      if (agent.balance < amount) {
        throw new functions.https.HttpsError(
          'failed-precondition',
          `Insufficient balance. Current balance: ${agent.balance}`
        );
      }

      // إنشاء سجل التسوية
      const settlementRef = db.collection('settlements').doc();
      await settlementRef.set({
        id: settlementRef.id,
        agentId: agentId,
        amount: amount,
        method: method,
        status: 'pending', // قيد الانتظار
        notes: notes || '',
        createdAt: admin.firestore.Timestamp.now(),
        updatedAt: admin.firestore.Timestamp.now(),
        approvedBy: null,
        approvedAt: null,
      });

      // تسجيل في السجل المالي
      const ledgerRef = db.collection('ledger').doc();
      await ledgerRef.set({
        id: ledgerRef.id,
        agentId: agentId,
        type: 'settlement_request',
        amount: amount,
        description: `طلب تسوية بمبلغ ${amount} ج.س`,
        settlementId: settlementRef.id,
        createdAt: admin.firestore.Timestamp.now(),
      });

      return {
        success: true,
        settlementId: settlementRef.id,
        message: 'Settlement request created successfully',
      };
    } catch (error) {
      console.error('Error creating settlement:', error);
      throw new functions.https.HttpsError(
        'internal',
        'Error creating settlement'
      );
    }
  }
);

/**
 * الموافقة على طلب التسوية
 */
export const approveSettlement = functions.https.onCall(
  async (data, context) => {
    const { settlementId } = data;

    try {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'User must be authenticated'
        );
      }

      if (!isAdmin(context.auth.uid)) {
        throw new functions.https.HttpsError(
          'permission-denied',
          'Only admins can approve settlements'
        );
      }

      // الحصول على بيانات التسوية
      const settlementDoc = await db.collection('settlements').doc(settlementId).get();
      const settlement = settlementDoc.data();

      if (!settlement) {
        throw new functions.https.HttpsError('not-found', 'Settlement not found');
      }

      if (settlement.status !== 'pending') {
        throw new functions.https.HttpsError(
          'failed-precondition',
          'Settlement is not pending'
        );
      }

      // الحصول على بيانات المندوب
      const agentDoc = await db.collection('agents').doc(settlement.agentId).get();
      const agent = agentDoc.data();

      if (!agent) {
        throw new functions.https.HttpsError('not-found', 'Agent not found');
      }

      // التحقق من الرصيد مرة أخرى
      if (agent.balance < settlement.amount) {
        throw new functions.https.HttpsError(
          'failed-precondition',
          'Insufficient balance'
        );
      }

      // تحديث التسوية
      await settlementDoc.ref.update({
        status: 'completed',
        approvedBy: context.auth.uid,
        approvedAt: admin.firestore.Timestamp.now(),
        updatedAt: admin.firestore.Timestamp.now(),
      });

      // تحديث رصيد المندوب
      await db.collection('agents').doc(settlement.agentId).update({
        balance: agent.balance - settlement.amount,
        totalSettled: (agent.totalSettled || 0) + settlement.amount,
        lastSettlementAt: admin.firestore.Timestamp.now(),
      });

      // تسجيل في السجل المالي
      const ledgerRef = db.collection('ledger').doc();
      await ledgerRef.set({
        id: ledgerRef.id,
        agentId: settlement.agentId,
        type: 'settlement_approved',
        amount: settlement.amount,
        description: `تم الموافقة على تسوية بمبلغ ${settlement.amount} ج.س`,
        settlementId: settlementId,
        approvedBy: context.auth.uid,
        createdAt: admin.firestore.Timestamp.now(),
      });

      return {
        success: true,
        message: 'Settlement approved successfully',
      };
    } catch (error) {
      console.error('Error approving settlement:', error);
      throw new functions.https.HttpsError(
        'internal',
        'Error approving settlement'
      );
    }
  }
);

/**
 * رفض طلب التسوية
 */
export const rejectSettlement = functions.https.onCall(
  async (data, context) => {
    const { settlementId, reason } = data;

    try {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'User must be authenticated'
        );
      }

      if (!isAdmin(context.auth.uid)) {
        throw new functions.https.HttpsError(
          'permission-denied',
          'Only admins can reject settlements'
        );
      }

      // الحصول على بيانات التسوية
      const settlementDoc = await db.collection('settlements').doc(settlementId).get();
      const settlement = settlementDoc.data();

      if (!settlement) {
        throw new functions.https.HttpsError('not-found', 'Settlement not found');
      }

      if (settlement.status !== 'pending') {
        throw new functions.https.HttpsError(
          'failed-precondition',
          'Settlement is not pending'
        );
      }

      // تحديث التسوية
      await settlementDoc.ref.update({
        status: 'rejected',
        rejectionReason: reason || '',
        rejectedBy: context.auth.uid,
        rejectedAt: admin.firestore.Timestamp.now(),
        updatedAt: admin.firestore.Timestamp.now(),
      });

      // تسجيل في السجل المالي
      const ledgerRef = db.collection('ledger').doc();
      await ledgerRef.set({
        id: ledgerRef.id,
        agentId: settlement.agentId,
        type: 'settlement_rejected',
        amount: settlement.amount,
        description: `تم رفض تسوية بمبلغ ${settlement.amount} ج.س - السبب: ${reason || 'بدون سبب'}`,
        settlementId: settlementId,
        rejectedBy: context.auth.uid,
        createdAt: admin.firestore.Timestamp.now(),
      });

      return {
        success: true,
        message: 'Settlement rejected successfully',
      };
    } catch (error) {
      console.error('Error rejecting settlement:', error);
      throw new functions.https.HttpsError(
        'internal',
        'Error rejecting settlement'
      );
    }
  }
);

/**
 * تسوية حساب المطعم
 */
export const settleRestaurantAccount = functions.https.onCall(
  async (data, context) => {
    const { restaurantId, amount, method, notes } = data;

    try {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'User must be authenticated'
        );
      }

      if (!isAdmin(context.auth.uid)) {
        throw new functions.https.HttpsError(
          'permission-denied',
          'Only admins can settle restaurant accounts'
        );
      }

      // التحقق من صحة البيانات
      if (!amount || amount <= 0) {
        throw new functions.https.HttpsError(
          'invalid-argument',
          'Amount must be greater than 0'
        );
      }

      // الحصول على بيانات المطعم
      const restaurantDoc = await db.collection('restaurants').doc(restaurantId).get();
      const restaurant = restaurantDoc.data();

      if (!restaurant) {
        throw new functions.https.HttpsError('not-found', 'Restaurant not found');
      }

      // التحقق من أن المطعم لديه مستحقات
      if ((restaurant.totalDue || 0) < amount) {
        throw new functions.https.HttpsError(
          'failed-precondition',
          `Amount exceeds pending balance. Pending: ${restaurant.totalDue || 0}`
        );
      }

      // إنشاء سجل التسوية
      const settlementRef = db.collection('restaurantSettlements').doc();
      await settlementRef.set({
        id: settlementRef.id,
        restaurantId: restaurantId,
        amount: amount,
        method: method || 'transfer',
        status: 'completed',
        notes: notes || '',
        settledBy: context.auth.uid,
        createdAt: admin.firestore.Timestamp.now(),
      });

      // تحديث بيانات المطعم
      await db.collection('restaurants').doc(restaurantId).update({
        totalDue: (restaurant.totalDue || 0) - amount,
        totalPaid: (restaurant.totalPaid || 0) + amount,
        lastSettlementAt: admin.firestore.Timestamp.now(),
      });

      // تسجيل في السجل المالي
      const ledgerRef = db.collection('ledger').doc();
      await ledgerRef.set({
        id: ledgerRef.id,
        restaurantId: restaurantId,
        type: 'restaurant_settlement',
        amount: amount,
        description: `تسوية حساب المطعم بمبلغ ${amount} ج.س`,
        settlementId: settlementRef.id,
        settledBy: context.auth.uid,
        createdAt: admin.firestore.Timestamp.now(),
      });

      return {
        success: true,
        settlementId: settlementRef.id,
        message: 'Restaurant account settled successfully',
      };
    } catch (error) {
      console.error('Error settling restaurant account:', error);
      throw new functions.https.HttpsError(
        'internal',
        'Error settling restaurant account'
      );
    }
  }
);

/**
 * دالة مساعدة للتحقق من أن المستخدم Admin
 */
async function isAdmin(uid: string): Promise<boolean> {
  try {
    const adminDoc = await db.collection('admins').doc(uid).get();
    return adminDoc.exists && adminDoc.data()?.role === 'admin';
  } catch {
    return false;
  }
}
