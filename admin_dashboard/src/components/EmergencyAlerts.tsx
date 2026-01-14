'use client'

import { useState, useEffect } from 'react';

interface Alert {
  id: string;
  type: 'delay' | 'offline' | 'emergency' | 'cash_issue';
  driverName: string;
  orderId: string;
  message: string;
  timestamp: Date;
  severity: 'low' | 'medium' | 'high';
}

interface EmergencyAlertsProps {
  alerts: Alert[];
  onDismissAlert: (alertId: string) => void;
  onViewDetails: (alert: Alert) => void;
}

export default function EmergencyAlerts({ alerts, onDismissAlert, onViewDetails }: EmergencyAlertsProps) {
  const [visibleAlerts, setVisibleAlerts] = useState<Alert[]>([]);

  useEffect(() => {
    setVisibleAlerts(alerts.slice(0, 5)); // عرض أحدث 5 تنبيهات فقط
  }, [alerts]);

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'delay': return '⏰';
      case 'offline': return '📵';
      case 'emergency': return '🚨';
      case 'cash_issue': return '💰';
      default: return '⚠️';
    }
  };

  const getAlertColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'bg-red-100 border-red-300 text-red-800';
      case 'medium': return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      case 'low': return 'bg-blue-100 border-blue-300 text-blue-800';
      default: return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  const getTimeAgo = (timestamp: Date) => {
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - timestamp.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'الآن';
    if (diffInMinutes < 60) return `منذ ${diffInMinutes} دقيقة`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `منذ ${diffInHours} ساعة`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    return `منذ ${diffInDays} يوم`;
  };

  if (visibleAlerts.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-4 border border-gray-200">
        <div className="flex items-center justify-center text-gray-500 py-8">
          <div className="text-center">
            <div className="text-4xl mb-2">✅</div>
            <p className="text-sm">لا توجد تنبيهات طارئة</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* رأس القسم */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h3 className="font-bold text-gray-800 flex items-center">
          <span className="text-red-500 ml-2">🚨</span>
          التنبيهات الطارئة
        </h3>
        <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full">
          {alerts.length}
        </span>
      </div>

      {/* قائمة التنبيهات */}
      <div className="max-h-96 overflow-y-auto">
        {visibleAlerts.map((alert) => (
          <div
            key={alert.id}
            className={`p-4 border-b border-gray-100 last:border-b-0 ${getAlertColor(alert.severity)} transition-all duration-200 hover:shadow-sm`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start flex-1">
                <div className="text-xl ml-3 mt-1">
                  {getAlertIcon(alert.type)}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-semibold text-sm">
                      {alert.driverName}
                    </h4>
                    <span className="text-xs opacity-75">
                      {getTimeAgo(alert.timestamp)}
                    </span>
                  </div>
                  
                  <p className="text-sm mb-2 leading-relaxed">
                    {alert.message}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-xs opacity-75">
                      طلب رقم: {alert.orderId}
                    </span>
                    
                    <div className="flex space-x-2 space-x-reverse">
                      <button
                        onClick={() => onViewDetails(alert)}
                        className="text-xs bg-white bg-opacity-50 hover:bg-opacity-75 px-2 py-1 rounded transition-colors"
                      >
                        التفاصيل
                      </button>
                      <button
                        onClick={() => onDismissAlert(alert.id)}
                        className="text-xs bg-white bg-opacity-50 hover:bg-opacity-75 px-2 py-1 rounded transition-colors"
                      >
                        إخفاء
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* رابط عرض جميع التنبيهات */}
      {alerts.length > 5 && (
        <div className="p-3 border-t border-gray-200 text-center">
          <button className="text-sm text-primary hover:text-purple-700 transition-colors">
            عرض جميع التنبيهات ({alerts.length})
          </button>
        </div>
      )}
    </div>
  );
}