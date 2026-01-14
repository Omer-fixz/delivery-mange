import axios from 'axios';
import { db } from './firebase';
import {
  collection,
  query,
  where,
  getDocs,
  updateDoc,
  doc,
  addDoc,
  Timestamp,
} from 'firebase/firestore';

const API_BASE = '/api';

// ==================== Agents API ====================

export const agentsAPI = {
  // الحصول على جميع المندوبين
  getAll: async () => {
    try {
      const response = await axios.get(`${API_BASE}/agents`);
      return response.data;
    } catch (error) {
      console.error('Error fetching agents:', error);
      throw error;
    }
  },

  // الموافقة على مندوب
  approve: async (agentId: string) => {
    try {
      const response = await axios.post(`${API_BASE}/agents`, {
        agentId,
        action: 'approve',
      });
      return response.data;
    } catch (error) {
      console.error('Error approving agent:', error);
      throw error;
    }
  },

  // إيقاف مندوب
  suspend: async (agentId: string) => {
    try {
      const response = await axios.post(`${API_BASE}/agents`, {
        agentId,
        action: 'suspend',
      });
      return response.data;
    } catch (error) {
      console.error('Error suspending agent:', error);
      throw error;
    }
  },

  // الحصول على تفاصيل مندوب
  getById: async (agentId: string) => {
    try {
      const agentDoc = await getDocs(
        query(collection(db, 'agents'), where('id', '==', agentId))
      );
      return agentDoc.docs[0]?.data();
    } catch (error) {
      console.error('Error fetching agent:', error);
      throw error;
    }
  },

  // الحصول على عُهدات مندوب
  getSettlements: async (agentId: string) => {
    try {
      const settlementsDoc = await getDocs(
        query(
          collection(db, 'settlements'),
          where('agentId', '==', agentId)
        )
      );
      return settlementsDoc.docs.map((doc) => doc.data());
    } catch (error) {
      console.error('Error fetching settlements:', error);
      throw error;
    }
  },

  // الحصول على معاملات مندوب
  getTransactions: async (agentId: string) => {
    try {
      const transactionsDoc = await getDocs(
        query(
          collection(db, 'transactions'),
          where('agentId', '==', agentId)
        )
      );
      return transactionsDoc.docs.map((doc) => doc.data());
    } catch (error) {
      console.error('Error fetching transactions:', error);
      throw error;
    }
  },
};

// ==================== Orders API ====================

export const ordersAPI = {
  // الحصول على جميع الطلبات
  getAll: async () => {
    try {
      const response = await axios.get(`${API_BASE}/orders`);
      return response.data;
    } catch (error) {
      console.error('Error fetching orders:', error);
      throw error;
    }
  },

  // تعيين طلب لمندوب
  assign: async (orderId: string, agentId: string) => {
    try {
      const response = await axios.post(`${API_BASE}/orders`, {
        orderId,
        agentId,
      });
      return response.data;
    } catch (error) {
      console.error('Error assigning order:', error);
      throw error;
    }
  },

  // الحصول على طلبات مندوب
  getByAgent: async (agentId: string) => {
    try {
      const ordersDoc = await getDocs(
        query(collection(db, 'orders'), where('agentId', '==', agentId))
      );
      return ordersDoc.docs.map((doc) => doc.data());
    } catch (error) {
      console.error('Error fetching agent orders:', error);
      throw error;
    }
  },

  // الحصول على طلبات مطعم
  getByRestaurant: async (restaurantId: string) => {
    try {
      const ordersDoc = await getDocs(
        query(
          collection(db, 'orders'),
          where('restaurantId', '==', restaurantId)
        )
      );
      return ordersDoc.docs.map((doc) => doc.data());
    } catch (error) {
      console.error('Error fetching restaurant orders:', error);
      throw error;
    }
  },

  // الحصول على الطلبات المعلقة
  getPending: async () => {
    try {
      const ordersDoc = await getDocs(
        query(collection(db, 'orders'), where('status', '==', 'pending'))
      );
      return ordersDoc.docs.map((doc) => doc.data());
    } catch (error) {
      console.error('Error fetching pending orders:', error);
      throw error;
    }
  },
};

// ==================== Restaurants API ====================

