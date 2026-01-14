import FinancialDashboard from '@/components/FinancialDashboard';
import SettlementsManager from '@/components/SettlementsManager';

export default function FinancialPage() {
  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-right">النظام المالي</h1>

        {/* لوحة المالية */}
        <div className="mb-8">
          <FinancialDashboard />
        </div>

        {/* إدارة التسويات */}
        <div className="mb-8">
          <SettlementsManager />
        </div>
      </div>
    </div>
  );
}
