// أنواع البيانات الأساسية للنظام

export interface Agent {
  id: string;
  phoneNumber: string;
  fullName: string;
  profileImage: string;
  idImage: string;
  vehicleType: 'bike' | 'car' | 'motorcycle';
  area: string;
  status: 'pending' | 'active' | 'inactive' | 'suspended';
  balance: number; // الرصيد (له / عليه)
  totalOrders: number;
  rating: number;
  createdAt: Date;
  updatedAt: Date;
  fcmToken?: string; // Firebase Cloud Messaging Token
  lastLocationUpdate?: Date;
  latitude?: number;
  longitude?: number;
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
  orderAmount: number; // قيمة الطلب
  deliveryFee: number; // عمولة التوصيل
  agentCommission: number; // عمولة المندوب
  netAmount: number; // المبلغ الصافي المطلوب تسليمه
  status: 'pending' | 'accepted' | 'picked_up' | 'in_transit' | 'delivered' | 'cancelled';
  items: OrderItem[];
  notes?: string;
  proofImage?: string; // صورة إثبات التسليم
  proofLocation?: {
    latitude: number;
    longitude: number;
  };
  proofTimestamp?: Date;
  createdAt: Date;
  updatedAt: Date;
  acceptedAt?: Date;
  deliveredAt?: Date;
  expiresAt?: Date; // ينتهي العرض بعد 20 ثانية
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
  type: 'credit' | 'debit'; // إضافة أو خصم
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

export interface AdminUser {
  id: string;
  email: string;
  role: 'admin' | 'dispatcher' | 'accountant';
  name: string;
  createdAt: Date;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token?: string;
  user?: Agent | AdminUser;
  error?: string;
}

export interface OrderNotification {
  orderId: string;
  agentId: string;
  type: 'new_order' | 'order_accepted' | 'order_rejected' | 'order_delivered';
  data: any;
  timestamp: Date;
}
