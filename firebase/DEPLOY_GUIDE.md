# دليل رفع قواعد Firebase

## المشكلة الشائعة
عند محاولة رفع القواعد من المجلد الخطأ، تحصل على خطأ:
```
Error: Not in a Firebase app directory (could not locate firebase.json)
```

## الحل الصحيح

### الطريقة 1: استخدام السكريبت الجاهز (الأسهل)

1. **افتح Command Prompt أو PowerShell**

2. **انتقل لمجلد firebase**:
```cmd
cd C:\Users\Omer fixz\Desktop\wasalni_delivery_system\firebase
```

3. **شغل السكريبت**:
```cmd
deploy-rules.bat
```

السكريبت سيقوم بـ:
- ✅ التحقق من وجود firebase.json
- ✅ التحقق من وجود ملفات القواعد
- ✅ رفع القواعد بترميز UTF-8
- ✅ عرض رسالة النجاح: "نعم 123 - تم الدخول للمجلد الصحيح ورفع القواعد بنجاح"

---

### الطريقة 2: الأوامر اليدوية

#### الخطوة 1: الانتقال للمجلد الصحيح
```cmd
cd C:\Users\Omer fixz\Desktop\wasalni_delivery_system\firebase
```

#### الخطوة 2: التحقق من وجود firebase.json
```cmd
dir firebase.json
```
يجب أن ترى الملف في القائمة

#### الخطوة 3: رفع القواعد فقط
```cmd
firebase deploy --only firestore:rules,firestore:indexes
```

#### الخطوة 4: التحقق من النجاح
إذا نجح الرفع، ستظهر رسالة مثل:
```
✔  Deploy complete!
```

---

## بنية المشروع الصحيحة

```
wasalni_delivery_system/
├── firebase/                    ← المجلد الصحيح للرفع
│   ├── firebase.json           ← ملف الإعدادات الرئيسي
│   ├── firestore.rules         ← قواعد الأمان
│   ├── firestore.indexes.json  ← الفهارس
│   ├── deploy-rules.bat        ← سكريبت الرفع
│   └── functions/              ← Cloud Functions
├── admin_dashboard/
└── delivery-system/
```

---

## حل مشاكل الترميز (UTF-8)

### المشكلة
ظهور رموز غريبة في التعليقات العربية مثل:
```
// Ø§Ù„Ù…Ù†Ø¯ÙˆØ¨ÙˆÙ†
```

### الحل
الملفات الحالية محفوظة بترميز UTF-8 بشكل صحيح. إذا واجهت مشاكل:

1. **في VS Code**:
   - افتح الملف
   - انقر على الترميز في الشريط السفلي
   - اختر "Save with Encoding"
   - اختر "UTF-8"

2. **في Notepad++**:
   - Encoding → Convert to UTF-8
   - احفظ الملف

---

## الأوامر المفيدة

### رفع القواعد فقط
```cmd
firebase deploy --only firestore:rules
```

### رفع الفهارس فقط
```cmd
firebase deploy --only firestore:indexes
```

### رفع القواعد والفهارس معاً
```cmd
firebase deploy --only firestore:rules,firestore:indexes
```

### رفع كل شيء (قواعد + functions + hosting)
```cmd
firebase deploy
```

### معاينة التغييرات قبل الرفع
```cmd
firebase deploy --only firestore:rules --dry-run
```

---

## التحقق من تسجيل الدخول

إذا واجهت مشكلة في المصادقة:

```cmd
firebase login
```

للتحقق من المشروع الحالي:
```cmd
firebase projects:list
```

لتحديد المشروع:
```cmd
firebase use <project-id>
```

---

## رسالة النجاح المتوقعة

عند نجاح الرفع باستخدام السكريبت، ستظهر:

```
====================================
✅ نعم 123 - تم الدخول للمجلد الصحيح ورفع القواعد بنجاح
====================================
```

---

## استكشاف الأخطاء

### خطأ: "Not in a Firebase app directory"
**السبب**: أنت في المجلد الخطأ
**الحل**: انتقل لمجلد `firebase` باستخدام:
```cmd
cd firebase
```

### خطأ: "Permission denied"
**السبب**: لم تسجل دخول أو ليس لديك صلاحيات
**الحل**: 
```cmd
firebase login
```

### خطأ: "Invalid rules"
**السبب**: خطأ في صياغة القواعد
**الحل**: تحقق من الأخطاء في ملف firestore.rules

### خطأ: "Network error"
**السبب**: مشكلة في الاتصال بالإنترنت
**الحل**: تحقق من اتصالك بالإنترنت

---

## ملاحظات مهمة

1. ✅ **دائماً** انتقل لمجلد `firebase` قبل الرفع
2. ✅ تأكد من تسجيل دخولك إلى Firebase CLI
3. ✅ استخدم السكريبت `deploy-rules.bat` لتجنب الأخطاء
4. ✅ الملفات محفوظة بترميز UTF-8 بشكل صحيح
5. ✅ يمكنك رفع القواعد فقط دون التأثير على Functions أو Hosting

---

## الدعم

إذا واجهت أي مشاكل:
1. تأكد من أنك في المجلد الصحيح: `firebase`
2. تحقق من تسجيل دخولك: `firebase login`
3. تحقق من المشروع: `firebase projects:list`
4. استخدم السكريبت الجاهز: `deploy-rules.bat`
