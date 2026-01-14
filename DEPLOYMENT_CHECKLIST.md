# ✅ قائمة التحقق من النشر

## 🎯 قبل النشر

### Firebase Setup
- [ ] إنشاء Firebase Project (fixz123)
- [ ] تفعيل Firestore Database
- [ ] تفعيل Firebase Authentication (Phone Number)
- [ ] تفعيل Firebase Storage
- [ ] تفعيل Firebase Cloud Functions

### Collections
- [ ] إنشاء Collection: `agents`
- [ ] إنشاء Collection: `orders`
- [ ] إنشاء Collection: `settlements`
- [ ] إنشاء Collection: `restaurants`
- [ ] إنشاء Collection: `ledger`
- [ ] إنشاء Collection: `restaurantSettlements`
- [ ] إنشاء Collection: `admins`
- [ ] إنشاء Collection: `transactions`

### Firestore Rules
- [ ] تطبيق `firestore.rules` (الأساسية)
- [ ] تطبيق `firestore-financial.rules` (المالية)
- [ ] اختبار القواعس

### Indexes
- [ ] تطبيق `firestore.indexes.json`
- [ ] التحقق من الفهارس في Firebase Console

---

## 🚀 نشر Cloud Functions

### التحضير
- [ ] تثبيت Firebase CLI: `npm install -g firebase-tools`
- [ ] تسجيل الدخول: `firebase login`
- [ ] تحديد المشروع: `firebase use fixz123`

### البناء والاختبار
```bash
cd firebase/functions
npm install
npm run build
npm run test  # إن وجد
```

- [ ] لا توجد أخطاء في البناء
- [ ] جميع الاختبارات تمر

### النشر
```bash
firebase deploy --only functions
```

- [ ] تم نشر جميع الدوال بنجاح
- [ ] لا توجد أخطاء في النشر
- [ ] الدوال تعمل في Firebase Console

### التحقق من الدوال
- [ ] `createSettlement` - تعمل
- [ ] `validateAgentEligibility` - تعمل
- [ ] `validateOrderStatusChange` - تعمل
- [ ] `getAgentDailyReport` - تعمل
- [ ] `getAgentWeeklyReport` - تعمل
- [ ] `getRestaurantReport` - تعمل
- [ ] `getPlatformReport` - تعمل
- [ ] `createSettlementRequest` - تعمل
- [ ] `approveSettlement` - تعمل
- [ ] `rejectSettlement` - تعمل
- [ ] `settleRestaurantAccount` - تعمل

---

## 🏗️ نشر لوحة الإدارة

### التحضير
```bash
cd admin_dashboard/admin_dashboard
npm install
npm run build
```

- [ ] لا توجد أخطاء في البناء
- [ ] جميع الملفات موجودة

### الاختبار المحلي
```bash
npm run dev
```

- [ ] التطبيق يعمل على `http://localhost:3000`
- [ ] جميع الصفحات تحمل بشكل صحيح
- [ ] الروابط تعمل

### الاختبار الوظيفي
- [ ] صفحة المندوبين تحمل البيانات
- [ ] صفحة الطلبات تحمل البيانات
- [ ] صفحة المالية تحمل البيانات
- [ ] إدارة التسويات تعمل
- [ ] الفلاتر تعمل
- [ ] الموافقة والرفض يعملان

### النشر
```bash
npm run build
# نشر على Vercel أو Firebase Hosting
```

- [ ] تم النشر بنجاح
- [ ] التطبيق يعمل على الإنترنت
- [ ] جميع الميزات تعمل

---

## 📱 نشر تطبيق المندوب

### التحضير
```bash
cd flutter_agent_app/flutter_agent_app
npm install
npm run build
```

- [ ] لا توجد أخطاء في البناء

### الاختبار المحلي
```bash
npm start
```

- [ ] التطبيق يعمل على المحاكي
- [ ] جميع الشاشات تحمل بشكل صحيح

### الاختبار الوظيفي
- [ ] شاشة تسجيل الدخول تعمل
- [ ] شاشة التسجيل تعمل
- [ ] لوحة التحكم تحمل البيانات
- [ ] استقبال الطلبات يعمل
- [ ] تفاصيل الطلب تعمل
- [ ] إثبات التسليم يعمل
- [ ] الموقع يعمل

### النشر
```bash
# Android
npm run android

# iOS
npm run ios

# Web
npm run web
```

- [ ] تم بناء APK بنجاح
- [ ] تم بناء IPA بنجاح
- [ ] تم بناء Web بنجاح

