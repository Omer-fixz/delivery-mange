import { NextRequest, NextResponse } from 'next/server';

// بيانات تجريبية للتقارير
const mockReports = {
  agentDaily: {
    date: new Date().toISOString().split('T')[0],
    totalOrders: 8,
    totalCollected: 400000,
    totalCommission: 40000,
    netAmount: 360000,
    totalSettled: 200000,
    currentBalance: 160000,
    pendingSettlements: 2,
  },
  agentWeekly: {
    weekStart: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    weekEnd: new Date().toISOString().split('T')[0],
    totalOrders: 45,
    totalCollected: 2250000,
    totalCommission: 225000,
    netAmount: 2025000,
    totalSettled: 1000000,
    currentBalance: 1025000,
    averagePerOrder: 50000,
  },
  restaurant: {
    restaurantName: 'مطعم الفرح',
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    totalOrders: 120,
    totalRevenue: 6000000,
    totalCommissionPaid: 600000,
    totalPaid: 4000000,
    pendingAmount: 2000000,
  },
  platform: {
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    totalOrders: 5000,
    totalRevenue: 250000000,
    totalCommissions: 25000000,
    totalAgentEarnings: 15000000,
    platformProfit: 10000000,
    activeAgents: 150,
    totalRestaurants: 45,
    averageOrderValue: 50000,
  },
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const reportType = searchParams.get('type');
    const agentId = searchParams.get('agentId');
    const restaurantId = searchParams.get('restaurantId');
    const date = searchParams.get('date');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    if (reportType === 'agent-daily') {
      return NextResponse.json(mockReports.agentDaily);
    }

    if (reportType === 'agent-weekly') {
      return NextResponse.json(mockReports.agentWeekly);
    }

    if (reportType === 'restaurant') {
      return NextResponse.json(mockReports.restaurant);
    }

    if (reportType === 'platform') {
      return NextResponse.json(mockReports.platform);
    }

    return NextResponse.json({ error: 'Invalid report type' }, { status: 400 });
  } catch (error) {
    console.error('Error fetching report:', error);
    return NextResponse.json({ error: 'Failed to fetch report' }, { status: 500 });
  }
}
