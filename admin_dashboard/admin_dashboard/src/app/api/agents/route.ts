import { NextRequest, NextResponse } from 'next/server';

// بيانات تجريبية مؤقتة
const mockAgents = [
  {
    id: 'agent_1',
    phone: '+249912345678',
    name: 'أحمد محمد',
    profileImage: '',
    idImage: '',
    vehicleType: 'bike',
    area: 'الخرطوم',
    status: 'pending',
    balance: 0,
    totalDeliveries: 0,
    rating: 0,
    createdAt: Date.now(),
  },
  {
    id: 'agent_2',
    phone: '+249987654321',
    name: 'محمد علي',
    profileImage: '',
    idImage: '',
    vehicleType: 'car',
    area: 'أم درمان',
    status: 'active',
    balance: 5000,
    totalDeliveries: 15,
    rating: 4.8,
    createdAt: Date.now(),
  },
];

// GET جميع المندوبين
export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(mockAgents);
  } catch (error) {
    console.error('Error fetching agents:', error);
    return NextResponse.json({ error: 'Failed to fetch agents' }, { status: 500 });
  }
}

// POST موافقة على مندوب
export async function POST(request: NextRequest) {
  try {
    const { agentId, action } = await request.json();
    
    if (!agentId || !action) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    
    // تحديث البيانات المؤقتة
    const agent = mockAgents.find(a => a.id === agentId);
    if (agent) {
      if (action === 'approve') {
        agent.status = 'active';
      } else if (action === 'suspend') {
        agent.status = 'suspended';
      }
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error updating agent:', error);
    return NextResponse.json({ error: 'Failed to update agent' }, { status: 500 });
  }
}
