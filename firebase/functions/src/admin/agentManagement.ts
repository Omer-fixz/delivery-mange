import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

const db = admin.firestore();

/**
 * التحقق من أن المستخدم Admin
 */
async function isAdmin(uid: string): Promise<boolean> {
  try {
    const adminDoc = await db.collection('admins').doc(uid).get();
    return adminDoc.exists && adminDoc.data()?.role === 'admin';
  } catch {
    return false;
  }
}

/**
 * إنشاء سجل Log إداري
 */
async function createAdminLog(
  action: string,
  targetId: string,
  performedBy: string,
  beforeData: any,
  afterData: any,
  context: functions.https.CallableContext
) {
  try {
    // الحصول على بيانات Admin
    const adminDoc = await db.collection('admins').doc(performedBy).get();
    const adminData = adminDoc.data();

    // الحصول على IP Address
    const ipAddress = context.rawRequest.headers['x-forwarded-for'] ||
      context.rawRequest.connection.remoteAddress ||
      'unknown';

    // إنشاء سجل Log
    const logRef = db.collection('admin_logs').doc();
    await logRef.set({
      id: logRef.id,
      action: action,
      targetType: 'agent',
      targetId: targetId,
      performedBy: performedBy,
      performedByPhone: adminData?.phone || 'unknown',
      beforeData: beforeData,
      afterData: afterData,
      timestamp: admin.firestore.Timestamp.now(),
      ipAddress: ipAddress,
      status: 'success',
    });

    return logRef.id;
  } catch (error) {
    console.error('Error creating admin log:', error);
    throw error;
  }
}

/**
 * إيقاف المندوب (Suspend)
 * - تعيين status إلى "suspended"
 * - الحفاظ على البيانات
 * - تسجيل Log
 */
export const suspendAgent = functions.https.onCall(async (data, context) => {
  const { agentId } = data;

  try {
    // التحقق من المصادقة
    if (!context.auth) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'User must be authenticated'
      );
    }

    // التحقق من أن المستخدم Admin
    const adminCheck = await isAdmin(context.auth.uid);
    if (!adminCheck) {
      throw new functions.https.HttpsError(
        'permission-denied',
        'Only admins can suspend agents'
      );
    }

    // التحقق من صحة agentId
    if (!agentId || typeof agentId !== 'string') {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Invalid agent ID'
      );
    }

    // الحصول على بيانات المندوب
    const agentDoc = await db.collection('agents').doc(agentId).get();
    if (!agentDoc.exists) {
      throw new functions.https.HttpsError(
        'not-found',
        'Agent not found'
      );
    }

    const agentData = agentDoc.data();

    // التحقق من أن المندوب غير محذوف
    if (agentData?.deletedAt) {
      throw new functions.https.HttpsError(
        'failed-precondition',
        'Cannot suspend a deleted agent'
      );
    }

    // التحقق من أن المندوب ليس مُيقفاً بالفعل
    if (agentData?.status === 'suspended') {
      throw new functions.https.HttpsError(
        'failed-precondition',
        'Agent is already suspended'
      );
    }

    // حفظ البيانات القديمة
    const beforeData = { ...agentData };

    // تحديث حالة المندوب
    const updateData = {
      status: 'suspended',
      suspendedAt: admin.firestore.Timestamp.now(),
      suspendedBy: context.auth.uid,
    };

    await db.collection('agents').doc(agentId).update(updateData);

    // الحصول على البيانات الجديدة
    const updatedDoc = await db.collection('agents').doc(agentId).get();
    const afterData = updatedDoc.data();

    // تسجيل Log
    await createAdminLog(
      'SUSPEND_AGENT',
      agentId,
      context.auth.uid,
      beforeData,
      afterData,
      context
    );

    return {
      success: true,
      message: 'Agent suspended successfully',
      agentId: agentId,
      newStatus: 'suspended',
    };
  } catch (error: any) {
    console.error('Error suspending agent:', error);

    // تسجيل الخطأ
    if (context.auth) {
      try {
        const adminDoc = await db.collection('admins').doc(context.auth.uid).get();
        const adminData = adminDoc.data();
        const ipAddress = context.rawRequest.headers['x-forwarded-for'] ||
          context.rawRequest.connection.remoteAddress ||
          'unknown';

        const errorLogRef = db.collection('admin_logs').doc();
        await errorLogRef.set({
          id: errorLogRef.id,
          action: 'SUSPEND_AGENT',
          targetType: 'agent',
          targetId: data.agentId || 'unknown',
          performedBy: context.auth.uid,
          performedByPhone: adminData?.phone || 'unknown',
          timestamp: admin.firestore.Timestamp.now(),
          ipAddress: ipAddress,
          status: 'error',
          error: error.message,
        });
      } catch (logError) {
        console.error('Error logging error:', logError);
      }
    }

    if (error instanceof functions.https.HttpsError) {
      throw error;
    }

    throw new functions.https.HttpsError(
      'internal',
      'Error suspending agent'
    );
  }
});

