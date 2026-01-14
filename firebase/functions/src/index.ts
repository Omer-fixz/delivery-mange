import * as admin from 'firebase-admin';
import {
  createSettlement,
  validateAgentEligibility,
  validateOrderStatusChange,
} from './settlement';
import {
  getAgentDailyReport,
  getAgentWeeklyReport,
  getRestaurantReport,
  getPlatformReport,
} from './financial/reports';
import {
  createSettlement as createSettlementRequest,
  approveSettlement,
  rejectSettlement,
  settleRestaurantAccount,
} from './financial/settlements';
import {
  suspendAgent,
  activateAgent,
  softDeleteAgent,
  getAdminLogs,
} from './admin/agentManagement';

// تهيئة Firebase Admin
admin.initializeApp();

// تصدير دوال العُهدة الأساسية
export {
  createSettlement,
  validateAgentEligibility,
  validateOrderStatusChange,
};

// تصدير دوال التقارير
export {
  getAgentDailyReport,
  getAgentWeeklyReport,
  getRestaurantReport,
  getPlatformReport,
};

// تصدير دوال التسويات
export {
  createSettlementRequest,
  approveSettlement,
  rejectSettlement,
  settleRestaurantAccount,
};

// تصدير دوال إدارة المندوبين
export {
  suspendAgent,
  activateAgent,
  softDeleteAgent,
  getAdminLogs,
};
