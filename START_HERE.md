# 🚀 ابدأ من هنا - نظام وصلني

## 👋 مرحباً بك!

تم بناء نظام متكامل لإدارة المندوبين والطلبات والتوصيل داخل السودان.

---

## 📚 الملفات المهمة (اقرأها بهذا الترتيب)

### 1️⃣ **QUICK_START.md** ⭐ ابدأ هنا
- البدء السريع في 15 دقيقة
- إعداد Firebase و Cloudinary
- تشغيل التطبيقات

### 2️⃣ **README.md**
- دليل شامل للمشروع
- شرح الميزات
- الموارد والمراجع

### 3️⃣ **IMPLEMENTATION_GUIDE.md**
- دليل التطبيق التفصيلي
- بنية Firestore Collections
- نظام العُهدة
- الأمان والحماية

### 4️⃣ **API_DOCUMENTATION.md**
- توثيق جميع API Routes
- أمثلة الطلبات والاستجابات
- معالجة الأخطاء

### 5️⃣ **DEVELOPMENT_CHECKLIST.md**
- قائمة المهام الكاملة
- مراحل التطوير
- الاختبار والنشر

---

## 🏗️ البنية الأساسية

```
📦 نظام وصلني
├── 📱 تطبيق المندوب (React Native)
│   └── flutter_agent_app/src/
│       ├── screens/          # الشاشات
│       ├── store/            # إدارة الحالة
│       ├── utils/            # دوال مساعدة
│       └── config/           # الإعدادات
│
├── 🖥️ لوحة الإدارة (Next.js)
│   └── admin_dashboard/admin_dashboard/src/
│       ├── app/              # الصفحات و API
│       ├── components/       # المكونات
│       ├── lib/              # المكتبات
│       └── store/            # إدارة الحالة
│
├── ☁️ Cloud Functions
│   └── firebase/functions/src/
│       ├── settlement.ts     # نظام العُهدة
│       └── index.ts          # نقطة الدخول
│
└── 📄 التوثيق
    ├── README.md
    ├── QUICK_START.md
    ├── IMPLEMENTATION_GUIDE.md
    ├── API_DOCUMENTATION.md
    └── ... (ملفات أخرى)
```

---

## ⚡ البدء السريع (5 دقائق)

### الخطوة 1: اقرأ QUICK_START.md
```bash
# افتح الملف وتابع الخطوات
```

### الخطوة 2: أعد المتغيرات البيئية
```bash
# لوحة الإدارة
cd admin_dashboard/admin_dashboard
# عدّل .env.local

# تطبيق المندوب
cd flutter_agent_app/flutter_agent_app
# عدّل .env
```

### الخطوة 3: ثبت المكتبات
```bash
# لوحة الإدارة
npm install

# تطبيق المندوب
npm install
```

### الخطوة 4: شغّل التطبيقات
```bash
# لوحة الإدارة
npm run dev

# تطبيق المندوب
npm start
```

---

## 🎯 الميزات الرئيسية

### ✅ للمندوبين:
- تسجيل دخول آمن (Phone + OTP)
- لوحة تحكم شاملة
- استقبال الطلبات مع عداد 20 ثانية
- إثبات التسليم بالصور والموقع
- نظام عُهدة تلقائي
- تقارير مالية

### ✅ للإدارة:
- إدارة المندوبين
- إدارة الطلبات
- توزيع الطلبات
- تقارير مالية
- تتبع الطلبات الحية

### ✅ الأمان:
- نظام عُهدة يمنع التلاعب
- منع تغيير الحالة بدون ترتيب
- تسجيل جميع العمليات
- Firestore Security Rules

---

## 📁 الملفات الرئيسية

### لوحة الإدارة:
```
admin_dashboard/admin_dashboard/src/
├── app/page.tsx                    # الصفحة الرئيسية
├── components/AgentsList.tsx       # قائمة المندوبين
├── components/OrdersList.tsx       # قائمة الطلبات
├── lib/firebase.ts                 # إعدادات Firebase
├── lib/api.ts                      # دوال API
└── store/adminStore.ts             # إدارة الحالة
```

### تطبيق المندوب:
```
flutter_agent_app/src/
├── screens/LoginScreen.tsx         # تسجيل الدخول
├── screens/DashboardScreen.tsx     # لوحة التحكم
├── screens/OrderDetailsScreen.tsx  # تفاصيل الطلب
├── screens/DeliveryProofScreen.tsx # إثبات التسليم
├── store/agentStore.ts             # إدارة الحالة
├── utils/cloudinary.ts             # رفع الصور
└── utils/geolocation.ts            # الموقع الجغرافي
```

### Cloud Functions:
```
firebase/functions/src/
├── settlement.ts                   # نظام العُهدة
└── index.ts                        # نقطة الدخول
```

---

## 🔧 الأوامر المهمة

### تطبيق المندوب:
```bash
npm start          # تشغيل التطبيق
npm run android    # بناء APK
npm run ios        # بناء IPA
```

### لوحة الإدارة:
```bash
npm run dev        # تشغيل في Development
npm run build      # بناء Production
npm start          # تشغيل Production
```

### Cloud Functions:
```bash
firebase emulators:start    # تشغيل محلياً
firebase deploy --only functions  # نشر
```

---

## 🐛 استكشاف الأخطاء

### المشكلة: Firebase لا يعمل
```
✓ تحقق من بيانات الاتصال في .env.local
✓ تأكد من تفعيل Authentication
✓ تأكد من إنشاء Firestore Database
```

### المشكلة: الصور لا تُرفع
```
✓ تحقق من بيانات Cloudinary
✓ تأكد من تفعيل Upload Preset
✓ تأكد من الإذن للوصول إلى الكاميرا
```

### المشكلة: الموقع لا يعمل
```
✓ تأكد من تفعيل GPS على الجهاز
✓ أعط الإذن للتطبيق
✓ استخدم جهاز حقيقي (ليس محاكي)
```

---

## 📞 الدعم

### للمطورين:
- 📧 البريد: dev-support@wasalni.com
- 📚 الوثائق: في المشروع
- 🐛 Issues: GitHub

### للمستخدمين:
- 📧 البريل: support@wasalni.com
- 💬 WhatsApp: +249 XXX XXX XXX

---

## 📚 الملفات الإضافية

| الملف | الوصف |
|------|-------|
| `README.md` | دليل شامل |
| `QUICK_START.md` | البدء السريع |
| `IMPLEMENTATION_GUIDE.md` | دليل التطبيق |
| `API_DOCUMENTATION.md` | توثيق API |
| `DEVELOPMENT_CHECKLIST.md` | قائمة المهام |
| `SYSTEM_ARCHITECTURE.md` | البنية المعمارية |
| `PROJECT_SUMMARY.md` | ملخص المشروع |
| `COMPLETION_REPORT.md` | تقرير الإنجاز |
| `FILES_STRUCTURE.md` | بنية الملفات |
| `FINAL_SUMMARY.txt` | ملخص نهائي |

---

## ✅ قائمة التحقق

- [ ] قرأت QUICK_START.md
- [ ] أعددت Firebase و Cloudinary
- [ ] ثبتت المكتبات
- [ ] شغّلت التطبيقات
- [ ] اختبرت الميزات الأساسية
- [ ] قرأت IMPLEMENTATION_GUIDE.md
- [ ] فهمت نظام العُهدة
- [ ] فهمت Firestore Rules

---

## 🎉 تم!

أنت الآن جاهز للبدء! 🚀

**الخطوة التالية:** اقرأ `QUICK_START.md`

---

**تم التطوير بـ ❤️ للسودان**

**آخر تحديث:** يناير 2024
