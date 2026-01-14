'use client'

import { useState, useEffect } from 'react';
import DriverStatusCard from '@/components/DriverStatusCard';
import InteractiveMap from '@/components/InteractiveMap';
import EmergencyAlerts from '@/components/EmergencyAlerts';
import CashSettlement from '@/components/CashSettlement';
import StatsOverview from '@/components/StatsOverview';
import LiveNotifications from '@/components/LiveNotifications';

// بيانات تجريبية
const mockDrivers = [
  {
    id: 'driver1',
    name: 'أحمد محمد',
    initials: 'أم',
    isOnline: true,
    batteryLevel: 85,
    internetStatus: 'good' as const,
    cashInHand: 15000,
    currentOrder: 'ORD-001',
    location: { lat: 15.5007, lng: 32.5599 }
  },
  {
    id: 'driver2',
    name: 'محمد علي',
    initials: 'مع',
    isOnline: true,
    batteryLevel: 45,
    internetStatus: 'weak' as const,
    cashInHand: 8500,
    location: { lat: 15.5107, lng: 32.5499 }
  },
  {
    id: 'driver3',
    name: 'عبدالله حسن',
    initials: 'عح',
    isOnline: false,
    batteryLevel: 15,
    internetStatus: 'offline' as const,
    cashInHand: 0,
    location: { lat: 15.4907, lng: 32.5699 }
  },
  {
    id: 'driver4',
    name: 'يوسف أحمد',
    initials: 'يأ',
    isOnline: true,
    batteryLevel: 92,
    internetStatus: 'good' as const,
    cashInHand: 12300,
    location: { lat: 15.5207, lng: 32.5399 }
  }
];

const mockAlerts = [
  {
    id: 'alert1',
    type: 'delay' as const,
    driverName: 'أحمد محمد',
    orderId: 'ORD-001',
    message: 'تأخر في تسليم الطلب أكثر من 30 دقيقة',
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    severity: 'high' as const
  },
  {
    id: 'alert2',
    type: 'offline' as const,
    driverName: 'عبدالله حسن',
    orderId: 'ORD-002',
    message: 'المندوب غير متصل منذ أكثر من ساعة',
    timestamp: new Date(Date.now() - 65 * 60 * 1000),
    severity: 'medium' as const
  }
];

const mockNotifications = [
  {
    id: 'notif1',
    type: 'new_order' as const,
    title: 'طلب جديد',
    message: 'تم استلام طلب جديد من مطعم الأصالة',
    timestamp: new Date(Date.now() - 2 * 60 * 1000),
    read: false
  },
  {
    id: 'notif2',
    type: 'order_completed' as const,
    title: 'طلب مكتمل',
    message: 'تم تسليم الطلب ORD-001 بنجاح',
    timestamp: new Date(Date.now() - 15 * 60 * 1000),
    read: false
  },
  {
    id: 'notif3',
    type: 'payment_received' as const,
    title: 'دفعة مستلمة',
    message: 'تم استلام دفعة 15000 ج.س من أحمد محمد',
    timestamp: new Date(Date.now() - 30 * 60 * 1000),
    read: true
  }
];
  {
    id: 'settlement1',
    driverId: 'driver1',
    driverName: 'أحمد محمد',
    amount: 15000,
    method: 'cash' as const,
    status: 'pending' as const,
    timestamp: new Date(),
    notes: 'تصفية نهاية اليوم'
  },
  {
    id: 'settlement2',
    driverId: 'driver2',
    driverName: 'محمد علي',
    amount: 8500,
    method: 'bank_transfer' as const,
    status: 'completed' as const,
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000)
  }
];

