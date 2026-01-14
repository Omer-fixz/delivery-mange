# 🚚 Wasalni Delivery System - نظام وصلني للتوصيل

نظام توصيل متكامل مصمم خصيصاً للسوق السوداني، يشمل تطبيق المناديب ولوحة تحكم الإدارة.

## 🌟 المميزات الرئيسية

### 📱 تطبيق المناديب (Flutter)
- تتبع الطلبات في الوقت الفعلي
- نظام ملاحة متكامل
- إدارة المدفوعات النقدية
- دعم كامل للغة العربية
- واجهة سهلة الاستخدام

### 💼 لوحة تحكم الإدارة (React + Next.js)
- **المراقبة اللحظية**: خريطة تفاعلية لمواقع المناديب والطلبات
- **إدارة المناديب**: متابعة البطارية والإنترنت والحالة
- **نظام التحصيل المالي**: إدارة المدفوعات النقدية والتحويلات
- **إشعارات الطوارئ**: تنبيهات فورية للتأخير والمشاكل
- **واجهة متجاوبة**: تعمل على الجوال والحاسوب

### 🔥 Firebase Backend
- قاعدة بيانات Firestore
- مصادقة آمنة
- Cloud Functions
- قواعد أمان محكمة

## 🎨 التصميم

- **الألوان**: بنفسجي احترافي (#7c3aed) مع خلفية بيضاء
- **اللغة**: دعم كامل للعربية مع RTL
- **الخطوط**: Cairo للعربية

## 📁 هيكل المشروع

```
wasalni_delivery_system/
├── admin_dashboard/          # لوحة تحكم الإدارة (Next.js)
│   ├── src/
│   │   ├── app/             # صفحات Next.js
│   │   └── components/      # مكونات React
│   ├── package.json
│   └── README.md
│
├── flutter_agent_app/        # تطبيق المناديب (Flutter)
│   ├── lib/
│   ├── android/
│   ├── ios/
│   └── pubspec.yaml
│
├── firebase/                 # إعدادات Firebase
│   ├── firebase.json
│   ├── firestore.rules
│   ├── firestore.indexes.json
│   ├── functions/
│   └── deploy-rules.bat     # سكريبت رفع القواعد
│
└── delivery-system/          # نظام التوصيل الأساسي
```

## 🚀 التشغيل السريع

### لوحة تحكم الإدارة

```bash
cd admin_dashboard
npm install
npm run dev
```

افتح المتصفح على: `http://localhost:3000`

### تطبيق المناديب

```bash
cd flutter_agent_app
flutter pub get
flutter run
```

### رفع قواعد Firebase

```bash
cd firebase
deploy-rules.bat
```

## 📖 الأدلة المتاحة

### لوحة التحكم
- [دليل التشغيل السريع](admin_dashboard/QUICK_START.md)
- [دليل المطورين](admin_dashboard/README.md)

### Firebase
- [دليل رفع القواعد](firebase/START_HERE.md)
- [حل المشاكل](firebase/DEPLOY_GUIDE.md)
- [فيديو توضيحي](firebase/VIDEO_TUTORIAL.txt)

### المشروع العام
- [دليل Firebase](FIREBASE_DEPLOY_SOLUTION.md)
- [كيفية الرفع](HOW_TO_DEPLOY_FIREBASE.txt)

## 🔧 المتطلبات

### لوحة التحكم
- Node.js 18+
- npm أو yarn

### تطبيق المناديب
- Flutter SDK 3.0+
- Android Studio / Xcode

### Firebase
- Firebase CLI
- حساب Firebase

## 🌍 مخصص للسوق السوداني

### مميزات خاصة:
- ✅ دعم المدفوعات النقدية (الأكثر شيوعاً)
- ✅ تكامل مع "بنكك" (المحفظة الإلكترونية)
- ✅ مراقبة البطارية والإنترنت (مهم في السودان)
- ✅ واجهة عربية كاملة
- ✅ تصميم يعمل مع الإنترنت الضعيف

## 🎯 الميزات القادمة

- [ ] تكامل مع خرائط Google Maps
- [ ] نظام إشعارات Push
- [ ] تقارير وتحليلات متقدمة
- [ ] دعم متعدد المدن
- [ ] تطبيق المطاعم

## 🤝 المساهمة

نرحب بالمساهمات! يرجى:
1. عمل Fork للمشروع
2. إنشاء branch جديد
3. إضافة التحسينات
4. إرسال Pull Request

## 📄 الترخيص

MIT License

## 📞 التواصل

- **الموقع**: wasalni.sd
- **البريد**: support@wasalni.sd
- **GitHub**: [Omer-fixz/delivry](https://github.com/Omer-fixz/delivry)

---

**وصلني** - نربط السودان بالتوصيل السريع والموثوق 🇸🇩

---

## 🎉 شكر خاص

تم تطوير هذا المشروع بمساعدة Kiro AI

**تاريخ الإنشاء**: يناير 2026
