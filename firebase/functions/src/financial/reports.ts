import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

const db = admin.firestore();

/**
 * تقرير يومي للمندوب
 */
export const getAgentDailyReport = functions.https.onCall(
  async (data, context) => {
    const agentId = data.agentId;
    const date = new Date(data.date || Date.now());

    try {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'User must be authenticated'
        );
      }

      // التحقق من أن المندوب يطلب تقريره فقط
      if (context.auth.uid !== agentId && !isAdmin(context.auth.uid)) {
        throw new functions.https.HttpsError(
          'permission-denied',
          'You can only view your own report'
        );
      }

      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      // الحصول على الطلبات المسلمة اليوم
      const deliveredOrders = await db
        .collection('orders')
        .where('agentId', '==', agentId)
        .where('status', '==', 'delivered')
        .where('deliveredAt', '>=', admin.firestore.Timestamp.fromDate(startOfDay))
        .where('deliveredAt', '<=', admin.firestore.Timestamp.fromDate(endOfDay))
        .get();

      let totalCollected = 0;
      let totalCommission = 0;
      let totalOrders = 0;

      deliveredOrders.forEach((doc) => {
        const order = doc.data();
        totalCollected += order.amount || 0;
        totalCommission += order.commission || 0;
        totalOrders += 1;
      });

      // الحصول على التسويات اليوم
      const settlements = await db
        .collection('settlements')
        .where('agentId', '==', agentId)
        .where('createdAt', '>=', admin.firestore.Timestamp.fromDate(startOfDay))
        .where('createdAt', '<=', admin.firestore.Timestamp.fromDate(endOfDay))
        .get();

      let totalSettled = 0;
      settlements.forEach((doc) => {
        const settlement = doc.data();
        if (settlement.status === 'completed') {
          totalSettled += settlement.amount || 0;
        }
      });

      // الحصول على رصيد المندوب الحالي
      const agentDoc = await db.collection('agents').doc(agentId).get();
      const agent = agentDoc.data();

      return {
        date: date.toISOString().split('T')[0],
        totalOrders,
        totalCollected,
        totalCommission,
        netAmount: totalCollected - totalCommission,
        totalSettled,
        currentBalance: agent?.balance || 0,
        pendingSettlements: settlements.size,
      };
    } catch (error) {
      console.error('Error generating daily report:', error);
      throw new functions.https.HttpsError(
        'internal',
        'Error generating report'
      );
    }
  }
);

/**
 * تقرير أسبوعي للمندوب
 */
export const getAgentWeeklyReport = functions.https.onCall(
  async (data, context) => {
    const agentId = data.agentId;
    const date = new Date(data.date || Date.now());

    try {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'User must be authenticated'
        );
      }

      if (context.auth.uid !== agentId && !isAdmin(context.auth.uid)) {
        throw new functions.https.HttpsError(
          'permission-denied',
          'You can only view your own report'
        );
      }

      // حساب بداية ونهاية الأسبوع
      const startOfWeek = new Date(date);
      startOfWeek.setDate(date.getDate() - date.getDay());
      startOfWeek.setHours(0, 0, 0, 0);

      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      endOfWeek.setHours(23, 59, 59, 999);

      // الحصول على الطلبات المسلمة هذا الأسبوع
      const deliveredOrders = await db
        .collection('orders')
        .where('agentId', '==', agentId)
        .where('status', '==', 'delivered')
        .where('deliveredAt', '>=', admin.firestore.Timestamp.fromDate(startOfWeek))
        .where('deliveredAt', '<=', admin.firestore.Timestamp.fromDate(endOfWeek))
        .get();

      let totalCollected = 0;
      let totalCommission = 0;
      let totalOrders = 0;

      deliveredOrders.forEach((doc) => {
        const order = doc.data();
        totalCollected += order.amount || 0;
        totalCommission += order.commission || 0;
        totalOrders += 1;
      });

      // الحصول على التسويات هذا الأسبوع
      const settlements = await db
        .collection('settlements')
        .where('agentId', '==', agentId)
        .where('createdAt', '>=', admin.firestore.Timestamp.fromDate(startOfWeek))
        .where('createdAt', '<=', admin.firestore.Timestamp.fromDate(endOfWeek))
        .get();

      let totalSettled = 0;
      settlements.forEach((doc) => {
        const settlement = doc.data();
        if (settlement.status === 'completed') {
          totalSettled += settlement.amount || 0;
        }
      });

      const agentDoc = await db.collection('agents').doc(agentId).get();
      const agent = agentDoc.data();

      return {
        weekStart: startOfWeek.toISOString().split('T')[0],
        weekEnd: endOfWeek.toISOString().split('T')[0],
        totalOrders,
        totalCollected,
        totalCommission,
        netAmount: totalCollected - totalCommission,
        totalSettled,
        currentBalance: agent?.balance || 0,
        averagePerOrder: totalOrders > 0 ? totalCollected / totalOrders : 0,
      };
    } catch (error) {
      console.error('Error generating weekly report:', error);
      throw new functions.https.HttpsError(
        'internal',
        'Error generating report'
      );
    }
  }
);