/**
 * إعادة تشغيل المندوب (Activate)
 * - تعيين status إلى "active"
 * - تسجيل Log
 */
export const activateAgent = functions.https.onCall(async (data, context) => {
  const { agentId } = data;

  try {
    // التحقق من المصادقة
    if (!context.auth) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'User must be authenticated'
      );
    }

    // التحقق من أن المستخدم Admin
    const adminCheck = await isAdmin(context.auth.uid);
    if (!adminCheck) {
      throw new functions.https.HttpsError(
        'permission-denied',
        'Only admins can activate agents'
      );
    }

    // التحقق من صحة agentId
    if (!agentId || typeof agentId !== 'string') {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Invalid agent ID'
      );
    }

    // الحصول على بيانات المندوب
    const agentDoc = await db.collection('agents').doc(agentId).get();
    if (!agentDoc.exists) {
      throw new functions.https.HttpsError(
        'not-found',
        'Agent not found'
      );
    }

    const agentData = agentDoc.data();

    // التحقق من أن المندوب غير محذوف
    if (agentData?.deletedAt) {
      throw new functions.https.HttpsError(
        'failed-precondition',
        'Cannot activate a deleted agent'
      );
    }

    // التحقق من أن المندوب ليس مُفعلاً بالفعل
    if (agentData?.status === 'active') {
      throw new functions.https.HttpsError(
        'failed-precondition',
        'Agent is already active'
      );
    }

    // حفظ البيانات القديمة
    const beforeData = { ...agentData };

    // تحديث حالة المندوب
    const updateData = {
      status: 'active',
      activatedAt: admin.firestore.Timestamp.now(),
      activatedBy: context.auth.uid,
    };

    await db.collection('agents').doc(agentId).update(updateData);

    // الحصول على البيانات الجديدة
    const updatedDoc = await db.collection('agents').doc(agentId).get();
    const afterData = updatedDoc.data();

    // تسجيل Log
    await createAdminLog(
      'ACTIVATE_AGENT',
      agentId,
      context.auth.uid,
      beforeData,
      afterData,
      context
    );

    return {
      success: true,
      message: 'Agent activated successfully',
      agentId: agentId,
      newStatus: 'active',
    };
  } catch (error: any) {
    console.error('Error activating agent:', error);

    // تسجيل الخطأ
    if (context.auth) {
      try {
        const adminDoc = await db.collection('admins').doc(context.auth.uid).get();
        const adminData = adminDoc.data();
        const ipAddress = context.rawRequest.headers['x-forwarded-for'] ||
          context.rawRequest.connection.remoteAddress ||
          'unknown';

        const errorLogRef = db.collection('admin_logs').doc();
        await errorLogRef.set({
          id: errorLogRef.id,
          action: 'ACTIVATE_AGENT',
          targetType: 'agent',
          targetId: data.agentId || 'unknown',
          performedBy: context.auth.uid,
          performedByPhone: adminData?.phone || 'unknown',
          timestamp: admin.firestore.Timestamp.now(),
          ipAddress: ipAddress,
          status: 'error',
          error: error.message,
        });
      } catch (logError) {
        console.error('Error logging error:', logError);
      }
    }

    if (error instanceof functions.https.HttpsError) {
      throw error;
    }

    throw new functions.https.HttpsError(
      'internal',
      'Error activating agent'
    );
  }
});

/**
 * حذف المندوب (Soft Delete)
 * - تعيين deletedAt timestamp
 * - الحفاظ على البيانات للتدقيق
 * - تسجيل Log
 */
