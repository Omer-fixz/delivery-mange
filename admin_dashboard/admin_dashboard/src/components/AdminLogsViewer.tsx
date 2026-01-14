'use client';

import { useEffect, useState } from 'react';
import { httpsCallable, functions } from '@/lib/firebase';
import { toast } from 'react-hot-toast';

interface AdminLog {
  id: string;
  action: string;
  targetType: string;
  targetId: string;
  performedBy: string;
  performedByPhone: string;
  timestamp: any;
  ipAddress: string;
  status: 'success' | 'error';
  error?: string;
  beforeData?: any;
  afterData?: any;
}

export default function AdminLogsViewer() {
  const [logs, setLogs] = useState<AdminLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('');
  const [selectedLog, setSelectedLog] = useState<AdminLog | null>(null);

  useEffect(() => {
    fetchLogs();
  }, [filter]);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const callable = httpsCallable(functions, 'getAdminLogs');
      const result = await callable({
        limit: 50,
        offset: 0,
        action: filter || undefined,
      });

      const logsData = result.data.logs.map((log: any) => ({
        ...log,
        timestamp: log.timestamp?.toDate?.() || new Date(log.timestamp),
      }));

      setLogs(logsData);
    } catch (error: any) {
      console.error('Error fetching logs:', error);
      toast.error('خطأ في تحميل السجلات');
    } finally {
      setLoading(false);
    }
  };

  const getActionLabel = (action: string) => {
    const labels: Record<string, string> = {
      SUSPEND_AGENT: 'إيقاف المندوب',
      ACTIVATE_AGENT: 'إعادة تشغيل المندوب',
      DELETE_AGENT: 'حذف المندوب',
    };
    return labels[action] || action;
  };

  const getActionColor = (action: string) => {
    const colors: Record<string, string> = {
      SUSPEND_AGENT: 'bg-yellow-100 text-yellow-800',
      ACTIVATE_AGENT: 'bg-green-100 text-green-800',
      DELETE_AGENT: 'bg-red-100 text-red-800',
    };
    return colors[action] || 'bg-gray-100 text-gray-800';
  };

  const getStatusColor = (status: string) => {
    return status === 'success'
      ? 'bg-green-100 text-green-800'
      : 'bg-red-100 text-red-800';
  };

  if (loading) {
    return <div className="p-4 text-center">جاري التحميل...</div>;
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-6 text-right">سجلات العمليات الإدارية</h2>

      {/* الفلاتر */}
      <div className="mb-6 flex gap-2 justify-end">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="px-4 py-2 border rounded text-right"
        >
          <option value="">جميع العمليات</option>
          <option value="SUSPEND_AGENT">إيقاف المندوب</option>
          <option value="ACTIVATE_AGENT">إعادة التشغيل</option>
          <option value="DELETE_AGENT">حذف المندوب</option>
        </select>
      </div>

      {/* جدول السجلات */}
      <div className="overflow-x-auto">
        <table className="w-full text-right text-sm">
          <thead className="bg-gray-100 border-b">
            <tr>
              <th className="px-4 py-3">العملية</th>
              <th className="px-4 py-3">المندوب</th>
              <th className="px-4 py-3">المسؤول</th>
              <th className="px-4 py-3">التاريخ والوقت</th>
              <th className="px-4 py-3">الحالة</th>
              <th className="px-4 py-3">الإجراء</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id} className="border-b hover:bg-gray-50">
                <td className="px-4 py-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getActionColor(log.action)}`}>
                    {getActionLabel(log.action)}
                  </span>
                </td>
                <td className="px-4 py-3">{log.targetId}</td>
                <td className="px-4 py-3">
                  <div className="text-sm">
                    <p className="font-semibold">{log.performedByPhone}</p>
                    <p className="text-gray-500 text-xs">{log.performedBy}</p>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm">
                  {log.timestamp instanceof Date
                    ? log.timestamp.toLocaleString('ar-SA')
                    : new Date(log.timestamp).toLocaleString('ar-SA')}
                </td>
                <td className="px-4 py-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(log.status)}`}>
                    {log.status === 'success' ? 'نجح' : 'خطأ'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    onClick={() => setSelectedLog(log)}
                    className="text-blue-600 hover:text-blue-800 font-semibold text-sm"
                  >
                    عرض التفاصيل
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {logs.length === 0 && (
        <div className="text-center py-8 text-gray-500">لا توجد سجلات</div>
      )}

      {/* نافذة التفاصيل */}
      {selectedLog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-96 overflow-y-auto">
            <h3 className="text-xl font-bold mb-4 text-right">تفاصيل العملية</h3>

            <div className="space-y-4 text-right">
              {/* العملية */}
              <div>
                <p className="text-sm text-gray-600">العملية</p>
                <p className="font-semibold">{getActionLabel(selectedLog.action)}</p>
              </div>

              {/* المندوب */}
              <div>
                <p className="text-sm text-gray-600">المندوب</p>
                <p className="font-semibold">{selectedLog.targetId}</p>
              </div>

              {/* المسؤول */}
              <div>
                <p className="text-sm text-gray-600">المسؤول</p>
                <p className="font-semibold">{selectedLog.performedByPhone}</p>
              </div>

              {/* التاريخ والوقت */}
              <div>
                <p className="text-sm text-gray-600">التاريخ والوقت</p>
                <p className="font-semibold">
                  {selectedLog.timestamp instanceof Date
                    ? selectedLog.timestamp.toLocaleString('ar-SA')
                    : new Date(selectedLog.timestamp).toLocaleString('ar-SA')}
                </p>
              </div>

              {/* IP Address */}
              <div>
                <p className="text-sm text-gray-600">عنوان IP</p>
                <p className="font-semibold font-mono text-sm">{selectedLog.ipAddress}</p>
              </div>

              {/* الحالة */}
              <div>
                <p className="text-sm text-gray-600">الحالة</p>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(selectedLog.status)}`}>
                  {selectedLog.status === 'success' ? 'نجح' : 'خطأ'}
                </span>
              </div>

              {/* الخطأ (إن وجد) */}
              {selectedLog.error && (
                <div>
                  <p className="text-sm text-gray-600">الخطأ</p>
                  <p className="font-semibold text-red-600">{selectedLog.error}</p>
                </div>
              )}

              {/* البيانات القديمة */}
              {selectedLog.beforeData && (
                <div>
                  <p className="text-sm text-gray-600">البيانات قبل التعديل</p>
                  <pre className="bg-gray-100 p-2 rounded text-xs overflow-x-auto">
                    {JSON.stringify(selectedLog.beforeData, null, 2)}
                  </pre>
                </div>
              )}

              {/* البيانات الجديدة */}
              {selectedLog.afterData && (
                <div>
                  <p className="text-sm text-gray-600">البيانات بعد التعديل</p>
                  <pre className="bg-gray-100 p-2 rounded text-xs overflow-x-auto">
                    {JSON.stringify(selectedLog.afterData, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            <button
              onClick={() => setSelectedLog(null)}
              className="w-full mt-6 px-4 py-2 bg-gray-300 text-gray-800 rounded hover:bg-gray-400"
            >
              إغلاق
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
