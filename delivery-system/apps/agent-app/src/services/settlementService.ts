import { adminDb } from '../config/firebase.js';
import { Settlement } from '../types/index.js';

/**
 * خدمة إدارة العهدات والأرصدة
 */

/**
 * تحديث رصيد المندوب
 */
export async function updateAgentBalance(agentId: string, newBalance: number): Promise<void> {
  try {
    await adminDb.collection('agents').doc(agentId).update({
      balance: newBalance,
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Error updating agent balance:', error);
    throw error;
  }
}

/**
 * الحصول على سجل العهدات للمندوب
 */
export async function getAgentSettlements(
  agentId: string,
  limit: number = 50
): Promise<Settlement[]> {
  try {
    const snapshot = await adminDb
      .collection('settlements')
      .where('agentId', '==', agentId)
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .get();

    return snapshot.docs.map((doc) => ({
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.() || new Date(),
      completedAt: doc.data().completedAt?.toDate?.() || undefined,
    } as Settlement));
  } catch (error) {
    console.error('Error getting agent settlements:', error);
    return [];
  }
}

/**
 * الحصول على ملخص العهدات (الرصيد الحالي)
 */
export async function getAgentSettlementSummary(agentId: string): Promise<{
  totalCredit: number;
  totalDebit: number;
  balance: number;
}> {
  try {
    const snapshot = await adminDb
      .collection('settlements')
      .where('agentId', '==', agentId)
      .where('status', '==', 'completed')
      .get();

    let totalCredit = 0;
    let totalDebit = 0;

    snapshot.docs.forEach((doc) => {
      const settlement = doc.data() as Settlement;
      if (settlement.type === 'credit') {
        totalCredit += settlement.amount;
      } else {
        totalDebit += settlement.amount;
      }
    });

    const balance = totalCredit - totalDebit;

    return { totalCredit, totalDebit, balance };
  } catch (error) {
    console.error('Error getting settlement summary:', error);
    return { totalCredit: 0, totalDebit: 0, balance: 0 };
  }
}

/**
 * تسوية العهدات (دفع الرصيد للمندوب أو استرجاع الفرق)
 * يتم هذا يدويًا من قبل الإدارة
 */
export async function settleAgentBalance(
  agentId: string,
  amount: number,
  notes: string
): Promise<{ success: boolean; message: string }> {
  try {
    const agent = await adminDb.collection('agents').doc(agentId).get();

    if (!agent.exists) {
      return { success: false, message: 'المندوب غير موجود' };
    }

    const currentBalance = agent.data()?.balance || 0;

    if (amount > currentBalance) {
      return { success: false, message: 'المبلغ أكبر من الرصيد المتاح' };
    }

    // تسجيل عملية التسوية
    const settlement: Settlement = {
      id: `settlement-${agentId}-${Date.now()}`,
      agentId,
      orderId: 'manual_settlement',
      amount,
      type: 'debit',
      reason: 'adjustment',
      status: 'completed',
      createdAt: new Date(),
      completedAt: new Date(),
    };

    await adminDb.collection('settlements').doc(settlement.id).set(settlement);

    // تحديث رصيد المندوب
    const newBalance = currentBalance - amount;
    await updateAgentBalance(agentId, newBalance);

    return { success: true, message: 'تمت التسوية بنجاح' };
  } catch (error) {
    console.error('Error settling agent balance:', error);
    return { success: false, message: 'حدث خطأ أثناء التسوية' };
  }
}

/**
 * الحصول على تقرير مالي شامل للمندوب
 */
export async function getAgentFinancialReport(agentId: string): Promise<any> {
  try {
    const agent = await adminDb.collection('agents').doc(agentId).get();
    const settlements = await getAgentSettlements(agentId, 1000);

    if (!agent.exists) {
      return null;
    }

    const agentData = agent.data();

    // حساب الإحصائيات
    const totalOrders = agentData?.totalOrders || 0;
    const totalEarnings = settlements
      .filter((s) => s.type === 'credit')
      .reduce((sum, s) => sum + s.amount, 0);
    const totalDeductions = settlements
      .filter((s) => s.type === 'debit')
      .reduce((sum, s) => sum + s.amount, 0);

    return {
      agentId,
      agentName: agentData?.fullName,
      phoneNumber: agentData?.phoneNumber,
      totalOrders,
      totalEarnings,
      totalDeductions,
      currentBalance: agentData?.balance || 0,
      rating: agentData?.rating || 0,
      status: agentData?.status,
      createdAt: agentData?.createdAt?.toDate?.() || new Date(),
      settlements: settlements.slice(0, 20), // آخر 20 عملية
    };
  } catch (error) {
    console.error('Error getting financial report:', error);
    return null;
  }
}

/**
 * منع المندوب من استقبال طلبات إذا تجاوز الرصيد الحد الأقصى
 */
export async function checkAgentBalanceLimit(agentId: string): Promise<boolean> {
  try {
    const agent = await adminDb.collection('agents').doc(agentId).get();

    if (!agent.exists) return false;

    const balance = agent.data()?.balance || 0;
    const MAX_BALANCE = 50000; // الحد الأقصى للرصيد

    return balance <= MAX_BALANCE;
  } catch (error) {
    console.error('Error checking balance limit:', error);
    return false;
  }
}
