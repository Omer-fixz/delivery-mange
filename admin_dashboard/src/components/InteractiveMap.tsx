'use client'

import { useEffect, useRef, useState } from 'react';

interface MapLocation {
  id: string;
  lat: number;
  lng: number;
  type: 'driver' | 'restaurant' | 'customer';
  status?: 'available' | 'busy' | 'offline' | 'pending_pickup';
  name?: string;
  info?: string;
}

interface InteractiveMapProps {
  locations: MapLocation[];
  onLocationClick?: (location: MapLocation) => void;
}

export default function InteractiveMap({ locations, onLocationClick }: InteractiveMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const [selectedLocation, setSelectedLocation] = useState<MapLocation | null>(null);

  // محاكاة خريطة تفاعلية (في التطبيق الحقيقي ستستخدم Google Maps أو Mapbox)
  const handleLocationClick = (location: MapLocation) => {
    setSelectedLocation(location);
    onLocationClick?.(location);
  };

  const getLocationIcon = (location: MapLocation) => {
    if (location.type === 'driver') {
      switch (location.status) {
        case 'available': return '🚗'; // أيقونة بنفسجية
        case 'busy': return '🚙'; // أيقونة زرقاء
        case 'offline': return '⚫'; // أيقونة رمادية
        default: return '🚗';
      }
    } else if (location.type === 'restaurant') {
      return location.status === 'pending_pickup' ? '🏪' : '🏬';
    } else if (location.type === 'customer') {
      return '📍';
    }
    return '📍';
  };

  const getLocationColor = (location: MapLocation) => {
    if (location.type === 'driver') {
      switch (location.status) {
        case 'available': return 'text-purple-600';
        case 'busy': return 'text-blue-600';
        case 'offline': return 'text-gray-400';
        default: return 'text-purple-600';
      }
    } else if (location.type === 'restaurant') {
      return location.status === 'pending_pickup' ? 'text-red-500' : 'text-green-500';
    }
    return 'text-blue-500';
  };

  return (
    <div className="relative w-full h-full bg-gray-100 rounded-lg overflow-hidden">
      {/* خلفية الخريطة */}
      <div 
        ref={mapRef}
        className="w-full h-full bg-gradient-to-br from-blue-50 to-purple-50 relative"
        style={{
          backgroundImage: `
            radial-gradient(circle at 25% 25%, rgba(124, 58, 237, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 75% 75%, rgba(168, 85, 247, 0.1) 0%, transparent 50%)
          `
        }}
      >
        {/* شبكة الخريطة */}
        <div className="absolute inset-0 opacity-20">
          <svg width="100%" height="100%">
            <defs>
              <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
                <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#e5e7eb" strokeWidth="1"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>

        {/* المواقع على الخريطة */}
        {locations.map((location) => (
          <div
            key={location.id}
            className={`absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-200 hover:scale-110 ${
              location.type === 'restaurant' && location.status === 'pending_pickup' 
                ? 'blink-animation' 
                : ''
            }`}
            style={{
              left: `${(location.lng + 180) * (100 / 360)}%`,
              top: `${(90 - location.lat) * (100 / 180)}%`,
            }}
            onClick={() => handleLocationClick(location)}
          >
            <div className={`text-2xl ${getLocationColor(location)} drop-shadow-lg`}>
              {getLocationIcon(location)}
            </div>
            
            {/* تسمية الموقع */}
            {location.name && (
              <div className="absolute top-8 left-1/2 transform -translate-x-1/2 bg-white px-2 py-1 rounded shadow-lg text-xs font-medium whitespace-nowrap">
                {location.name}
              </div>
            )}
          </div>
        ))}

        {/* معلومات الموقع المحدد */}
        {selectedLocation && (
          <div className="absolute bottom-4 left-4 bg-white p-4 rounded-lg shadow-lg max-w-xs">
            <h3 className="font-bold text-gray-800 mb-2">
              {selectedLocation.name || `موقع ${selectedLocation.type}`}
            </h3>
            <p className="text-sm text-gray-600 mb-2">
              النوع: {selectedLocation.type === 'driver' ? 'مندوب' : 
                     selectedLocation.type === 'restaurant' ? 'مطعم' : 'عميل'}
            </p>
            {selectedLocation.status && (
              <p className="text-sm text-gray-600 mb-2">
                الحالة: {selectedLocation.status === 'available' ? 'متاح' :
                        selectedLocation.status === 'busy' ? 'مشغول' :
                        selectedLocation.status === 'offline' ? 'غير متصل' :
                        selectedLocation.status === 'pending_pickup' ? 'في انتظار الاستلام' : 
                        selectedLocation.status}
              </p>
            )}
            {selectedLocation.info && (
              <p className="text-sm text-gray-600">{selectedLocation.info}</p>
            )}
            <button
              onClick={() => setSelectedLocation(null)}
              className="mt-2 px-3 py-1 bg-primary text-white text-xs rounded hover:bg-purple-700 transition-colors"
            >
              إغلاق
            </button>
          </div>
        )}

        {/* مفتاح الخريطة */}
        <div className="absolute top-4 right-4 bg-white p-3 rounded-lg shadow-lg">
          <h4 className="font-bold text-sm mb-2">مفتاح الخريطة</h4>
          <div className="space-y-1 text-xs">
            <div className="flex items-center">
              <span className="text-purple-600 ml-2">🚗</span>
              <span>مندوب متاح</span>
            </div>
            <div className="flex items-center">
              <span className="text-gray-400 ml-2">⚫</span>
              <span>مندوب غير متصل</span>
            </div>
            <div className="flex items-center">
              <span className="text-red-500 ml-2">🏪</span>
              <span>طلب جاهز (يومض)</span>
            </div>
            <div className="flex items-center">
              <span className="text-blue-500 ml-2">📍</span>
              <span>موقع العميل</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}