'use client';

import { useEffect, useState } from 'react';
import { useAdminStore, Order } from '@/store/adminStore';

export default function OrdersList() {
  const { orders, setOrders, agents } = useAdminStore();
  const [loading, setLoading] = useState(true);
  const [selectedAgentId, setSelectedAgentId] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await fetch('/api/orders');
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      setOrders(data);
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError('فشل تحميل الطلبات');
    } finally {
      setLoading(false);
    }
  };

  const handleAssignOrder = async (orderId: string) => {
    if (!selectedAgentId) {
      alert('اختر مندوب أولاً');
      return;
    }

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, agentId: selectedAgentId }),
      });
      if (response.ok) {
        fetchOrders();
        setSelectedAgentId('');
      }
    } catch (error) {
      console.error('Error assigning order:', error);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      accepted: 'bg-blue-100 text-blue-800',
      picked: 'bg-purple-100 text-purple-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: 'قيد الانتظار',
      accepted: 'مقبول',
      picked: 'تم الاستلام',
      delivered: 'تم التسليم',
      cancelled: 'ملغى',
    };
    return labels[status] || status;
  };

  if (loading) {
    return <div className="p-4 text-center">جاري التحميل...</div>;
  }

  if (error) {
    return <div className="p-4 text-center text-red-600">{error}</div>;
  }

  const pendingOrders = orders.filter((o: Order) => o.status === 'pending');

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4 text-right">الطلبات</h2>

      {pendingOrders.length > 0 && (
        <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h3 className="font-bold text-right mb-3">طلبات قيد الانتظار ({pendingOrders.length})</h3>
          <div className="space-y-3">
            {pendingOrders.map((order: Order) => (
              <div key={order.id} className="bg-white p-3 rounded border border-yellow-200">
                <div className="flex justify-between items-start mb-3">
                  <div className="text-right flex-1">
                    <p className="font-semibold">المبلغ: {order.amount} ج.س</p>
                    <p className="text-sm text-gray-600">العمولة: {order.commission} ج.س</p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <select
                    value={selectedAgentId}
                    onChange={(e) => setSelectedAgentId(e.target.value)}
                    className="flex-1 p-2 border border-gray-300 rounded text-right"
                  >
                    <option value="">اختر مندوب</option>
                    {agents.map((agent: any) => (
                      <option key={agent.id} value={agent.id}>
                        {agent.name} - {agent.area}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleAssignOrder(order.id)}
                    className="bg-green-600 text-white px-4 py-2 rounded font-semibold hover:bg-green-700"
                  >
                    تعيين
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-3">
        {orders.map((order: Order) => (
          <div key={order.id} className="bg-white p-4 rounded-lg border border-gray-200">
            <div className="flex justify-between items-start">
              <div className="text-right flex-1">
                <p className="font-semibold">الطلب: {order.id.slice(0, 8)}</p>
                <p className="text-sm text-gray-600">المبلغ: {order.amount} ج.س</p>
                <p className="text-sm text-gray-600">من: {order.pickupLocation}</p>
                <p className="text-sm text-gray-600">إلى: {order.deliveryLocation}</p>
              </div>

              <span className={`px-3 py-1 rounded text-sm font-semibold ${getStatusColor(order.status)}`}>
                {getStatusLabel(order.status)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
