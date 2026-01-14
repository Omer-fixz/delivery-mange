# دليل تطبيق نظام وكلاء التوصيل - وصلني

## 1. الإعداد الأولي

### Firebase Setup
1. أنشئ مشروع Firebase جديد
2. فعّل Authentication (Phone Number + OTP)
3. أنشئ Firestore Database
4. أنشئ Storage Bucket
5. انسخ بيانات الاتصال إلى `.env.local`

### Cloudinary Setup
1. أنشئ حساب Cloudinary
2. احصل على Cloud Name و Upload Preset
3. أضفها إلى `.env.local`

## 2. بنية Firestore Collections

### agents
```
{
  id: string,
  phone: string,
  name: string,
  profileImage: string,
  idImage: string,
  vehicleType: 'bike' | 'car',
  area: string,
  status: 'pending' | 'active' | 'suspended',
  balance: number,
  totalDeliveries: number,
  rating: number,
  createdAt: timestamp,
  approvedAt: timestamp
}
```

### orders
```
{
  id: string,
  restaurantId: string,
  agentId: string,
  pickupLocation: string,
  deliveryLocation: string,
  amount: number,
  commission: number,
  status: 'pending' | 'accepted' | 'picked' | 'delivered' | 'cancelled',
  createdAt: timestamp,
  acceptedAt: timestamp,
  deliveredAt: timestamp,
  proofImage: string,
  gpsLocation: { lat, lng }
}
```

### settlements
```
{
  id: string,
  agentId: string,
  orderId: string,
  restaurantId: string,
  amount: number,
  commission: number,
  netAmount: number,
  status: 'pending' | 'completed',
  createdAt: timestamp,
  deliveredAt: timestamp
}
```

### transactions
```
{
  id: string,
  agentId: string,
  orderId: string,
  type: 'debit' | 'credit',
  amount: number,
  description: string,
  createdAt: timestamp
}
```

## 3. نظام العُهدة (Settlement System)

### آلية العمل:
1. عند قبول المندوب للطلب:
   - يتم خصم المبلغ الكامل من رصيده
   - يتم إنشاء سجل عُهدة بحالة "pending"
   - يتم تسجيل معاملة خصم

2. عند تسليم الطلب:
   - يتم تحديث حالة العُهدة إلى "completed"
   - يتم إضافة العمولة إلى رصيد المندوب
   - يتم تسجيل معاملة إضافة

### الحدود الأمنية:
- لا يمكن للمندوب استقبال طلبات إذا كان رصيده أقل من -1000 ج.س
- لا يمكن للمندوب استقبال طلبات إذا كان لديه عُهدات معلقة
- لا يمكن للمندوب استقبال طلبات إذا كان حسابه غير مفعل

## 4. تطبيق المندوب (Flutter/React Native)

### الشاشات الرئيسية:

#### LoginScreen
- تسجيل الدخول برقم الهاتف
- التحقق عبر OTP
- إعادة التوجيه إلى التسجيل أو لوحة التحكم

#### RegistrationScreen
- إدخال البيانات الشخصية
- رفع صورة شخصية
- رفع صورة الهوية
- اختيار نوع المركبة
- اختيار المنطقة
- الموافقة على الشروط

#### DashboardScreen
- عرض حالة المندوب (متاح/غير متاح)
- عرض الإحصائيات (الطلبات، الرصيد، التقييم)
- عرض الطلب الحالي
- عرض الطلبات المعلقة
- عرض آخر المعاملات

#### OrderDetailsScreen
- عرض تفاصيل الطلب
- زر قبول/رفض (20 ثانية)
- معلومات المطعم والعميل
- أزرار الاتصال
- تحديث حالة الطلب

#### DeliveryProofScreen
- رفع صورة الفاتورة (اختياري)
- تسجيل موقع GPS
- تأكيد التسليم

## 5. لوحة التحكم (Next.js)

### الصفحات الرئيسية:

#### Agents Management
- عرض قائمة المندوبين
- موافقة على المندوبين الجدد
- إيقاف/تفعيل المندوبين
- عرض الأرصدة والعُهدات

#### Orders Management
- عرض جميع الطلبات
- تعيين الطلبات يدويًا
- تتبع حالة الطلبات
- عرض إثبات التسليم

#### Financial Reports
- أرباح المنصة
- عمولات المندوبين
- مستحقات المطاعم
- تقارير يومية/أسبوعية/شهرية

## 6. الميزات الأمنية

### منع التلاعب:
1. التحقق من الأرصدة قبل استقبال طلبات
2. منع تغيير حالة الطلب بدون ترتيب منطقي
3. تسجيل جميع العمليات المالية
4. Firestore Rules للتحكم في الوصول

### التشفير:
- استخدام Firebase Authentication
- HTTPS لجميع الاتصالات
- Firestore Rules للتحكم في البيانات

## 7. التحسينات للإنترنت الضعيف

### في تطبيق المندوب:
1. Offline-first architecture
2. Local caching للبيانات
3. Sync عند توفر الاتصال
4. صور مضغوطة
5. بدون animations ثقيلة

### في لوحة الإدارة:
1. Pagination للقوائم الطويلة
2. Lazy loading للصور
3. Minimal CSS/JS
4. Server-side rendering

## 8. خطوات التطوير

### المرحلة 1: الإعداد
- [ ] إعداد Firebase
- [ ] إعداد Cloudinary
- [ ] إنشاء Firestore Collections
- [ ] نشر Firestore Rules

### المرحلة 2: تطبيق المندوب
- [ ] شاشة تسجيل الدخول
- [ ] شاشة التسجيل
- [ ] لوحة التحكم
- [ ] شاشة تفاصيل الطلب
- [ ] شاشة إثبات التسليم

### المرحلة 3: لوحة الإدارة
- [ ] إدارة المندوبين
- [ ] إدارة الطلبات
- [ ] التقارير المالية

### المرحلة 4: Cloud Functions
- [ ] نظام العُهدة
- [ ] التحقق من الأهلية
- [ ] التحقق من حالة الطلب

### المرحلة 5: الاختبار والنشر
- [ ] اختبار الوظائف الأساسية
- [ ] اختبار الأمان
- [ ] اختبار الأداء
- [ ] النشر على الإنتاج

## 9. الأوامر المهمة

### تطبيق المندوب:
```bash
cd flutter_agent_app/flutter_agent_app
npm install
npm start
```

### لوحة الإدارة:
```bash
cd admin_dashboard/admin_dashboard
npm install
npm run dev
```

### Cloud Functions:
```bash
cd firebase/functions
npm install
firebase deploy --only functions
```

## 10. ملاحظات مهمة

1. **الأمان**: تأكد من تفعيل Firestore Rules قبل النشر
2. **الأداء**: استخدم Indexes لتحسين الاستعلامات
3. **التكاليف**: راقب استخدام Firebase لتجنب التكاليف الزائدة
4. **الدعم**: أضف نظام دعم العملاء للمندوبين والمطاعم
5. **التحديثات**: خطط لتحديثات منتظمة للتطبيق

## 11. الدعم والمساعدة

للمزيد من المعلومات:
- Firebase Documentation: https://firebase.google.com/docs
- React Native Documentation: https://reactnative.dev
- Next.js Documentation: https://nextjs.org/docs
