# البدء السريع - نظام وصلني 🚀

## 1️⃣ الإعداد الأولي (5 دقائق)

### أ) إعداد Firebase
```bash
# 1. اذهب إلى https://console.firebase.google.com
# 2. أنشئ مشروع جديد
# 3. فعّل Authentication (Phone Number)
# 4. أنشئ Firestore Database
# 5. انسخ بيانات الاتصال
```

### ب) إعداد Cloudinary
```bash
# 1. اذهب إلى https://cloudinary.com
# 2. أنشئ حساب جديد
# 3. احصل على Cloud Name و Upload Preset
```

### ج) إعداد المتغيرات البيئية

**لوحة الإدارة:**
```bash
cd admin_dashboard/admin_dashboard
cp .env.local.example .env.local
# ثم عدّل القيم
```

**تطبيق المندوب:**
```bash
cd flutter_agent_app/flutter_agent_app
cp .env.example .env
# ثم عدّل القيم
```

---

## 2️⃣ تثبيت المكتبات (10 دقائق)

### لوحة الإدارة:
```bash
cd admin_dashboard/admin_dashboard
npm install
```

### تطبيق المندوب:
```bash
cd flutter_agent_app/flutter_agent_app
npm install
```

---

## 3️⃣ تشغيل التطبيقات (5 دقائق)

### لوحة الإدارة:
```bash
cd admin_dashboard/admin_dashboard
npm run dev
# سيفتح على http://localhost:3000
```

### تطبيق المندوب:
```bash
cd flutter_agent_app/flutter_agent_app
npm start
# اختر Android أو iOS
```

---

## 4️⃣ إنشاء Firestore Collections

### استخدم Firebase Console أو اتبع هذا الكود:

```javascript
// في Firebase Console > Firestore > Create Collection

// 1. agents
{
  id: "agent_1",
  phone: "+249912345678",
  name: "أحمد محمد",
  status: "pending",
  balance: 0,
  totalDeliveries: 0,
  rating: 0,
  createdAt: new Date()
}

// 2. orders
{
  id: "order_1",
  restaurantId: "rest_1",
  status: "pending",
  amount: 50000,
  commission: 5000,
  createdAt: new Date()
}

// 3. settlements
{
  id: "settlement_1",
  agentId: "agent_1",
  orderId: "order_1",
  status: "pending",
  amount: 50000,
  createdAt: new Date()
}

// 4. transactions
{
  id: "transaction_1",
  agentId: "agent_1",
  type: "debit",
  amount: 50000,
  createdAt: new Date()
}

// 5. restaurants
{
  id: "rest_1",
  name: "مطعم الفرح",
  phone: "+249912345678",
  area: "الخرطوم",
  createdAt: new Date()
}
```

---

## 5️⃣ اختبار سريع

### اختبر تسجيل الدخول:
1. افتح تطبيق المندوب
2. أدخل رقم هاتفك
3. أدخل رمز OTP (يمكنك استخدام أي رقم في الـ Development)

### اختبر لوحة الإدارة:
1. افتح http://localhost:3000
2. سجل الدخول بحساب Firebase
3. شاهد قائمة المندوبين والطلبات

---

## 6️⃣ الخطوات التالية

### للتطوير:
- [ ] اقرأ `IMPLEMENTATION_GUIDE.md` للتفاصيل الكاملة
- [ ] اقرأ `API_DOCUMENTATION.md` لتوثيق API
- [ ] اقرأ `DEVELOPMENT_CHECKLIST.md` لقائمة المهام

### للنشر:
- [ ] اختبر التطبيق بشكل شامل
- [ ] نشر Cloud Functions
- [ ] نشر Firestore Rules
- [ ] نشر التطبيقات على المتاجر

---

## 🔧 الأوامر المهمة

### تطبيق المندوب:
```bash
# تشغيل التطبيق
npm start

# بناء APK
npm run android

# بناء IPA
npm run ios
```

### لوحة الإدارة:
```bash
# تشغيل في Development
npm run dev

# بناء Production
npm run build

# تشغيل Production
npm start
```

### Cloud Functions:
```bash
# تشغيل محلياً
firebase emulators:start

# نشر
firebase deploy --only functions
```

---

## 📱 اختبار على جهازك

### Android:
```bash
# تثبيت APK
adb install app-release.apk

# تشغيل التطبيق
adb shell am start -n com.wasalni/.MainActivity
```

### iOS:
```bash
# استخدم Xcode أو:
open ios/wasalni.xcworkspace
```

---

## 🐛 استكشاف الأخطاء

### المشكلة: Firebase لا يعمل
```bash
# تحقق من:
1. بيانات الاتصال في .env.local
2. تفعيل Authentication في Firebase Console
3. إنشاء Firestore Database
```

### المشكلة: الصور لا تُرفع
```bash
# تحقق من:
1. بيانات Cloudinary في .env.local
2. تفعيل Upload Preset
3. الإذن للوصول إلى الكاميرا والمعرض
```

### المشكلة: الموقع لا يعمل
```bash
# تحقق من:
1. تفعيل GPS على الجهاز
2. إعطاء الإذن للتطبيق
3. استخدام جهاز حقيقي (ليس محاكي)
```

---

## 📚 الموارد المفيدة

- [Firebase Docs](https://firebase.google.com/docs)
- [React Native Docs](https://reactnative.dev)
- [Next.js Docs](https://nextjs.org/docs)
- [Cloudinary Docs](https://cloudinary.com/documentation)

---

## 💡 نصائح مهمة

1. **استخدم Firebase Emulator** للاختبار المحلي
2. **فعّل Firestore Rules** قبل النشر
3. **اختبر على إنترنت ضعيفة** قبل الإطلاق
4. **استخدم Version Control** (Git)
5. **وثق التغييرات** في كل commit

---

## 🎉 تم!

أنت الآن جاهز للبدء! 🚀

للمساعدة:
- 📧 البريد: support@wasalni.com
- 💬 WhatsApp: +249 XXX XXX XXX
- 🐛 Issues: GitHub Issues

---

**Happy Coding! 💻**
