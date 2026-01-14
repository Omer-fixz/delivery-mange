# مجلد Firebase - قواعد الأمان والإعدادات

هذا المجلد يحتوي على جميع إعدادات Firebase للمشروع.

## 📁 محتويات المجلد

```
firebase/
├── firebase.json              # ملف الإعدادات الرئيسي
├── firestore.rules            # قواعد أمان Firestore
├── firestore.indexes.json     # فهارس قاعدة البيانات
├── firestore-admin.rules      # قواعد خاصة بالإدارة
├── firestore-financial.rules  # قواعد خاصة بالمعاملات المالية
├── deploy-rules.bat           # سكريبت رفع القواعد (Windows CMD)
├── deploy-rules.ps1           # سكريبت رفع القواعد (PowerShell)
├── DEPLOY_GUIDE.md            # دليل مفصل للرفع
├── QUICK_DEPLOY.txt           # دليل سريع
└── functions/                 # Cloud Functions
```

## 🚀 رفع القواعد بسرعة

### الطريقة الأسهل (استخدام السكريبت)

1. **افتح Terminal في هذا المجلد**
2. **شغل السكريبت**:
   ```cmd
   deploy-rules.bat
   ```
   أو في PowerShell:
   ```powershell
   .\deploy-rules.ps1
   ```

### الطريقة اليدوية

```bash
# 1. انتقل لهذا المجلد
cd firebase

# 2. رفع القواعد فقط
firebase deploy --only firestore:rules,firestore:indexes
```

## ✅ رسالة النجاح

عند نجاح الرفع، ستظهر:
```
✅ نعم 123 - تم الدخول للمجلد الصحيح ورفع القواعد بنجاح
```

## 📋 قواعد الأمان الحالية

### المندوبون (agents)
- ✅ المندوب يمكنه قراءة بياناته فقط
- ✅ المندوب يمكنه تحديث بياناته (مع قيود)
- ✅ الإدارة لها صلاحيات كاملة

### الطلبات (orders)
- ✅ المندوب يرى الطلبات المعينة له فقط
- ✅ المندوب يمكنه تحديث حالة الطلب
- ✅ الإدارة لها صلاحيات كاملة

### المطاعم (restaurants)
- ✅ المطعم يرى بياناته فقط
- ✅ الإدارة لها صلاحيات كاملة

### العُهدات (settlements)
- ✅ المندوب يرى عُهداته فقط
- ✅ الإدارة لها صلاحيات كاملة

### المعاملات المالية (transactions)
- ✅ المندوب يرى معاملاته فقط
- ✅ الإدارة يمكنها قراءة جميع المعاملات

## 🔧 استكشاف الأخطاء

### خطأ: "could not locate firebase.json"
**السبب**: أنت في المجلد الخطأ  
**الحل**: تأكد من أنك في مجلد `firebase`
```bash
cd firebase
```

### خطأ: "Permission denied"
**السبب**: لم تسجل دخول  
**الحل**:
```bash
firebase login
```

### خطأ: رموز غريبة في التعليقات
**السبب**: مشكلة في الترميز  
**الحل**: الملفات محفوظة بـ UTF-8 بشكل صحيح، استخدم السكريبت

## 📚 موارد إضافية

- [دليل الرفع المفصل](DEPLOY_GUIDE.md)
- [دليل سريع](QUICK_DEPLOY.txt)
- [Firebase Documentation](https://firebase.google.com/docs/firestore/security/get-started)

## 🔐 ملاحظات أمنية

1. ✅ جميع القواعد تتطلب مصادقة (authentication)
2. ✅ المستخدمون يرون بياناتهم فقط
3. ✅ الإدارة لها صلاحيات كاملة عبر دالة `isAdmin()`
4. ✅ المناديب لا يمكنهم تعديل معلومات حساسة

## 📞 الدعم

إذا واجهت أي مشاكل:
1. راجع [DEPLOY_GUIDE.md](DEPLOY_GUIDE.md)
2. تأكد من تسجيل دخولك: `firebase login`
3. تحقق من المشروع: `firebase projects:list`
