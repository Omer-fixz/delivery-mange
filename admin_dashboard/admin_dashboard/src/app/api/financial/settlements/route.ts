import { NextRequest, NextResponse } from 'next/server';

// بيانات تجريبية للتسويات
const mockSettlements = [
  {
    id: 'settlement_1',
    agentId: 'agent_1',
    agentName: 'أحمد محمد',
    amount: 100000,
    method: 'cash',
    status: 'pending',
    notes: 'تسوية عادية',
    createdAt: Date.now() - 2 * 24 * 60 * 60 * 1000,
  },
  {
    id: 'settlement_2',
    agentId: 'agent_2',
    agentName: 'محمد علي',
    amount: 250000,
    method: 'transfer',
    status: 'completed',
    notes: 'تسوية أسبوعية',
    approvedBy: 'admin_1',
    approvedAt: Date.now() - 1 * 24 * 60 * 60 * 1000,
    createdAt: Date.now() - 3 * 24 * 60 * 60 * 1000,
  },
  {
    id: 'settlement_3',
    agentId: 'agent_1',
    agentName: 'أحمد محمد',
    amount: 50000,
    method: 'cash',
    status: 'rejected',
    notes: 'رصيد غير كافي',
    rejectionReason: 'الرصيد المطلوب أكثر من الرصيد الحالي',
    rejectedBy: 'admin_1',
    rejectedAt: Date.now() - 5 * 24 * 60 * 60 * 1000,
    createdAt: Date.now() - 6 * 24 * 60 * 60 * 1000,
  },
];

const mockRestaurantSettlements = [
  {
    id: 'rest_settlement_1',
    restaurantId: 'rest_1',
    restaurantName: 'مطعم الفرح',
    amount: 500000,
    method: 'transfer',
    status: 'completed',
    settledBy: 'admin_1',
    createdAt: Date.now() - 1 * 24 * 60 * 60 * 1000,
  },
  {
    id: 'rest_settlement_2',
    restaurantId: 'rest_2',
    restaurantName: 'مطعم الشرقية',
    amount: 750000,
    method: 'transfer',
    status: 'completed',
    settledBy: 'admin_1',
    createdAt: Date.now() - 2 * 24 * 60 * 60 * 1000,
  },
];

// GET جميع التسويات
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const status = searchParams.get('status');

    if (type === 'agent') {
      let settlements = mockSettlements;
      if (status) {
        settlements = settlements.filter((s) => s.status === status);
      }
      return NextResponse.json(settlements);
    }

    if (type === 'restaurant') {
      let settlements = mockRestaurantSettlements;
      if (status) {
        settlements = settlements.filter((s) => s.status === status);
      }
      return NextResponse.json(settlements);
    }

    return NextResponse.json({ error: 'Invalid settlement type' }, { status: 400 });
  } catch (error) {
    console.error('Error fetching settlements:', error);
    return NextResponse.json({ error: 'Failed to fetch settlements' }, { status: 500 });
  }
}

// POST إنشاء أو تحديث تسوية
export async function POST(request: NextRequest) {
  try {
    const { action, settlementId, agentId, amount, method, notes, reason } =
      await request.json();

    if (action === 'create') {
      // إنشاء تسوية جديدة
      const newSettlement = {
        id: `settlement_${Date.now()}`,
        agentId,
        agentName: 'Agent Name',
        amount,
        method,
        status: 'pending',
        notes,
        createdAt: Date.now(),
      };
      mockSettlements.push(newSettlement);
      return NextResponse.json({ success: true, settlement: newSettlement });
    }

    if (action === 'approve') {
      // الموافقة على تسوية
      const settlement = mockSettlements.find((s) => s.id === settlementId);
      if (settlement) {
        settlement.status = 'completed';
        settlement.approvedBy = 'admin_1';
        settlement.approvedAt = Date.now();
      }
      return NextResponse.json({ success: true });
    }

    if (action === 'reject') {
      // رفض تسوية
      const settlement = mockSettlements.find((s) => s.id === settlementId);
      if (settlement) {
        settlement.status = 'rejected';
        settlement.rejectionReason = reason;
        settlement.rejectedBy = 'admin_1';
        settlement.rejectedAt = Date.now();
      }
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Error processing settlement:', error);
    return NextResponse.json({ error: 'Failed to process settlement' }, { status: 500 });
  }
}
