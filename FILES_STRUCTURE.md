# بنية الملفات - نظام وصلني 📁

## 📂 البنية الكاملة للمشروع

```
wasalni-delivery-system/
│
├── 📄 README.md                          # دليل شامل
├── 📄 QUICK_START.md                     # البدء السريع
├── 📄 IMPLEMENTATION_GUIDE.md            # دليل التطبيق
├── 📄 API_DOCUMENTATION.md               # توثيق API
├── 📄 DEVELOPMENT_CHECKLIST.md           # قائمة المهام
├── 📄 SYSTEM_ARCHITECTURE.md             # البنية المعمارية
├── 📄 PROJECT_SUMMARY.md                 # ملخص المشروع
├── 📄 COMPLETION_REPORT.md               # تقرير الإنجاز
├── 📄 FILES_STRUCTURE.md                 # هذا الملف
│
├── 📁 admin_dashboard/                   # لوحة الإدارة
│   └── 📁 admin_dashboard/
│       ├── 📁 src/
│       │   ├── 📁 app/
│       │   │   ├── 📁 api/
│       │   │   │   ├── agents/
│       │   │   │   │   └── route.ts      # API للمندوبين
│       │   │   │   └── orders/
│       │   │   │       └── route.ts      # API للطلبات
│       │   │   ├── layout.tsx            # Layout الرئيسي
│       │   │   └── page.tsx              # الصفحة الرئيسية
│       │   ├── 📁 components/
│       │   │   ├── AgentsList.tsx        # قائمة المندوبين
│       │   │   └── OrdersList.tsx        # قائمة الطلبات
│       │   ├── 📁 lib/
│       │   │   ├── firebase.ts           # إعدادات Firebase
│       │   │   └── api.ts                # دوال API
│       │   └── 📁 store/
│       │       └── adminStore.ts         # Zustand Store
│       ├── .env.local                    # المتغيرات البيئية
│       ├── package.json                  # المكتبات
│       ├── tsconfig.json                 # إعدادات TypeScript
│       ├── next.config.ts                # إعدادات Next.js
│       └── tailwind.config.js            # إعدادات Tailwind
│
├── 📁 flutter_agent_app/                 # تطبيق المندوب
│   ├── 📄 App.tsx                        # مكون التطبيق الرئيسي
│   ├── 📄 package.json                   # المكتبات
│   └── 📁 flutter_agent_app/
│       ├── 📁 src/
│       │   ├── 📁 config/
│       │   │   └── firebase.ts           # إعدادات Firebase
│       │   ├── 📁 screens/
│       │   │   ├── LoginScreen.tsx       # تسجيل الدخول
│       │   │   ├── DashboardScreen.tsx   # لوحة التحكم
│       │   │   ├── OrderDetailsScreen.tsx # تفاصيل الطلب
│       │   │   └── DeliveryProofScreen.tsx # إثبات التسليم
│       │   ├── 📁 store/
│       │   │   └── agentStore.ts         # Zustand Store
│       │   ├── 📁 utils/
│       │   │   ├── cloudinary.ts         # رفع الصور
│       │   │   └── geolocation.ts        # الموقع الجغرافي
│       │   └── 📁 context/
│       │       ├── AuthContext.tsx       # سياق المصادقة
│       │       └── OrderContext.tsx      # سياق الطلبات
│       ├── 📁 assets/
│       │   ├── icon.png
│       │   ├── splash-icon.png
│       │   └── adaptive-icon.png
│       ├── .env                          # المتغيرات البيئية
│       ├── package.json                  # المكتبات
│       ├── tsconfig.json                 # إعدادات TypeScript
│       └── app.json                      # إعدادات Expo
│
├── 📁 firebase/                          # Firebase Backend
│   ├── 📁 functions/
│   │   ├── 📁 src/
│   │   │   ├── settlement.ts             # نظام العُهدة
│   │   │   └── index.ts                  # نقطة الدخول
│   │   ├── package.json                  # المكتبات
│   │   └── tsconfig.json                 # إعدادات TypeScript
│   ├── firestore.rules                   # قواعس الأمان
│   ├── firestore.indexes.json            # الفهارس
│   └── firebase.json                     # إعدادات Firebase
│
└── 📁 docs/                              # التوثيق الإضافية (اختياري)
    ├── API_EXAMPLES.md
    ├── TROUBLESHOOTING.md
    └── FAQ.md
```

