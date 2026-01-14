'use client'

interface StatsOverviewProps {
  totalDrivers: number;
  onlineDrivers: number;
  activeOrders: number;
  completedToday: number;
  totalRevenue: number;
  averageDeliveryTime: number;
}

export default function StatsOverview({
  totalDrivers,
  onlineDrivers,
  activeOrders,
  completedToday,
  totalRevenue,
  averageDeliveryTime
}: StatsOverviewProps) {
  const stats = [
    {
      title: 'إجمالي المناديب',
      value: totalDrivers,
      icon: '👥',
      color: 'bg-blue-500',
      textColor: 'text-blue-600'
    },
    {
      title: 'المناديب المتصلين',
      value: onlineDrivers,
      icon: '🟢',
      color: 'bg-green-500',
      textColor: 'text-green-600'
    },
    {
      title: 'الطلبات النشطة',
      value: activeOrders,
      icon: '🛵',
      color: 'bg-orange-500',
      textColor: 'text-orange-600'
    },
    {
      title: 'مكتمل اليوم',
      value: completedToday,
      icon: '✅',
      color: 'bg-purple-500',
      textColor: 'text-purple-600'
    },
    {
      title: 'الإيرادات اليوم',
      value: `${totalRevenue.toLocaleString()} ج.س`,
      icon: '💵',
      color: 'bg-yellow-500',
      textColor: 'text-yellow-600'
    },
    {
      title: 'متوسط وقت التوصيل',
      value: `${averageDeliveryTime} دقيقة`,
      icon: '⏱️',
      color: 'bg-indigo-500',
      textColor: 'text-indigo-600'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
      {stats.map((stat, index) => (
        <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-2">
            <div className={`w-8 h-8 ${stat.color} rounded-lg flex items-center justify-center text-white text-sm`}>
              {stat.icon}
            </div>
          </div>
          <div className={`text-2xl font-bold ${stat.textColor} mb-1`}>
            {stat.value}
          </div>
          <div className="text-xs text-gray-600">
            {stat.title}
          </div>
        </div>
      ))}
    </div>
  );
}