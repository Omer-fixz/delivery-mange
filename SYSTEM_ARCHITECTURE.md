# نظام وكلاء التوصيل - وصلني

## البنية العامة

### 1. تطبيق المندوب (Flutter)
- `flutter_agent_app/` - تطبيق المندوب

### 2. لوحة الإدارة (Next.js)
- `admin_dashboard/admin_dashboard/` - لوحة تحكم الإدارة

### 3. Firebase Backend
- Authentication (Phone + OTP)
- Firestore Collections:
  - `agents` - بيانات المندوبين
  - `orders` - الطلبات
  - `restaurants` - المطاعم
  - `settlements` - التسويات المالية
  - `transactions` - سجل العُهدة

### 4. Cloudinary
- رفع الصور والهويات

## المميزات الأمنية
- نظام عُهدة تلقائي
- منع التلاعب بالحالات
- تحقق من الأرصدة قبل استقبال طلبات
- تسجيل كل العمليات المالية

## التحسينات للإنترنت الضعيف
- Offline-first architecture
- Sync عند توفر الاتصال
- صور مضغوطة
- Minimal animations
