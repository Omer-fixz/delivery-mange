import { create } from 'zustand';

export interface Agent {
  id: string;
  phone: string;
  name: string;
  profileImage: string;
  idImage: string;
  vehicleType: 'bike' | 'car';
  area: string;
  status: 'pending' | 'active' | 'suspended' | 'inactive' | 'available' | 'busy';
  balance: number;
  totalDeliveries: number;
  rating: number;
  createdAt: number;
  approvedAt?: number;
}

export interface Order {
  id: string;
  restaurantId: string;
  restaurantName: string;
  agentId?: string;
  pickupLocation: string;
  deliveryLocation: string;
  amount: number;
  commission: number;
  status: 'pending' | 'accepted' | 'picked' | 'delivered' | 'cancelled';
  createdAt: number;
  acceptedAt?: number;
  deliveredAt?: number;
  proofImage?: string;
  gpsLocation?: { lat: number; lng: number };
  expiresAt?: number; // وقت انتهاء صلاحية الطلب (20 ثانية)
}

export interface Transaction {
  id: string;
  agentId: string;
  orderId: string;
  type: 'debit' | 'credit'; // خصم أو إضافة
  amount: number;
  description: string;
  createdAt: number;
}

interface AgentStore {
  // بيانات المندوب
  currentAgent: Agent | null;
  isAuthenticated: boolean;
  
  // الطلبات
  currentOrder: Order | null;
  pendingOrders: Order[];
  completedOrders: Order[];
  
  // المعاملات المالية
  transactions: Transaction[];
  
  // الحالة
  isOnline: boolean;
  currentLocation: { lat: number; lng: number } | null;
  
  // الدوال
  setCurrentAgent: (agent: Agent | null) => void;
  setIsAuthenticated: (value: boolean) => void;
  setCurrentOrder: (order: Order | null) => void;
  setPendingOrders: (orders: Order[]) => void;
  setCompletedOrders: (orders: Order[]) => void;
  setTransactions: (transactions: Transaction[]) => void;
  setIsOnline: (value: boolean) => void;
  setCurrentLocation: (location: { lat: number; lng: number } | null) => void;
  
  // العمليات
  acceptOrder: (order: Order) => Promise<void>;
  rejectOrder: (orderId: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
  submitDeliveryProof: (orderId: string, proofImage: string, location: { lat: number; lng: number }) => Promise<void>;
  updateBalance: (amount: number, description: string) => void;
}

export const useAgentStore = create<AgentStore>((set, get) => ({
  currentAgent: null,
  isAuthenticated: false,
  currentOrder: null,
  pendingOrders: [],
  completedOrders: [],
  transactions: [],
  isOnline: false,
  currentLocation: null,
  
  setCurrentAgent: (agent) => set({ currentAgent: agent }),
  setIsAuthenticated: (value) => set({ isAuthenticated: value }),
  setCurrentOrder: (order) => set({ currentOrder: order }),
  setPendingOrders: (orders) => set({ pendingOrders: orders }),
  setCompletedOrders: (orders) => set({ completedOrders: orders }),
  setTransactions: (transactions) => set({ transactions }),
  setIsOnline: (value) => set({ isOnline: value }),
  setCurrentLocation: (location) => set({ currentLocation: location }),
  
  acceptOrder: async (order) => {
    const { currentAgent } = get();
    if (!currentAgent) return;
    
    // تحديث الطلب في Firestore
    console.log('Accepting order:', order.id);
    set({ currentOrder: order });
  },
  
  rejectOrder: async (orderId) => {
    console.log('Rejecting order:', orderId);
    set({ currentOrder: null });
  },
  
  updateOrderStatus: async (orderId, status) => {
    console.log('Updating order status:', orderId, status);
  },
  
  submitDeliveryProof: async (orderId, proofImage, location) => {
    console.log('Submitting delivery proof:', orderId);
  },
  
  updateBalance: (amount, description) => {
    const { currentAgent, transactions } = get();
    if (!currentAgent) return;
    
    const newTransaction: Transaction = {
      id: Date.now().toString(),
      agentId: currentAgent.id,
      orderId: '',
      type: amount > 0 ? 'credit' : 'debit',
      amount: Math.abs(amount),
      description,
      createdAt: Date.now(),
    };
    
    set({
      currentAgent: {
        ...currentAgent,
        balance: currentAgent.balance + amount,
      },
      transactions: [newTransaction, ...transactions],
    });
  },
}));