/**
 * تقرير المطعم
 */
export const getRestaurantReport = functions.https.onCall(
  async (data, context) => {
    const restaurantId = data.restaurantId;
    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);

    try {
      if (!context.auth) {
        throw new functions.https.HttpsError(
          'unauthenticated',
          'User must be authenticated'
        );
      }

      if (context.auth.uid !== restaurantId && !isAdmin(context.auth.uid)) {
        throw new functions.https.HttpsError(
          'permission-denied',
          'You can only view your own report'
        );
      }

      // الحصول على الطلبات المكتملة
      const completedOrders = await db
        .collection('orders')
        .where('restaurantId', '==', restaurantId)
        .where('status', '==', 'delivered')
        .where('deliveredAt', '>=', admin.firestore.Timestamp.fromDate(startDate))
        .where('deliveredAt', '<=', admin.firestore.Timestamp.fromDate(endDate))
        .get();

      let totalOrders = 0;
      let totalRevenue = 0;
      let totalCommissionPaid = 0;

      completedOrders.forEach((doc) => {
        const order = doc.data();
        totalOrders += 1;
        totalRevenue += order.amount || 0;
        totalCommissionPaid += order.commission || 0;
      });

      // الحصول على التسويات
      const restaurantSettlements = await db
        .collection('restaurantSettlements')
        .where('restaurantId', '==', restaurantId)
        .where('createdAt', '>=', admin.firestore.Timestamp.fromDate(startDate))
        .where('createdAt', '<=', admin.firestore.Timestamp.fromDate(endDate))
        .get();

      let totalPaid = 0;
      restaurantSettlements.forEach((doc) => {
        const settlement = doc.data();
        if (settlement.status === 'completed') {
          totalPaid += settlement.amount || 0;
        }
      });

      const restaurantDoc = await db.collection('restaurants').doc(restaurantId).get();
      const restaurant = restaurantDoc.data();

      return {
        restaurantName: restaurant?.name || 'Unknown',
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
        totalOrders,
        totalRevenue,
        totalCommissionPaid,
        totalPaid,
        pendingAmount: totalRevenue - totalPaid,
      };
    } catch (error) {
      console.error('Error generating restaurant report:', error);
      throw new functions.https.HttpsError(
        'internal',
        'Error generating report'
      );
    }
  }
);

/**
 * تقرير المنصة
 */
export const getPlatformReport = functions.https.onCall(
  async (data, context) => {
    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);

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
          'Only admins can view platform reports'
        );
      }

      // الحصول على جميع الطلبات المكتملة
      const completedOrders = await db
        .collection('orders')
        .where('status', '==', 'delivered')
        .where('deliveredAt', '>=', admin.firestore.Timestamp.fromDate(startDate))
        .where('deliveredAt', '<=', admin.firestore.Timestamp.fromDate(endDate))
        .get();

      let totalOrders = 0;
      let totalRevenue = 0;
      let totalCommissions = 0;
      let totalAgentEarnings = 0;

      completedOrders.forEach((doc) => {
        const order = doc.data();
        totalOrders += 1;
        totalRevenue += order.amount || 0;
        totalCommissions += order.commission || 0;
        totalAgentEarnings += (order.agentCommission || 0);
      });

      // الحصول على عدد المندوبين النشطين
      const activeAgents = await db
        .collection('agents')
        .where('status', '==', 'active')
        .get();

      // الحصول على عدد المطاعم
      const restaurants = await db.collection('restaurants').get();

      const platformProfit = totalCommissions - totalAgentEarnings;

      return {
        startDate: startDate.toISOString().split('T')[0],
        endDate: endDate.toISOString().split('T')[0],
        totalOrders,
        totalRevenue,
        totalCommissions,
        totalAgentEarnings,
        platformProfit,
        activeAgents: activeAgents.size,
        totalRestaurants: restaurants.size,
        averageOrderValue: totalOrders > 0 ? totalRevenue / totalOrders : 0,
      };
    } catch (error) {
      console.error('Error generating platform report:', error);
      throw new functions.https.HttpsError(
        'internal',
        'Error generating report'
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