---

## 📄 وصف الملفات الرئيسية

### لوحة الإدارة (Next.js)

#### `src/app/page.tsx`
```typescript
// الصفحة الرئيسية
// - عرض التبويبات (المندوبون/الطلبات)
// - إدارة الحالة
// - التنقل بين الأقسام
```

#### `src/components/AgentsList.tsx`
```typescript
// قائمة المندوبين
// - عرض جميع المندوبين
// - موافقة/إيقاف المندوبين
// - عرض الأرصدة والإحصائيات
```

#### `src/components/OrdersList.tsx`
```typescript
// قائمة الطلبات
// - عرض جميع الطلبات
// - تعيين الطلبات للمندوبين
// - تتبع حالة الطلبات
```

#### `src/lib/firebase.ts`
```typescript
// إعدادات Firebase
// - تهيئة Firebase
// - تصدير Auth و Firestore و Storage
```

#### `src/lib/api.ts`
```typescript
// دوال API شاملة
// - agentsAPI
// - ordersAPI
// - restaurantsAPI
// - reportsAPI
// - settlementsAPI
```

#### `src/store/adminStore.ts`
```typescript
// Zustand Store
// - إدارة حالة المندوبين
// - إدارة حالة الطلبات
// - إدارة حالة المطاعم
```

### تطبيق المندوب (React Native)

#### `src/screens/LoginScreen.tsx`
```typescript
// شاشة تسجيل الدخول
// - إدخال رقم الهاتف
// - إرسال OTP
// - التحقق من OTP
```

#### `src/screens/DashboardScreen.tsx`
```typescript
// لوحة التحكم الرئيسية
// - عرض بيانات المندوب
// - تبديل الحالة (متاح/غير متاح)
// - عرض الطلبات والإحصائيات
```

#### `src/screens/OrderDetailsScreen.tsx`
```typescript
// تفاصيل الطلب
// - عرض معلومات الطلب
// - عداد 20 ثانية
// - أزرار القبول/الرفض
// - تحديث الحالة
```

#### `src/screens/DeliveryProofScreen.tsx`
```typescript
// إثبات التسليم
// - رفع صورة
// - تسجيل الموقع
// - تأكيد التسليم
```

#### `src/store/agentStore.ts`
```typescript
// Zustand Store
// - إدارة بيانات المندوب
// - إدارة الطلبات
// - إدارة المعاملات المالية
```

#### `src/utils/cloudinary.ts`
```typescript
// دوال رفع الصور
// - uploadImage
// - compressImage
// - uploadIdImage
// - uploadProfileImage
// - uploadDeliveryProof
```

#### `src/utils/geolocation.ts`
```typescript
// دوال الموقع الجغرافي
// - requestLocationPermission
// - getCurrentLocation
// - watchLocation
// - calculateDistance
// - estimateTime
```

### Cloud Functions

#### `functions/src/settlement.ts`
```typescript
// نظام العُهدة
// - createSettlement: إنشاء عُهدة عند قبول الطلب
// - validateAgentEligibility: التحقق من الأهلية
// - validateOrderStatusChange: منع التحولات غير الصحيحة
```

#### `functions/src/index.ts`
```typescript
// نقطة الدخول
// - تهيئة Firebase Admin
// - تصدير الدوال
```

### Firebase Configuration

#### `firestore.rules`
```
// قواعس الأمان
// - قواعل الوصول للمندوبين
// - قواعل الوصول للطلبات
// - قواعل الوصول للعُهدات
// - قواعل الوصول للإدارة
```

#### `firestore.indexes.json`
```json
// الفهارس المُحسّنة
// - Index لـ orders (agentId, status, createdAt)
// - Index لـ settlements (agentId, status)
// - Index لـ transactions (agentId, createdAt)
```

---

## 🔗 العلاقات بين الملفات

