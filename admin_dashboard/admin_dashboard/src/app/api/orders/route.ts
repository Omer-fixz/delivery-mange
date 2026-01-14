import { NextRequest, NextResponse } from 'next/server';

// بيانات تجريبية مؤقتة
const mockOrders = [
  {
    id: 'order_1',
    restaurantId: 'rest_1',
    restaurantName: 'مطعم الفرح',
    agentId: '',
    pickupLocation: 'شارع النيل، الخرطوم',
    deliveryLocation: 'حي الأمين، الخرطوم',
    amount: 50000,
    commission: 5000,
    status: 'pending',
    createdAt: Date.now(),
  },
  {
    id: 'order_2',
    restaurantId: 'rest_2',
    restaurantName: 'مطعم الشرقية',
    agentId: 'agent_2',
    pickupLocation: 'شارع الجزيرة، أم درمان',
    deliveryLocation: 'حي الرياض، الخرطوم',
    amount: 75000,
    commission: 7500,
    status: 'picked',
    createdAt: Date.now(),
  },
  {
    id: 'order_3',
    restaurantId: 'rest_1',
    restaurantName: 'مطعم الفرح',
    agentId: 'agent_2',
    pickupLocation: 'شارع النيل، الخرطوم',
    deliveryLocation: 'حي الأمين، الخرطوم',
    amount: 60000,
    commission: 6000,
    status: 'delivered',
    createdAt: Date.now(),
  },
];

// GET جميع الطلبات
export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(mockOrders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

// POST تعيين طلب لمندوب
export async function POST(request: NextRequest) {
  try {
    const { orderId, agentId } = await request.json();
    
    if (!orderId || !agentId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    
    // تحديث البيانات المؤقتة
    const order = mockOrders.find(o => o.id === orderId);
    if (order) {
      order.agentId = agentId;
      order.status = 'accepted';
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error assigning order:', error);
    return NextResponse.json({ error: 'Failed to assign order' }, { status: 500 });
  }
}