export const softDeleteAgent = functions.https.onCall(async (data, context) => {
  const { agentId, reason } = data;

  try {
    // التحقق من المصادقة
    if (!context.auth) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'User must be authenticated'
      );
    }

    // التحقق من أن المستخدم Admin
    const adminCheck = await isAdmin(context.auth.uid);
    if (!adminCheck) {
      throw new functions.https.HttpsError(
        'permission-denied',
        'Only admins can delete agents'
      );
    }

    // التحقق من صحة agentId
    if (!agentId || typeof agentId !== 'string') {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Invalid agent ID'
      );
    }

    // الحصول على بيانات المندوب
    const agentDoc = await db.collection('agents').doc(agentId).get();
    if (!agentDoc.exists) {
      throw new functions.https.HttpsError(
        'not-found',
        'Agent not found'
      );
    }

    const agentData = agentDoc.data();

    // التحقق من أن المندوب لم يُحذف بالفعل
    if (agentData?.deletedAt) {
      throw new functions.https.HttpsError(
        'failed-precondition',
        'Agent is already deleted'
      );
    }

    // حفظ البيانات القديمة
    const beforeData = { ...agentData };

    // تحديث حالة المندوب (Soft Delete)
    const updateData = {
      deletedAt: admin.firestore.Timestamp.now(),
      deletedBy: context.auth.uid,
      deletionReason: reason || 'No reason provided',
      status: 'deleted',
    };

    await db.collection('agents').doc(agentId).update(updateData);

    // الحصول على البيانات الجديدة
    const updatedDoc = await db.collection('agents').doc(agentId).get();
    const afterData = updatedDoc.data();

    // تسجيل Log
    await createAdminLog(
      'DELETE_AGENT',
      agentId,
      context.auth.uid,
      beforeData,
      afterData,
      context
    );

    return {
      success: true,
      message: 'Agent deleted successfully',
      agentId: agentId,
      newStatus: 'deleted',
    };
  } catch (error: any) {
    console.error('Error deleting agent:', error);

    // تسجيل الخطأ
    if (context.auth) {
      try {
        const adminDoc = await db.collection('admins').doc(context.auth.uid).get();
        const adminData = adminDoc.data();
        const ipAddress = context.rawRequest.headers['x-forwarded-for'] ||
          context.rawRequest.connection.remoteAddress ||
          'unknown';

        const errorLogRef = db.collection('admin_logs').doc();
        await errorLogRef.set({
          id: errorLogRef.id,
          action: 'DELETE_AGENT',
          targetType: 'agent',
          targetId: data.agentId || 'unknown',
          performedBy: context.auth.uid,
          performedByPhone: adminData?.phone || 'unknown',
          timestamp: admin.firestore.Timestamp.now(),
          ipAddress: ipAddress,
          status: 'error',
          error: error.message,
        });
      } catch (logError) {
        console.error('Error logging error:', logError);
      }
    }

    if (error instanceof functions.https.HttpsError) {
      throw error;
    }

    throw new functions.https.HttpsError(
      'internal',
      'Error deleting agent'
    );
  }
});

/**
 * الحصول على سجلات Admin Logs
 */
export const getAdminLogs = functions.https.onCall(async (data, context) => {
  const { limit = 50, offset = 0, action, targetId } = data;

  try {
    // التحقق من المصادقة
    if (!context.auth) {
      throw new functions.https.HttpsError(
        'unauthenticated',
        'User must be authenticated'
      );
    }

    // التحقق من أن المستخدم Admin
    const adminCheck = await isAdmin(context.auth.uid);
    if (!adminCheck) {
      throw new functions.https.HttpsError(
        'permission-denied',
        'Only admins can view logs'
      );
    }

    let query: FirebaseFirestore.Query = db.collection('admin_logs');

    // فلترة حسب action إن وجد
    if (action) {
      query = query.where('action', '==', action);
    }

    // فلترة حسب targetId إن وجد
    if (targetId) {
      query = query.where('targetId', '==', targetId);
    }

    // ترتيب حسب الوقت (الأحدث أولاً)
    query = query.orderBy('timestamp', 'desc');

    // تطبيق Pagination
    const snapshot = await query.limit(limit + 1).offset(offset).get();

    const logs = snapshot.docs.map((doc) => ({
      ...doc.data(),
      timestamp: doc.data().timestamp?.toDate?.() || new Date(),
    }));

    return {
      success: true,
      logs: logs.slice(0, limit),
      hasMore: logs.length > limit,
      total: snapshot.size,
    };
  } catch (error: any) {
    console.error('Error fetching admin logs:', error);

    if (error instanceof functions.https.HttpsError) {
      throw error;
    }

    throw new functions.https.HttpsError(
      'internal',
      'Error fetching logs'
    );
  }
});
