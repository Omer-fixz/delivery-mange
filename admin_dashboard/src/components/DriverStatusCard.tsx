'use client'

interface Driver {
  id: string;
  name: string;
  initials: string;
  isOnline: boolean;
  batteryLevel: number;
  internetStatus: 'good' | 'weak' | 'offline';
  cashInHand: number;
  currentOrder?: string;
  location?: {
    lat: number;
    lng: number;
  };
}

interface DriverStatusCardProps {
  driver: Driver;
  onManualAssign: (driverId: string) => void;
  onSettle: (driverId: string) => void;
}

export default function DriverStatusCard({ driver, onManualAssign, onSettle }: DriverStatusCardProps) {
  const getBatteryColor = (level: number) => {
    if (level > 50) return 'text-green-500';
    if (level > 20) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getInternetIcon = (status: string) => {
    switch (status) {
      case 'good': return '📶';
      case 'weak': return '📶';
      case 'offline': return '❌';
      default: return '❓';
    }
  };

  const getInternetColor = (status: string) => {
    switch (status) {
      case 'good': return 'text-green-500';
      case 'weak': return 'text-yellow-500';
      case 'offline': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className="flex items-center p-4 bg-white border-b border-purple-100 hover:bg-purple-50 transition-colors rounded-lg mb-2 shadow-sm">
      {/* صورة المندوب مع مؤشر الحالة */}
      <div className="relative ml-4">
        <div className="w-12 h-12 bg-purple-200 rounded-full flex items-center justify-center text-primary font-bold text-lg">
          {driver.initials}
        </div>
        <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
          driver.isOnline ? 'bg-green-500' : 'bg-gray-400'
        }`}></div>
      </div>

      {/* معلومات المندوب */}
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <h4 className="font-bold text-gray-800">{driver.name}</h4>
          <div className="flex items-center space-x-2 space-x-reverse">
            {/* مؤشر البطارية */}
            <div className="flex items-center">
              <span className={`text-xs ${getBatteryColor(driver.batteryLevel)}`}>
                🔋 {driver.batteryLevel}%
              </span>
            </div>
            {/* مؤشر الإنترنت */}
            <div className="flex items-center">
              <span className={`text-xs ${getInternetColor(driver.internetStatus)}`}>
                {getInternetIcon(driver.internetStatus)}
              </span>
            </div>
          </div>
        </div>
        
        <p className="text-xs text-gray-500 mb-2">
          {driver.currentOrder ? 'في مشوار توصيل' : 'ينتظر طلب...'}
        </p>

        {/* المبلغ المحصل */}
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-primary">
            {driver.cashInHand.toLocaleString()} ج.س
          </span>
          
          {/* أزرار العمليات */}
          <div className="flex space-x-2 space-x-reverse">
            <button
              onClick={() => onManualAssign(driver.id)}
              className="px-3 py-1 bg-primary text-white text-xs rounded-full hover:bg-purple-700 transition-colors"
              disabled={!driver.isOnline}
            >
              تعيين يدوي
            </button>
            
            {driver.cashInHand > 0 && (
              <button
                onClick={() => onSettle(driver.id)}
                className="px-3 py-1 bg-green-500 text-white text-xs rounded-full hover:bg-green-600 transition-colors"
              >
                تصفية
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}