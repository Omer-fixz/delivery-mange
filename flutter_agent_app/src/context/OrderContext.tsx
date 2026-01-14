import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import firestore from '@react-native-firebase/firestore';
import functions from '@react-native-firebase/functions';
import { useAuth } from './AuthContext';

interface Order {
  id: string;
  restaurantId: string;
  restaurantName: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  pickupLocation: {
    latitude: number;
    longitude: number;
    address: string;
  };
  deliveryLocation: {
    latitude: number;
    longitude: number;
    address: string;
  };
  items: Array<{
    name: string;
    quantity: number;
    price: number;
  }>;
  subtotal: number;
  deliveryFee: number;
  platformFee: number;
  total: number;
  status: 'pending' | 'accepted' | 'picked_up' | 'in_transit' | 'delivered' | 'cancelled';
  agentId?: string;
  agentName?: string;
  createdAt: Date;
  acceptedAt?: Date;
  pickedUpAt?: Date;
  deliveredAt?: Date;
  deliveryProof?: string; // Cloudinary URL
}

interface OrderContextType {
  availableOrders: Order[];
  currentOrder: Order | null;
  loading: boolean;
  acceptOrder: (orderId: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: Order['status'], proof?: string) => Promise<void>;
  rejectOrder: (orderId: string) => Promise<void>;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const useOrder = () => {
  const context = useContext(OrderContext);
  if (context === undefined) {
    throw new Error('useOrder must be used within an OrderProvider');
  }
  return context;
};

interface OrderProviderProps {
  children: ReactNode;
}

export const OrderProvider: React.FC<OrderProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [availableOrders, setAvailableOrders] = useState<Order[]>([]);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setAvailableOrders([]);
      setCurrentOrder(null);
      setLoading(false);
      return;
    }

    // Listen for available orders
    const availableOrdersUnsubscribe = firestore()
      .collection('orders')
      .where('status', '==', 'pending')
      .where('agentId', '==', null)
      .onSnapshot((snapshot) => {
        const orders = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate(),
        })) as Order[];
        setAvailableOrders(orders);
      });

    // Listen for current order
    const currentOrderUnsubscribe = firestore()
      .collection('orders')
      .where('agentId', '==', user.uid)
      .where('status', 'in', ['accepted', 'picked_up', 'in_transit'])
      .onSnapshot((snapshot) => {
        if (!snapshot.empty) {
          const order = {
            id: snapshot.docs[0].id,
            ...snapshot.docs[0].data(),
            createdAt: snapshot.docs[0].data().createdAt?.toDate(),
          } as Order;
          setCurrentOrder(order);
        } else {
          setCurrentOrder(null);
        }
      });

    setLoading(false);

    return () => {
      availableOrdersUnsubscribe();
      currentOrderUnsubscribe();
    };
  }, [user]);

  const acceptOrder = async (orderId: string) => {
    if (!user) return;

    try {
      // Check escrow balance first
      const escrowCheck = functions().httpsCallable('checkEscrowBalance');
      const result = await escrowCheck({ orderId, agentId: user.uid });

      if (!result.data.canAccept) {
        throw new Error('Insufficient escrow balance');
      }

      await firestore()
        .collection('orders')
        .doc(orderId)
        .update({
          agentId: user.uid,
          agentName: user.name,
          status: 'accepted',
          acceptedAt: firestore.FieldValue.serverTimestamp(),
        });
    } catch (error) {
      throw error;
    }
  };

  const updateOrderStatus = async (orderId: string, status: Order['status'], proof?: string) => {
    try {
      const updateData: any = {
        status,
      };

      if (status === 'picked_up') {
        updateData.pickedUpAt = firestore.FieldValue.serverTimestamp();
      } else if (status === 'delivered') {
        updateData.deliveredAt = firestore.FieldValue.serverTimestamp();
        if (proof) {
          updateData.deliveryProof = proof;
        }
      }

      await firestore()
        .collection('orders')
        .doc(orderId)
        .update(updateData);
    } catch (error) {
      throw error;
    }
  };

  const rejectOrder = async (orderId: string) => {
    try {
      await firestore()
        .collection('orders')
        .doc(orderId)
        .update({
          agentId: null,
          status: 'pending',
          acceptedAt: null,
        });
    } catch (error) {
      throw error;
    }
  };

  const value: OrderContextType = {
    availableOrders,
    currentOrder,
    loading,
    acceptOrder,
    updateOrderStatus,
    rejectOrder,
  };

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
};