---

## 🧪 الاختبار الشامل

### اختبار نظام العُهدة
- [ ] إنشاء طلب جديد
- [ ] قبول الطلب كمندوب
- [ ] التحقق من خصم المبلغ
- [ ] تسليم الطلب
- [ ] التحقق من إضافة العمولة
- [ ] التحقق من تحديث الرصيد

### اختبار التقارير
- [ ] تقرير يومي يعمل
- [ ] تقرير أسبوعي يعمل
- [ ] تقرير المطعم يعمل
- [ ] تقرير المنصة يعمل
- [ ] الأرقام صحيحة

### اختبار التسويات
- [ ] إنشاء تسوية جديدة
- [ ] الموافقة على التسوية
- [ ] رفض التسوية
- [ ] تحديث الرصيد صحيح
- [ ] السجل المالي محدّث

### اختبار الأمان
- [ ] لا يمكن تعديل الرصيد مباشرة
- [ ] لا يمكن تعديل الطلب بعد التسليم
- [ ] الصلاحيات محكمة
- [ ] السجل المالي آمن

### اختبار الأداء
- [ ] التطبيق سريع
- [ ] لا توجد تأخيرات
- [ ] الصور محسّنة
- [ ] البيانات تحمل بسرعة

---

## 📊 البيانات الأولية

### إنشاء بيانات اختبار
```javascript
// Admin
{
  uid: "admin_1",
  role: "admin",
  name: "مسؤول النظام"
}

// Agents
{
  id: "agent_1",
  name: "أحمد محمد",
  phone: "+249912345678",
  status: "active",
  balance: 0
}

// Restaurants
{
  id: "rest_1",
  name: "مطعم الفرح",
  totalDue: 0,
  totalPaid: 0
}
```

- [ ] تم إنشاء بيانات الاختبار
- [ ] البيانات صحيحة

---

## 🔐 الأمان والخصوصية

### Environment Variables
- [ ] `.env.local` محمي (في .gitignore)
- [ ] لا توجد مفاتيح في الكود
- [ ] جميع المفاتيح في متغيرات البيئة

### Firebase Security
- [ ] Firestore Rules مفعلة
- [ ] Authentication مفعلة
- [ ] Storage Rules مفعلة
- [ ] Cloud Functions آمنة

### HTTPS
- [ ] جميع الاتصالات HTTPS
- [ ] لا توجد اتصالات HTTP

### Data Protection
- [ ] البيانات الحساسة محمية
- [ ] لا توجد بيانات شخصية في السجلات
- [ ] النسخ الاحتياطية مفعلة

---

## 📈 المراقبة والصيانة

### Monitoring
- [ ] Firebase Console مراقب
- [ ] Cloud Functions مراقبة
- [ ] Errors مراقبة
- [ ] Performance مراقب

### Logging
- [ ] جميع العمليات مسجلة
- [ ] الأخطاء مسجلة
- [ ] الأداء مسجل

### Backups
- [ ] نسخ احتياطية يومية
- [ ] نسخ احتياطية أسبوعية
- [ ] نسخ احتياطية شهرية

---

## 🎉 بعد النشر

### التحقق النهائي
- [ ] جميع الميزات تعمل
- [ ] لا توجد أخطاء
- [ ] الأداء جيد
- [ ] الأمان محكم

### التوثيق
- [ ] تحديث README.md
- [ ] تحديث API_DOCUMENTATION.md
- [ ] تحديث IMPLEMENTATION_GUIDE.md
- [ ] إنشاء دليل المستخدم

### الإطلاق
- [ ] إخطار المستخدمين
- [ ] توفير الدعم
- [ ] مراقبة الأخطاء
- [ ] جمع الملاحظات

---

## 📞 جهات الاتصال

### الدعم الفني
- 📧 البريد: dev-support@wasalni.com
- 💬 Slack: #technical-support
- 📱 WhatsApp: +249 XXX XXX XXX

### الإدارة
- 📧 البريد: admin@wasalni.com
- 📱 الهاتف: +249 XXX XXX XXX

---

## 📝 ملاحظات إضافية

```
- تأكد من تفعيل جميع الخدمات قبل النشر
- اختبر جميع الميزات قبل الإطلاق
- احتفظ بنسخة احتياطية من البيانات
- راقب الأداء بعد النشر
- كن مستعداً للدعم الفني
```

---

**آخر تحديث:** يناير 2024
**الحالة:** جاهز للنشر
