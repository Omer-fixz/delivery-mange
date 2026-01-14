'use client';

import { useEffect, useState } from 'react';

interface Settlement {
  id: string;
  agentId: string;
  agentName: string;
  amount: number;
  method: string;
  status: 'pending' | 'completed' | 'rejected';
  notes: string;
  createdAt: number;
  approvedAt?: number;
  rejectionReason?: string;
}

export default function SettlementsManager() {
  const [settlements, setSettlements] = useState<Settlement[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed' | 'rejected'>('all');
  const [selectedSettlement, setSelectedSettlement] = useState<Settlement | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    fetchSettlements();
  }, [filter]);

  const fetchSettlements = async () => {
    try {
      setLoading(true);
      const url = new URL('/api/financial/settlements', window.location.origin);
      url.searchParams.append('type', 'agent');
      if (filter !== 'all') {
        url.searchParams.append('status', filter);
      }
      const response = await fetch(url.toString());
      const data = await response.json();
      setSettlements(data);
    } catch (error) {
      console.error('Error fetching settlements:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (settlementId: string) => {
    try {
      const response = await fetch('/api/financial/settlements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'approve',
          settlementId,
        }),
      });

      if (response.ok) {
        fetchSettlements();
        setSelectedSettlement(null);
      }
    } catch (error) {
      console.error('Error approving settlement:', error);
    }
  };

  const handleReject = async (settlementId: string) => {
    try {
      const response = await fetch('/api/financial/settlements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reject',
          settlementId,
          reason: rejectionReason,
        }),
      });

      if (response.ok) {
        fetchSettlements();
        setSelectedSettlement(null);
        setRejectionReason('');
      }
    } catch (error) {
      console.error('Error rejecting settlement:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const badges: Record<string, { bg: string; text: string; label: string }> = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'قيد الانتظار' },
      completed: { bg: 'bg-green-100', text: 'text-green-800', label: 'مكتملة' },
      rejected: { bg: 'bg-red-100', text: 'text-red-800', label: 'مرفوضة' },
    };
    const badge = badges[status] || badges.pending;
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${badge.bg} ${badge.text}`}>
        {badge.label}
      </span>
    );
  };

  if (loading) {
    return <div className="p-4">جاري التحميل...</div>;
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-6 text-right">إدارة التسويات</h2>

      {/* الفلاتر */}
      <div className="mb-6 flex gap-2 justify-end">
        {(['all', 'pending', 'completed', 'rejected'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded ${
              filter === f
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            }`}
          >
            {f === 'all' && 'الكل'}
            {f === 'pending' && 'قيد الانتظار'}
            {f === 'completed' && 'مكتملة'}
            {f === 'rejected' && 'مرفوضة'}
          </button>
        ))}
      </div>

      {/* جدول التسويات */}
      <div className="overflow-x-auto">
        <table className="w-full text-right">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="px-4 py-3">المندوب</th>
              <th className="px-4 py-3">المبلغ</th>
              <th className="px-4 py-3">الطريقة</th>
              <th className="px-4 py-3">الحالة</th>
              <th className="px-4 py-3">التاريخ</th>
              <th className="px-4 py-3">الإجراءات</th>
            </tr>
          </thead>
          <tbody>
            {settlements.map((settlement) => (
              <tr key={settlement.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">{settlement.agentName}</td>
                <td className="px-4 py-3 font-semibold">
                  {settlement.amount.toLocaleString('ar-SA')} ج.س
                </td>
                <td className="px-4 py-3">
                  {settlement.method === 'cash' ? 'نقداً' : 'تحويل بنكي'}
                </td>
                <td className="px-4 py-3">{getStatusBadge(settlement.status)}</td>
                <td className="px-4 py-3">
                  {new Date(settlement.createdAt).toLocaleDateString('ar-SA')}
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => setSelectedSettlement(settlement)}
                    className="text-blue-600 hover:text-blue-800 font-semibold"
                  >
                    عرض
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {settlements.length === 0 && (
        <div className="text-center py-8 text-gray-500">لا توجد تسويات</div>
      )}

      {/* نافذة التفاصيل */}
      {selectedSettlement && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4 text-right">تفاصيل التسوية</h3>

            <div className="space-y-3 mb-6 text-right">
              <p>
                <span className="font-semibold">المندوب:</span> {selectedSettlement.agentName}
              </p>
              <p>
                <span className="font-semibold">المبلغ:</span>{' '}
                {selectedSettlement.amount.toLocaleString('ar-SA')} ج.س
              </p>
              <p>
                <span className="font-semibold">الطريقة:</span>{' '}
                {selectedSettlement.method === 'cash' ? 'نقداً' : 'تحويل بنكي'}
              </p>
              <p>
                <span className="font-semibold">الحالة:</span>{' '}
                {getStatusBadge(selectedSettlement.status)}
              </p>
              <p>
                <span className="font-semibold">الملاحظات:</span> {selectedSettlement.notes}
              </p>
              <p>
                <span className="font-semibold">التاريخ:</span>{' '}
                {new Date(selectedSettlement.createdAt).toLocaleDateString('ar-SA')}
              </p>
            </div>

            {/* الإجراءات */}
            {selectedSettlement.status === 'pending' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-right text-sm font-semibold mb-2">
                    سبب الرفض (إن وجد)
                  </label>
                  <textarea
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    className="w-full p-2 border rounded text-right"
                    rows={3}
                    placeholder="أدخل سبب الرفض..."
                  />
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleReject(selectedSettlement.id)}
                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                  >
                    رفض
                  </button>
                  <button
                    onClick={() => handleApprove(selectedSettlement.id)}
                    className="flex-1 px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    موافقة
                  </button>
                </div>
              </div>
            )}

            {selectedSettlement.status === 'rejected' && selectedSettlement.rejectionReason && (
              <div className="p-3 bg-red-50 rounded mb-4 text-right">
                <p className="text-sm font-semibold text-red-800">سبب الرفض:</p>
                <p className="text-sm text-red-700">{selectedSettlement.rejectionReason}</p>
              </div>
            )}

            <button
              onClick={() => {
                setSelectedSettlement(null);
                setRejectionReason('');
              }}
              className="w-full px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