export const restaurantsAPI = {
  // الحصول على جميع المطاعم
  getAll: async () => {
    try {
      const restaurantsDoc = await getDocs(collection(db, 'restaurants'));
      return restaurantsDoc.docs.map((doc) => doc.data());
    } catch (error) {
      console.error('Error fetching restaurants:', error);
      throw error;
    }
  },

  // الحصول على تفاصيل مطعم
  getById: async (restaurantId: string) => {
    try {
      const restaurantDoc = await getDocs(
        query(
          collection(db, 'restaurants'),
          where('id', '==', restaurantId)
        )
      );
      return restaurantDoc.docs[0]?.data();
    } catch (error) {
      console.error('Error fetching restaurant:', error);
      throw error;
    }
  },

  // الحصول على مستحقات مطعم
  getBalance: async (restaurantId: string) => {
    try {
      const ordersDoc = await getDocs(
        query(
          collection(db, 'orders'),
          where('restaurantId', '==', restaurantId),
          where('status', '==', 'delivered')
        )
      );

      let totalAmount = 0;
      ordersDoc.docs.forEach((doc) => {
        totalAmount += doc.data().amount;
      });

      return totalAmount;
    } catch (error) {
      console.error('Error fetching restaurant balance:', error);
      throw error;
    }
  },
};

// ==================== Reports API ====================

export const reportsAPI = {
  // تقرير الأرباح اليومية
  getDailyRevenue: async (date: Date) => {
    try {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);

      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);

      const ordersDoc = await getDocs(
        query(
          collection(db, 'orders'),
          where('status', '==', 'delivered'),
          where('deliveredAt', '>=', Timestamp.fromDate(startOfDay)),
          where('deliveredAt', '<=', Timestamp.fromDate(endOfDay))
        )
      );

      let totalRevenue = 0;
      let totalCommissions = 0;

      ordersDoc.docs.forEach((doc) => {
        const order = doc.data();
        totalRevenue += order.amount;
        totalCommissions += order.commission;
      });

      return {
        totalRevenue,
        totalCommissions,
        platformProfit: totalRevenue - totalCommissions,
        ordersCount: ordersDoc.docs.length,
      };
    } catch (error) {
      console.error('Error fetching daily revenue:', error);
      throw error;
    }
  },

  // تقرير الأداء الشهري
  getMonthlyReport: async (year: number, month: number) => {
    try {
      const startDate = new Date(year, month - 1, 1);
      const endDate = new Date(year, month, 0);

      const ordersDoc = await getDocs(
        query(
          collection(db, 'orders'),
          where('status', '==', 'delivered'),
          where('deliveredAt', '>=', Timestamp.fromDate(startDate)),
          where('deliveredAt', '<=', Timestamp.fromDate(endDate))
        )
      );

      let totalRevenue = 0;
      let totalCommissions = 0;
      const agentStats: Record<string, any> = {};

      ordersDoc.docs.forEach((doc) => {
        const order = doc.data();
        totalRevenue += order.amount;
        totalCommissions += order.commission;

        if (!agentStats[order.agentId]) {
          agentStats[order.agentId] = {
            ordersCount: 0,
            totalCommissions: 0,
          };
        }

        agentStats[order.agentId].ordersCount += 1;
        agentStats[order.agentId].totalCommissions += order.commission;
      });

      return {
        totalRevenue,
        totalCommissions,
        platformProfit: totalRevenue - totalCommissions,
        ordersCount: ordersDoc.docs.length,
        agentStats,
      };
    } catch (error) {
      console.error('Error fetching monthly report:', error);
      throw error;
    }
  },

  // تقرير المندوبين
  getAgentsReport: async () => {
    try {
      const agentsDoc = await getDocs(collection(db, 'agents'));
      const agents = agentsDoc.docs.map((doc) => doc.data());

      const report = await Promise.all(
        agents.map(async (agent) => {
          const transactions = await agentsAPI.getTransactions(agent.id);
          const settlements = await agentsAPI.getSettlements(agent.id);

          return {
            ...agent,
            totalTransactions: transactions.length,
            pendingSettlements: settlements.filter(
              (s) => s.status === 'pending'
            ).length,
          };
        })
      );

      return report;
    } catch (error) {
      console.error('Error fetching agents report:', error);
      throw error;
    }
  },
};

// ==================== Settlements API ====================

export const settlementsAPI = {
  // الحصول على جميع العُهدات
  getAll: async () => {
    try {
      const settlementsDoc = await getDocs(collection(db, 'settlements'));
      return settlementsDoc.docs.map((doc) => doc.data());
    } catch (error) {
      console.error('Error fetching settlements:', error);
      throw error;
    }
  },

  // الحصول على العُهدات المعلقة
  getPending: async () => {
    try {
      const settlementsDoc = await getDocs(
        query(
          collection(db, 'settlements'),
          where('status', '==', 'pending')
        )
      );
      return settlementsDoc.docs.map((doc) => doc.data());
    } catch (error) {
      console.error('Error fetching pending settlements:', error);
      throw error;
    }
  },
};
