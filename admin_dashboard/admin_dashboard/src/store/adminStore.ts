import { create } from 'zustand';

export interface Agent {
  id: string;
  phone: string;
  name: string;
  profileImage: string;
  idImage: string;
  vehicleType: 'bike' | 'car';
  area: string;
  status: 'pending' | 'active' | 'suspended' | 'inactive';
  balance: number;
  totalDeliveries: number;
  rating: number;
  createdAt: number;
  approvedAt?: number;
}

export interface Order {
  id: string;
  restaurantId: string;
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
}

export interface Restaurant {
  id: string;
  name: string;
  phone: string;
  area: string;
  totalOrders: number;
  totalAmount: number;
  settled: number;
  pending: number;
  createdAt: number;
}

interface AdminStore {
  agents: Agent[];
  orders: Order[];
  restaurants: Restaurant[];
  selectedAgent: Agent | null;
  selectedOrder: Order | null;
  
  setAgents: (agents: Agent[]) => void;
  setOrders: (orders: Order[]) => void;
  setRestaurants: (restaurants: Restaurant[]) => void;
  setSelectedAgent: (agent: Agent | null) => void;
  setSelectedOrder: (order: Order | null) => void;
  
  approveAgent: (agentId: string) => Promise<void>;
  suspendAgent: (agentId: string) => Promise<void>;
  assignOrder: (orderId: string, agentId: string) => Promise<void>;
}

export const useAdminStore = create<AdminStore>((set) => ({
  agents: [],
  orders: [],
  restaurants: [],
  selectedAgent: null,
  selectedOrder: null,
  
  setAgents: (agents) => set({ agents }),
  setOrders: (orders) => set({ orders }),
  setRestaurants: (restaurants) => set({ restaurants }),
  setSelectedAgent: (agent) => set({ selectedAgent: agent }),
  setSelectedOrder: (order) => set({ selectedOrder: order }),
  
  approveAgent: async (agentId) => {
    // سيتم تنفيذه في الـ API
    console.log('Approving agent:', agentId);
  },
  
  suspendAgent: async (agentId) => {
    // سيتم تنفيذه في الـ API
    console.log('Suspending agent:', agentId);
  },
  
  assignOrder: async (orderId, agentId) => {
    // سيتم تنفيذه في الـ API
    console.log('Assigning order:', orderId, 'to agent:', agentId);
  },
}));
