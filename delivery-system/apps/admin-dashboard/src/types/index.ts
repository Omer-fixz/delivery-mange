// أنواع البيانات للوحة الإدارة

export interface Agent {
  id: string;
  phoneNumber: string;
  fullName: string;
  profileImage: string;
  idImage: string;
  vehicleType: 'bike' | 'car' | 'motorcycle';
  area: string;
  status: 'pending' | 'active' | 'inactive' | 'suspended';
  balance: number;
  totalOrders: number;
  rating: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Order {
  id: string;
  restaurantId: string;
  restaurantName: string;
  agentId?: string;
  customerId: string;
  customerPhone: string;
  pickupLocation: {
    address: string;
    latitude: number;
    longitude: number;
  };
  deliveryLocation: {
    address: string;
    latitude: number;
    longitude: number;
  };
  orderAmount: number;
  deliveryFee: number;
  agentCommission: number;
  netAmount: number;
  status: 'pending' | 'accepted' | 'picked_up' | 'in_transit' | 'delivered' | 'cancelled';
  items: OrderItem[];
  notes?: string;
  proofImage?: string;
  createdAt: Date;
  updatedAt: Date;
  acceptedAt?: Date;
  deliveredAt?: Date;
}

export interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

export interface Settlement {
  id: string;
  agentId: string;
  orderId: string;
  amount: number;
  type: 'credit' | 'debit';
  reason: 'delivery_commission' | 'order_amount' | 'adjustment' | 'penalty';
  status: 'pending' | 'completed' | 'failed';
  createdAt: Date;
  completedAt?: Date;
}

export interface Restaurant {
  id: string;
  name: string;
  phone: string;
  address: string;
  totalOrders: number;
  totalAmount: number;
  totalPaid: number;
  totalPending: number;
  createdAt: Date;
}

export interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  totalAgents: number;
  activeAgents: number;
  pendingOrders: number;
  deliveredToday: number;
}
