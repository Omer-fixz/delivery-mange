'use client'

import { useState } from 'react';

interface Settlement {
  id: string;
  driverId: string;
  driverName: string;
  amount: number;
  method: 'cash' | 'bank_transfer' | 'mobile_money';
  status: 'pending' | 'completed' | 'failed';
  timestamp: Date;
  receiptImage?: string;
  notes?: string;
}

interface CashSettlementProps {
  settlements: Settlement[];
  onCreateSettlement: (driverId: string, amount: number, method: string, notes?: string) => void;
  onUploadReceipt: (settlementId: string, file: File) => void;
  onUpdateStatus: (settlementId: string, status: string) => void;
}

export default function CashSettlement({ 
  settlements, 
  onCreateSettlement, 
  onUploadReceipt, 
  onUpdateStatus 
}: CashSettlementProps) {
  const [showNewSettlement, setShowNewSettlement] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('cash');
  const [notes, setNotes] = useState('');

  const handleSubmitSettlement = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedDriver && amount) {
      onCreateSettlement(selectedDriver, parseFloat(amount), method, notes);
      setSelectedDriver('');
      setAmount('');
      setNotes('');
      setShowNewSettlement(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-100';
      case 'pending': return 'text-yellow-600 bg-yellow-100';
      case 'failed': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'مكتملة';
      case 'pending': return 'في الانتظار';
      case 'failed': return 'فاشلة';
      default: return status;
    }
  };

  const getMethodText = (method: string) => {
    switch (method) {
      case 'cash': return 'نقداً';
      case 'bank_transfer': return 'تحويل بنكي';
      case 'mobile_money': return 'محفظة إلكترونية';
      default: return method;
    }
  };

  const totalPending = settlements
    .filter(s => s.status === 'pending')
    .reduce((sum, s) => sum + s.amount, 0);

  const totalCompleted = settlements
    .filter(s => s.status === 'completed')
    .reduce((sum, s) => sum + s.amount, 0);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* رأس القسم مع الإحصائيات */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800 flex items-center">
            <span className="text-green-500 ml-2">💰</span>
            نظام التحصيل المالي
          </h3>
          <button
            onClick={() => setShowNewSettlement(!showNewSettlement)}
            className="bg-primary text-white px-4 py-2 rounded-lg text-sm hover:bg-purple-700 transition-colors"
          >
            تصفية جديدة
          </button>
        </div>

        {/* إحصائيات سريعة */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-yellow-50 p-3 rounded-lg">
            <div className="text-sm text-yellow-600 mb-1">في الانتظار</div>
            <div className="text-lg font-bold text-yellow-800">
              {totalPending.toLocaleString()} ج.س
            </div>
          </div>
          <div className="bg-green-50 p-3 rounded-lg">
            <div className="text-sm text-green-600 mb-1">مكتملة اليوم</div>
            <div className="text-lg font-bold text-green-800">
              {totalCompleted.toLocaleString()} ج.س
            </div>
          </div>
        </div>
      </div>

      {/* نموذج التصفية الجديدة */}
      {showNewSettlement && (
        <div className="p-4 bg-purple-50 border-b border-purple-200">
          <form onSubmit={handleSubmitSettlement} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  المندوب
                </label>
                <select
                  value={selectedDriver}
                  onChange={(e) => setSelectedDriver(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                >
                  <option value="">اختر المندوب</option>
                  <option value="driver1">أحمد محمد</option>
                  <option value="driver2">محمد علي</option>
                  <option value="driver3">عبدالله حسن</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  المبلغ (ج.س)
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="0"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                طريقة التحصيل
              </label>
              <div className="flex space-x-4 space-x-reverse">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="cash"
                    checked={method === 'cash'}
                    onChange={(e) => setMethod(e.target.value)}
                    className="ml-2"
                  />
                  نقداً
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="bank_transfer"
                    checked={method === 'bank_transfer'}
                    onChange={(e) => setMethod(e.target.value)}
                    className="ml-2"
                  />
                  تحويل بنكي
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="mobile_money"
                    checked={method === 'mobile_money'}
                    onChange={(e) => setMethod(e.target.value)}
                    className="ml-2"
                  />
                  بنكك
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                ملاحظات (اختياري)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                rows={2}
                placeholder="أي ملاحظات إضافية..."
              />
            </div>

            <div className="flex space-x-2 space-x-reverse">
              <button
                type="submit"
                className="bg-primary text-white px-4 py-2 rounded-lg text-sm hover:bg-purple-700 transition-colors"
              >
                إنشاء التصفية
              </button>
              <button
                type="button"
                onClick={() => setShowNewSettlement(false)}
                className="bg-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-400 transition-colors"
              >
                إلغاء
              </button>
            </div>
          </form>
        </div>
      )}

      {/* قائمة التصفيات */}
      <div className="max-h-96 overflow-y-auto">
        {settlements.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <div className="text-4xl mb-2">💰</div>
            <p>لا توجد عمليات تصفية</p>
          </div>
        ) : (
          settlements.map((settlement) => (
            <div key={settlement.id} className="p-4 border-b border-gray-100 last:border-b-0">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center">
                  <h4 className="font-semibold text-gray-800 ml-2">
                    {settlement.driverName}
                  </h4>
                  <span className={`px-2 py-1 rounded-full text-xs ${getStatusColor(settlement.status)}`}>
                    {getStatusText(settlement.status)}
                  </span>
                </div>
                <div className="text-left">
                  <div className="font-bold text-primary">
                    {settlement.amount.toLocaleString()} ج.س
                  </div>
                  <div className="text-xs text-gray-500">
                    {getMethodText(settlement.method)}
                  </div>
                </div>
              </div>

              {settlement.notes && (
                <p className="text-sm text-gray-600 mb-2">{settlement.notes}</p>
              )}

              <div className="flex items-center justify-between text-xs text-gray-500">
                <span>
                  {settlement.timestamp.toLocaleDateString('ar-SA')} - {settlement.timestamp.toLocaleTimeString('ar-SA')}
                </span>
                
                <div className="flex space-x-2 space-x-reverse">
                  {settlement.status === 'pending' && (
                    <>
                      <button
                        onClick={() => onUpdateStatus(settlement.id, 'completed')}
                        className="text-green-600 hover:text-green-800"
                      >
                        تأكيد
                      </button>
                      <button
                        onClick={() => onUpdateStatus(settlement.id, 'failed')}
                        className="text-red-600 hover:text-red-800"
                      >
                        رفض
                      </button>
                    </>
                  )}
                  
                  {settlement.method === 'bank_transfer' && !settlement.receiptImage && (
                    <label className="text-blue-600 hover:text-blue-800 cursor-pointer">
                      رفع إيصال
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) onUploadReceipt(settlement.id, file);
                        }}
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}