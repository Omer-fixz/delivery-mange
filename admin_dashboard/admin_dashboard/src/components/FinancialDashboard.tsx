'use client';

import { useEffect, useState } from 'react';

interface PlatformReport {
  startDate: string;
  endDate: string;
  totalOrders: number;
  totalRevenue: number;
  totalCommissions: number;
  totalAgentEarnings: number;
  platformProfit: number;
  activeAgents: number;
  totalRestaurants: number;
  averageOrderValue: number;
}

export default function FinancialDashboard() {
  const [report, setReport] = useState<PlatformReport | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPlatformReport();
  }, []);

  const fetchPlatformReport = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/financial/reports?type=platform');
      const data = await response.json();
      setReport(data);
    } catch (error) {
      console.error('Error fetching platform report:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-4">جاري التحميل...</div>;
  }

  if (!report) {
    return <div className="p-4">لم يتم العثور على بيانات</div>;
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h2 className="text-2xl font-bold mb-6 text-right">لوحة المالية</h2>

      {/* الفترة الزمنية */}
      <div className="mb-6 p-4 bg-gray-50 rounded">
        <p className="text-right text-gray-600">
          من {report.startDate} إلى {report.endDate}
        </p>
      </div>

      {/* شبكة الإحصائيات */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {/* إجمالي الطلبات */}
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-right text-gray-600 text-sm mb-2">إجمالي الطلبات</p>
          <p className="text-right text-3xl font-bold text-blue-600">
            {report.totalOrders.toLocaleString('ar-SA')}
          </p>
        </div>

        {/* إجمالي الإيرادات */}
        <div className="p-4 bg-green-50 rounded-lg border border-green-200">
          <p className="text-right text-gray-600 text-sm mb-2">إجمالي الإيرادات</p>
          <p className="text-right text-3xl font-bold text-green-600">
            {(report.totalRevenue / 1000000).toFixed(1)}M
          </p>
          <p className="text-right text-xs text-gray-500 mt-1">
            {report.totalRevenue.toLocaleString('ar-SA')} ج.س
          </p>
        </div>

        {/* العمولات */}
        <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
          <p className="text-right text-gray-600 text-sm mb-2">العمولات</p>
          <p className="text-right text-3xl font-bold text-yellow-600">
            {(report.totalCommissions / 1000000).toFixed(1)}M
          </p>
          <p className="text-right text-xs text-gray-500 mt-1">
            {report.totalCommissions.toLocaleString('ar-SA')} ج.س
          </p>
        </div>

        {/* أرباح المندوبين */}
        <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
          <p className="text-right text-gray-600 text-sm mb-2">أرباح المندوبين</p>
          <p className="text-right text-3xl font-bold text-purple-600">
            {(report.totalAgentEarnings / 1000000).toFixed(1)}M
          </p>
          <p className="text-right text-xs text-gray-500 mt-1">
            {report.totalAgentEarnings.toLocaleString('ar-SA')} ج.س
          </p>
        </div>

        {/* صافي الربح */}
        <div className="p-4 bg-red-50 rounded-lg border border-red-200">
          <p className="text-right text-gray-600 text-sm mb-2">صافي الربح</p>
          <p className="text-right text-3xl font-bold text-red-600">
            {(report.platformProfit / 1000000).toFixed(1)}M
          </p>
          <p className="text-right text-xs text-gray-500 mt-1">
            {report.platformProfit.toLocaleString('ar-SA')} ج.س
          </p>
        </div>

        {/* متوسط قيمة الطلب */}
        <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
          <p className="text-right text-gray-600 text-sm mb-2">متوسط قيمة الطلب</p>
          <p className="text-right text-3xl font-bold text-indigo-600">
            {report.averageOrderValue.toLocaleString('ar-SA')}
          </p>
          <p className="text-right text-xs text-gray-500 mt-1">ج.س</p>
        </div>
      </div>

      {/* إحصائيات إضافية */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* المندوبين النشطين */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <p className="text-right text-gray-600 text-sm mb-2">المندوبين النشطين</p>
          <p className="text-right text-2xl font-bold text-gray-800">
            {report.activeAgents}
          </p>
        </div>

        {/* عدد المطاعم */}
        <div className="p-4 bg-gray-50 rounded-lg">
          <p className="text-right text-gray-600 text-sm mb-2">عدد المطاعم</p>
          <p className="text-right text-2xl font-bold text-gray-800">
            {report.totalRestaurants}
          </p>
        </div>
      </div>

      {/* ملخص مالي */}
      <div className="mt-8 p-4 bg-gradient-to-l from-green-50 to-blue-50 rounded-lg border border-green-200">
        <h3 className="text-right text-lg font-bold mb-4">ملخص مالي</h3>
        <div className="space-y-2 text-right">
          <p className="text-gray-700">
            <span className="font-semibold">إجمالي الإيرادات:</span>{' '}
            {report.totalRevenue.toLocaleString('ar-SA')} ج.س
          </p>
          <p className="text-gray-700">
            <span className="font-semibold">تكاليف المندوبين:</span>{' '}
            {report.totalAgentEarnings.toLocaleString('ar-SA')} ج.س
          </p>
          <p className="text-gray-700">
            <span className="font-semibold">صافي الربح:</span>{' '}
            <span className="text-green-600 font-bold">
              {report.platformProfit.toLocaleString('ar-SA')} ج.س
            </span>
          </p>
          <p className="text-gray-700 mt-4">
            <span className="font-semibold">نسبة الربح:</span>{' '}
            <span className="text-green-600 font-bold">
              {((report.platformProfit / report.totalRevenue) * 100).toFixed(1)}%
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