export default function AdminDashboard() {
  const [drivers, setDrivers] = useState(mockDrivers);
  const [alerts, setAlerts] = useState(mockAlerts);
  const [settlements, setSettlements] = useState(mockSettlements);
  const [notifications, setNotifications] = useState(mockNotifications);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isMobile, setIsMobile] = useState(false);

  // تحديث الوقت كل ثانية
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // فحص حجم الشاشة
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // إنشاء مواقع الخريطة من بيانات المناديب
  const mapLocations = [
    ...drivers.map(driver => ({
      id: driver.id,
      lat: driver.location?.lat || 15.5007,
      lng: driver.location?.lng || 32.5599,
      type: 'driver' as const,
      status: driver.isOnline ? (driver.currentOrder ? 'busy' : 'available') : 'offline' as const,
      name: driver.name,
      info: `البطارية: ${driver.batteryLevel}% | النقد: ${driver.cashInHand.toLocaleString()} ج.س`
    })),
    // مطاعم تجريبية
    {
      id: 'restaurant1',
      lat: 15.5157,
      lng: 32.5549,
      type: 'restaurant' as const,
      status: 'pending_pickup' as const,
      name: 'مطعم الأصالة',
      info: 'طلب جاهز منذ 10 دقائق'
    },
    {
      id: 'restaurant2',
      lat: 15.4957,
      lng: 32.5649,
      type: 'restaurant' as const,
      name: 'مطعم النيل الأزرق'
    }
  ];

  // معالجات الأحداث
  const handleManualAssign = (driverId: string) => {
    console.log('تعيين يدوي للمندوب:', driverId);
    // هنا ستكون منطق التعيين اليدوي
  };

  const handleSettle = (driverId: string) => {
    console.log('تصفية حساب المندوب:', driverId);
    // هنا ستكون منطق التصفية
  };

  const handleDismissAlert = (alertId: string) => {
    setAlerts(alerts.filter(alert => alert.id !== alertId));
  };

  const handleViewAlertDetails = (alert: any) => {
    console.log('عرض تفاصيل التنبيه:', alert);
    // هنا ستكون منطق عرض التفاصيل
  };

  const handleCreateSettlement = (driverId: string, amount: number, method: string, notes?: string) => {
    const newSettlement = {
      id: `settlement_${Date.now()}`,
      driverId,
      driverName: drivers.find(d => d.id === driverId)?.name || 'غير معروف',
      amount,
      method: method as any,
      status: 'pending' as const,
      timestamp: new Date(),
      notes
    };
    setSettlements([newSettlement, ...settlements]);
  };

  const handleUploadReceipt = (settlementId: string, file: File) => {
    console.log('رفع إيصال للتصفية:', settlementId, file);
    // هنا ستكون منطق رفع الإيصال
  };

  const handleUpdateSettlementStatus = (settlementId: string, status: string) => {
    setSettlements(settlements.map(s => 
      s.id === settlementId ? { ...s, status: status as any } : s
    ));
  };

  const handleLocationClick = (location: any) => {
    console.log('تم النقر على الموقع:', location);
  };

  const handleMarkNotificationAsRead = (notificationId: string) => {
    setNotifications(notifications.map(n => 
      n.id === notificationId ? { ...n, read: true } : n
    ));
  };

  const handleMarkAllNotificationsAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  // إحصائيات سريعة
  const onlineDrivers = drivers.filter(d => d.isOnline).length;
  const totalCash = drivers.reduce((sum, d) => sum + d.cashInHand, 0);
  const activeOrders = drivers.filter(d => d.currentOrder).length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* شريط علوي */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="bg-purple-gradient text-white p-2 rounded-lg ml-3">
                <span className="text-xl">🚚</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">لوحة تحكم مسؤول التوصيل</h1>
                <p className="text-sm text-gray-600">وصلني - نظام إدارة التوصيل</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 space-x-reverse">
              {/* الإشعارات المباشرة */}
              <LiveNotifications
                notifications={notifications}
                onMarkAsRead={handleMarkNotificationAsRead}
                onMarkAllAsRead={handleMarkAllNotificationsAsRead}
              />
              
              <div className="text-left">
                <div className="text-sm font-medium text-gray-800">
                  {currentTime.toLocaleTimeString('ar-SA')}
                </div>
                <div className="text-xs text-gray-600">
                  {currentTime.toLocaleDateString('ar-SA')}
                </div>
              </div>
              
              {/* إحصائيات سريعة */}
              <div className="hidden md:flex items-center space-x-6 space-x-reverse">
                <div className="text-center">
                  <div className="text-lg font-bold text-green-600">{onlineDrivers}</div>
                  <div className="text-xs text-gray-600">مندوب متصل</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-blue-600">{activeOrders}</div>
                  <div className="text-xs text-gray-600">طلب نشط</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-primary">{totalCash.toLocaleString()}</div>
                  <div className="text-xs text-gray-600">ج.س إجمالي</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* المحتوى الرئيسي */}
      <main className="p-4">
        {/* إحصائيات عامة */}
        <StatsOverview
          totalDrivers={drivers.length}
          onlineDrivers={onlineDrivers}
          activeOrders={activeOrders}
          completedToday={25}
          totalRevenue={totalCash}
          averageDeliveryTime={28}
        />

        <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-12'}`}>
          {/* الخريطة التفاعلية */}
          <div className={`${isMobile ? 'order-1' : 'col-span-8'}`}>
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <h2 className="font-bold text-gray-800 mb-4 flex items-center">
                <span className="text-blue-500 ml-2">🗺️</span>
                المراقبة اللحظية
              </h2>
              <div className="map-container">
                <InteractiveMap 
                  locations={mapLocations}
                  onLocationClick={handleLocationClick}
                />
              </div>
            </div>
          </div>

          {/* الشريط الجانبي */}
          <div className={`${isMobile ? 'order-2' : 'col-span-4'} space-y-4`}>
            {/* قائمة المناديب */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div className="p-4 border-b border-gray-200">
                <h3 className="font-bold text-gray-800 flex items-center">
                  <span className="text-purple-500 ml-2">👥</span>
                  إدارة المناديب
                </h3>
              </div>
              <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
                {drivers.map((driver) => (
                  <DriverStatusCard
                    key={driver.id}
                    driver={driver}
                    onManualAssign={handleManualAssign}
                    onSettle={handleSettle}
                  />
                ))}
              </div>
            </div>

            {/* التنبيهات الطارئة */}
            <EmergencyAlerts
              alerts={alerts}
              onDismissAlert={handleDismissAlert}
              onViewDetails={handleViewAlertDetails}
            />
          </div>

          {/* نظام التحصيل المالي */}
          <div className={`${isMobile ? 'order-3' : 'col-span-12'}`}>
            <CashSettlement
              settlements={settlements}
              onCreateSettlement={handleCreateSettlement}
              onUploadReceipt={handleUploadReceipt}
              onUpdateStatus={handleUpdateSettlementStatus}
            />
          </div>
        </div>
      </main>
    </div>
  );
}