```
┌─────────────────────────────────────────────────────────┐
│              لوحة الإدارة (Next.js)                     │
├─────────────────────────────────────────────────────────┤
│  page.tsx                                               │
│    ├── AgentsList.tsx                                   │
│    │   └── api.ts (agentsAPI)                           │
│    └── OrdersList.tsx                                   │
│        └── api.ts (ordersAPI)                           │
│                                                         │
│  api/agents/route.ts                                    │
│    └── firebase.ts                                      │
│                                                         │
│  api/orders/route.ts                                    │
│    └── firebase.ts                                      │
│                                                         │
│  store/adminStore.ts                                    │
│    └── firebase.ts                                      │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│           تطبيق المندوب (React Native)                  │
├─────────────────────────────────────────────────────────┤
│  App.tsx                                                │
│    ├── LoginScreen.tsx                                  │
│    │   └── firebase.ts                                  │
│    ├── DashboardScreen.tsx                              │
│    │   ├── agentStore.ts                                │
│    │   └── geolocation.ts                               │
│    ├── OrderDetailsScreen.tsx                           │
│    │   └── agentStore.ts                                │
│    └── DeliveryProofScreen.tsx                          │
│        ├── agentStore.ts                                │
│        ├── cloudinary.ts                                │
│        └── geolocation.ts                               │
│                                                         │
│  store/agentStore.ts                                    │
│    └── firebase.ts                                      │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│            Cloud Functions (Firebase)                   │
├─────────────────────────────────────────────────────────┤
│  functions/src/settlement.ts                            │
│    └── firebase-admin                                   │
│                                                         │
│  firestore.rules                                        │
│    └── Firestore Security                               │
│                                                         │
│  firestore.indexes.json                                 │
│    └── Firestore Optimization                           │
└─────────────────────────────────────────────────────────┘
```

---

## 📊 إحصائيات الملفات

### عدد الملفات:
```
TypeScript/TSX:     15+
JSON:               5+
Markdown:           8+
Rules:              1
─────────────────────
الإجمالي:           30+
```

### حجم الكود:
```
لوحة الإدارة:       ~2,000 سطر
تطبيق المندوب:     ~2,500 سطر
Cloud Functions:   ~500 سطر
Firestore Rules:   ~100 سطر
─────────────────────
الإجمالي:          ~5,100 سطر
```

### المكتبات:
```
Firebase:          3
React/Next.js:     2
Utilities:         5+
─────────────────────
الإجمالي:          10+
```

---

## 🔄 تدفق البيانات

### تسجيل الدخول:
```
LoginScreen
  ↓
Firebase Auth (Phone + OTP)
  ↓
agentStore
  ↓
DashboardScreen
```

### استقبال الطلب:
```
Firebase Listener
  ↓
OrderDetailsScreen
  ↓
agentStore
  ↓
acceptOrder()
  ↓
Cloud Function (createSettlement)
  ↓
Firestore (orders, settlements, transactions)
```

### تسليم الطلب:
```
DeliveryProofScreen
  ↓
uploadDeliveryProof()
  ↓
Cloudinary
  ↓
submitDeliveryProof()
  ↓
Cloud Function (updateSettlement)
  ↓
Firestore (orders, settlements, transactions)
```

### إدارة الطلبات:
```
OrdersList
  ↓
ordersAPI.getAll()
  ↓
Firestore
  ↓
Display Orders
  ↓
assignOrder()
  ↓
API Route (/api/orders)
  ↓
Firestore
```

---

## 🚀 كيفية الاستخدام

### للبدء:
1. اقرأ `QUICK_START.md`
2. أعد المتغيرات البيئية
3. ثبت المكتبات
4. شغّل التطبيقات

### للتطوير:
1. عدّل الملفات المطلوبة
2. اختبر التغييرات
3. التزم بـ Git
4. أرسل Pull Request

### للنشر:
1. اختبر بشكل شامل
2. نشر Cloud Functions
3. نشر Firestore Rules
4. نشر التطبيقات

---

## 📝 ملاحظات مهمة

1. **المتغيرات البيئية**: تأكد من تعيينها بشكل صحيح
2. **Firestore Rules**: فعّلها قبل النشر
3. **Cloud Functions**: اختبرها محلياً أولاً
4. **الصور**: استخدم Cloudinary للتخزين
5. **الموقع**: استخدم GPS للتتبع الدقيق

---

## 🔗 الملفات ذات الصلة

- `README.md` - دليل شامل
- `QUICK_START.md` - البدء السريع
- `IMPLEMENTATION_GUIDE.md` - دليل التطبيق
- `API_DOCUMENTATION.md` - توثيق API
- `DEVELOPMENT_CHECKLIST.md` - قائمة المهام

---

**آخر تحديث:** يناير 2024
