# إعداد متغيرات البيئة 🔐

## 📋 ملفات `.env` المستخدمة

### 1. لوحة الإدارة (Next.js)
**الملف:** `admin_dashboard/admin_dashboard/.env.local`

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=AIzaSyDboo494XXXC8gF6iYsvVuS5xlu20Ho4kc
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=fixz123.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=fixz123
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=fixz123.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=326873831326
NEXT_PUBLIC_FIREBASE_APP_ID=1:326873831326:web:21cbb8e10603fd2070288f

# Cloudinary (اختياري)
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=your_upload_preset

# Admin Secret
FIREBASE_ADMIN_SDK_KEY=your_admin_sdk_key
```

### 2. تطبيق المندوب (React Native)
**الملف:** `flutter_agent_app/flutter_agent_app/.env`

```env
# Firebase Configuration
REACT_APP_FIREBASE_API_KEY=AIzaSyDboo494XXXC8gF6iYsvVuS5xlu20Ho4kc
REACT_APP_FIREBASE_AUTH_DOMAIN=fixz123.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=fixz123
REACT_APP_FIREBASE_STORAGE_BUCKET=fixz123.firebasestorage.app
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=326873831326
REACT_APP_FIREBASE_APP_ID=1:326873831326:web:21cbb8e10603fd2070288f

# Cloudinary (اختياري)
REACT_APP_CLOUDINARY_CLOUD_NAME=your_cloud_name
REACT_APP_CLOUDINARY_UPLOAD_PRESET=your_upload_preset
```

---

## 🔗 كيفية استخدام المتغيرات

### في ملف Firebase (لوحة الإدارة)
**الملف:** `admin_dashboard/admin_dashboard/src/lib/firebase.ts`

```typescript
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};
```

### في ملف Firebase (تطبيق المندوب)
**الملف:** `flutter_agent_app/src/config/firebase.ts`

```typescript
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.REACT_APP_FIREBASE_APP_ID,
};
```

---

## ⚙️ المتغيرات المستخدمة

| المتغير | الوصف | مثال |
|--------|-------|------|
| `FIREBASE_API_KEY` | مفتاح API | AIzaSyDboo... |
| `FIREBASE_AUTH_DOMAIN` | نطاق المصادقة | fixz123.firebaseapp.com |
| `FIREBASE_PROJECT_ID` | معرف المشروع | fixz123 |
| `FIREBASE_STORAGE_BUCKET` | دلو التخزين | fixz123.firebasestorage.app |
| `FIREBASE_MESSAGING_SENDER_ID` | معرف المرسل | 326873831326 |
| `FIREBASE_APP_ID` | معرف التطبيق | 1:326873831326:web:... |

---

## 🔒 الأمان

### ✅ المتغيرات العامة (NEXT_PUBLIC_)
- تُستخدم في الكود الذي يعمل على المتصفح
- آمنة للمشاركة (لا تحتوي على أسرار)
- مثال: `NEXT_PUBLIC_FIREBASE_API_KEY`

### ✅ المتغيرات الخاصة
- تُستخدم فقط على الخادم
- لا تُرسل للمتصفح
- مثال: `FIREBASE_ADMIN_SDK_KEY`

---

## 📝 ملاحظات مهمة

1. **لا تشارك ملفات `.env`** - أضفها إلى `.gitignore`
2. **استخدم متغيرات مختلفة** لـ Development و Production
3. **تحديث المتغيرات** عند تغيير Firebase Project
4. **التحقق من المتغيرات** عند بدء التطبيق

---

## ✅ التحقق من المتغيرات

### في لوحة الإدارة:
```bash
cd admin_dashboard/admin_dashboard
npm run dev
# تحقق من console للتأكد من تحميل المتغيرات
```

### في تطبيق المندوب:
```bash
cd flutter_agent_app/flutter_agent_app
npm start
# تحقق من console للتأكد من تحميل المتغيرات
```

---

## 🚀 الخطوات التالية

1. ✅ تم إعداد ملفات `.env`
2. ✅ تم تحديث ملفات Firebase
3. ⏳ اختبر التطبيقات
4. ⏳ تأكد من تحميل المتغيرات بنجاح

---

**تم! المتغيرات جاهزة الآن** ✅
