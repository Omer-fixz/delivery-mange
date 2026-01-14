# 🔐 دليل نظام إدارة المندوبين والسجلات الإدارية

## 📋 نظرة عامة

تم تطوير نظام إدارة متقدم وآمن للمندوبين يشمل:
- **Cloud Functions آمنة** - للتحكم بحالة المندوبين
- **نظام Logs احترافي** - تسجيل جميع العمليات الإدارية
- **واجهات آمنة** - Flutter و React/Next.js
- **Firestore Rules محكمة** - حماية البيانات

---

## 🏗️ البنية المعمارية

```
Firebase Backend
├── Cloud Functions
│   ├── suspendAgent()      - إيقاف المندوب
│   ├── activateAgent()     - إعادة تشغيل المندوب
│   ├── softDeleteAgent()   - حذف المندوب
│   └── getAdminLogs()      - جلب السجلات
├── Firestore Collections
│   ├── agents              - بيانات المندوبين
│   ├── admin_logs          - سجلات العمليات
│   └── admins              - بيانات المسؤولين
└── Security Rules
    └── firestore-admin.rules

Frontend (Flutter)
├── AdminAgentManagement.tsx
└── استدعاء Cloud Functions

Frontend (React/Next.js)
├── AdminAgentManagement.tsx
├── AdminLogsViewer.tsx
└── استدعاء Cloud Functions
```

---

## 🔐 الأمان والحماية

### 1. التحقق من الصلاحيات
```typescript
// في كل Cloud Function
if (!context.auth) {
  throw new HttpsError('unauthenticated', 'User must be authenticated');
}

const adminCheck = await isAdmin(context.auth.uid);
if (!adminCheck) {
  throw new HttpsError('permission-denied', 'Only admins can perform this action');
}
```

**الفائدة:** منع أي مستخدم عادي من تنفيذ عمليات إدارية

### 2. التحقق من وجود المندوب
```typescript
const agentDoc = await db.collection('agents').doc(agentId).get();
if (!agentDoc.exists) {
  throw new HttpsError('not-found', 'Agent not found');
}
```

**الفائدة:** منع العمليات على مندوبين غير موجودين

### 3. منع العمليات المكررة
```typescript
// التحقق من الحالة الحالية
if (agentData?.status === 'suspended') {
  throw new HttpsError('failed-precondition', 'Agent is already suspended');
}
```

**الفائدة:** منع تنفيذ نفس العملية مرتين

### 4. Soft Delete بدلاً من Hard Delete
```typescript
// بدلاً من حذف البيانات
await db.collection('agents').doc(agentId).update({
  deletedAt: admin.firestore.Timestamp.now(),
  deletedBy: context.auth.uid,
  status: 'deleted',
});
```

**الفائدة:** الحفاظ على البيانات للتدقيق والاسترجاع

### 5. تسجيل جميع العمليات
```typescript
// قبل التعديل
const beforeData = { ...agentData };

// بعد التعديل
const afterData = updatedDoc.data();

// تسجيل Log
await createAdminLog(
  'SUSPEND_AGENT',
  agentId,
  context.auth.uid,
  beforeData,
  afterData,
  context
);
```

**الفائدة:** تتبع كامل للعمليات والمسؤولين

### 6. Firestore Rules محكمة
```firestore
// لا تعديل مباشر من الواجهة
match /agents/{agentId} {
  allow write: if false;  // فقط Cloud Functions
}

// السجلات read-only
match /admin_logs/{logId} {
  allow write: if false;
  allow delete: if false;
}
```

**الفائدة:** منع أي تعديل مباشر على البيانات الحساسة

---

## 📊 Firestore Collections

### agents
```typescript
{
  id: string
  name: string
  phone: string
  status: 'active' | 'suspended' | 'deleted' | 'pending'
  balance: number
  totalDeliveries: number
  createdAt: Timestamp
  suspendedAt?: Timestamp
  suspendedBy?: string
  activatedAt?: Timestamp
  activatedBy?: string
  deletedAt?: Timestamp
  deletedBy?: string
}
```

### admin_logs
```typescript
{
  id: string
  action: 'SUSPEND_AGENT' | 'ACTIVATE_AGENT' | 'DELETE_AGENT'
  targetType: 'agent'
  targetId: string
  performedBy: string (adminId)
  performedByPhone: string
  beforeData: any
  afterData: any
  timestamp: Timestamp
  ipAddress: string
  status: 'success' | 'error'
  error?: string
}
```

### admins
```typescript
{
  uid: string
  phone: string
  name: string
  role: 'admin' | 'super_admin'
  createdAt: Timestamp
}
```

---

## 🚀 Cloud Functions

### 1. suspendAgent()
```typescript
// الاستدعاء
const callable = httpsCallable(functions, 'suspendAgent');
const result = await callable({ agentId: 'agent_123' });

// الاستجابة
{
  success: true,
  message: 'Agent suspended successfully',
  agentId: 'agent_123',
  newStatus: 'suspended'
}
```

**الخطوات:**
1. التحقق من المصادقة
2. التحقق من أن المستخدم Admin
3. التحقق من وجود المندوب
4. التحقق من أن المندوب ليس مُيقفاً بالفعل
5. تحديث الحالة
6. تسجيل Log

### 2. activateAgent()
```typescript
// الاستدعاء
const callable = httpsCallable(functions, 'activateAgent');
const result = await callable({ agentId: 'agent_123' });

// الاستجابة
{
  success: true,
  message: 'Agent activated successfully',
  agentId: 'agent_123',
  newStatus: 'active'
}
```

### 3. softDeleteAgent()
```typescript
// الاستدعاء
const callable = httpsCallable(functions, 'softDeleteAgent');
const result = await callable({
  agentId: 'agent_123',
  reason: 'سبب الحذف'
});

// الاستجابة
{
  success: true,
  message: 'Agent deleted successfully',
  agentId: 'agent_123',
  newStatus: 'deleted'
}
```

### 4. getAdminLogs()
```typescript
// الاستدعاء
const callable = httpsCallable(functions, 'getAdminLogs');
const result = await callable({
  limit: 50,
  offset: 0,
  action: 'SUSPEND_AGENT',  // اختياري
  targetId: 'agent_123'      // اختياري
});

// الاستجابة
{
  success: true,
  logs: [
    {
      id: 'log_1',
      action: 'SUSPEND_AGENT',
      targetId: 'agent_123',
      performedBy: 'admin_1',
      timestamp: Timestamp,
      status: 'success'
    }
  ],
  hasMore: false,
  total: 1
}
```

---

## 📱 التكامل مع Flutter

### الاستخدام الأساسي
```dart
import 'package:firebase_functions/firebase_functions.dart';

// استدعاء Cloud Function
final callable = FirebaseFunctions.instance.httpsCallable('suspendAgent');
try {
  final result = await callable.call({
    'agentId': 'agent_123',
  });
  
  if (result.data['success']) {
    // عرض رسالة نجاح
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text('تم إيقاف المندوب بنجاح'))
    );
  }
} on FirebaseFunctionsException catch (e) {
  // معالجة الأخطاء
  String errorMessage = 'حدث خطأ';
  
  if (e.code == 'permission-denied') {
    errorMessage = 'ليس لديك صلاحيات كافية';
  } else if (e.code == 'not-found') {
    errorMessage = 'المندوب غير موجود';
  }
  
  ScaffoldMessenger.of(context).showSnackBar(
    SnackBar(content: Text(errorMessage))
  );
}
```

### مع Confirmation Dialog
```dart
showDialog(
  context: context,
  builder: (context) => AlertDialog(
    title: Text('تأكيد الإيقاف'),
    content: Text('هل تريد إيقاف المندوب ${agent.name}؟'),
    actions: [
      TextButton(
        onPressed: () => Navigator.pop(context),
        child: Text('إلغاء'),
      ),
      TextButton(
        onPressed: () async {
          Navigator.pop(context);
          // استدعاء Cloud Function
          await suspendAgent(agent.id);
        },
        child: Text('إيقاف'),
      ),
    ],
  ),
);
```

---

## ⚛️ التكامل مع React/Next.js

### الاستخدام الأساسي
```typescript
import { httpsCallable, functions } from '@/lib/firebase';
import { toast } from 'react-hot-toast';

const handleSuspend = async (agentId: string) => {
  try {
    const callable = httpsCallable(functions, 'suspendAgent');
    const result = await callable({ agentId });
    
    if (result.data.success) {
      toast.success('تم إيقاف المندوب بنجاح');
    }
  } catch (error: any) {
    if (error.code === 'permission-denied') {
      toast.error('ليس لديك صلاحيات كافية');
    } else if (error.code === 'not-found') {
      toast.error('المندوب غير موجود');
    } else {
      toast.error('حدث خطأ');
    }
  }
};
```

### مع Confirmation
```typescript
const handleSuspend = async (agentId: string, agentName: string) => {
  if (!window.confirm(`هل تريد إيقاف المندوب ${agentName}؟`)) {
    return;
  }
  
  // استدعاء Cloud Function
  await suspendAgent(agentId);
};
```

---

## 📊 نظام السجلات

### ما يتم تسجيله
```
✓ العملية (SUSPEND_AGENT, ACTIVATE_AGENT, DELETE_AGENT)
✓ المندوب المتأثر (targetId)
✓ المسؤول الذي قام بالعملية (performedBy)
✓ رقم هاتف المسؤول (performedByPhone)
✓ البيانات قبل التعديل (beforeData)
✓ البيانات بعد التعديل (afterData)
✓ التاريخ والوقت (timestamp)
✓ عنوان IP (ipAddress)
✓ حالة العملية (success/error)
✓ رسالة الخطأ (إن وجدت)
```

### الفوائد
- ✅ تتبع كامل للعمليات
- ✅ معرفة من قام بأي عملية
- ✅ معرفة متى تمت العملية
- ✅ معرفة ماذا تغير
- ✅ اكتشاف الأنشطة المريبة
- ✅ الامتثال للقوانين

---

## ⚠️ معالجة الأخطاء

### الأخطاء الشائعة

#### 1. permission-denied
```
السبب: المستخدم ليس Admin
الحل: تأكد من أن المستخدم لديه دور Admin في Firestore
```

#### 2. not-found
```
السبب: المندوب غير موجود
الحل: تحقق من أن agentId صحيح
```

#### 3. failed-precondition
```
السبب: المندوب في حالة لا تسمح بهذه العملية
الحل: تحقق من حالة المندوب الحالية
```

#### 4. unauthenticated
```
السبب: المستخدم غير مصرح
الحل: تأكد من تسجيل دخول المستخدم
```

---

## 🧪 الاختبار

### اختبار suspendAgent
```
1. سجل دخول كـ Admin
2. اختر مندوب نشط
3. اضغط "إيقاف المندوب"
4. أكد العملية
5. تحقق من تغيير الحالة إلى "suspended"
6. تحقق من ظهور السجل في admin_logs
```

### اختبار activateAgent
```
1. سجل دخول كـ Admin
2. اختر مندوب موقوف
3. اضغط "إعادة تشغيل"
4. أكد العملية
5. تحقق من تغيير الحالة إلى "active"
6. تحقق من ظهور السجل
```

### اختبار softDeleteAgent
```
1. سجل دخول كـ Admin
2. اختر مندوب
3. اضغط "حذف المندوب"
4. أكد العملية
5. تحقق من تغيير الحالة إلى "deleted"
6. تحقق من عدم ظهور المندوب في القائمة
7. تحقق من ظهور السجل
```

### اختبار getAdminLogs
```
1. سجل دخول كـ Admin
2. اذهب إلى صفحة السجلات
3. تحقق من ظهور جميع العمليات
4. جرّب الفلاتر
5. اضغط على سجل لعرض التفاصيل
```

---

## 📈 أفضل الممارسات

### 1. التحقق من الصلاحيات دائماً
```typescript
// ✅ صحيح
if (!isAdmin(uid)) {
  throw new HttpsError('permission-denied', '...');
}

// ❌ خطأ
// عدم التحقق من الصلاحيات
```

### 2. تسجيل جميع العمليات
```typescript
// ✅ صحيح
await createAdminLog(action, targetId, performedBy, beforeData, afterData, context);

// ❌ خطأ
// عدم تسجيل العملية
```

### 3. استخدام Soft Delete
```typescript
// ✅ صحيح
await db.collection('agents').doc(agentId).update({
  deletedAt: admin.firestore.Timestamp.now(),
  status: 'deleted',
});

// ❌ خطأ
await db.collection('agents').doc(agentId).delete();
```

### 4. معالجة الأخطاء بشكل صحيح
```typescript
// ✅ صحيح
try {
  // العملية
} catch (error) {
  // تسجيل الخطأ
  // إرجاع رسالة واضحة
}

// ❌ خطأ
// عدم معالجة الأخطاء
```

### 5. عدم تنفيذ نفس العملية مرتين
```typescript
// ✅ صحيح
if (agentData?.status === 'suspended') {
  throw new HttpsError('failed-precondition', 'Already suspended');
}

// ❌ خطأ
// عدم التحقق من الحالة الحالية
```

---

## 🔍 المراقبة والصيانة

### مراقبة السجلات
```
1. تحقق من السجلات يومياً
2. ابحث عن أنشطة مريبة
3. تحقق من عدد العمليات الفاشلة
4. راقب عنوان IP للعمليات
```

### الصيانة الدورية
```
1. احذف السجلات القديمة (أكثر من سنة)
2. احتفظ بنسخة احتياطية من السجلات
3. راجع الصلاحيات بشكل دوري
4. حدّث Cloud Functions
```

---

## 📞 الدعم والمساعدة

### للمساعدة
- 📧 البريد: dev-support@wasalni.com
- 📚 الوثائق: في المشروع
- 🐛 Issues: GitHub

### للإبلاغ عن مشاكل
- 📝 اكتب تفاصيل المشكلة
- 📸 أرسل لقطة شاشة
- 🔍 اذكر الخطوات لتكرار المشكلة

---

## 🎯 الخلاصة

تم تطوير نظام إدارة متقدم وآمن يشمل:

✅ Cloud Functions آمنة مع تحقق من الصلاحيات
✅ نظام Logs احترافي لتتبع جميع العمليات
✅ واجهات آمنة لـ Flutter و React
✅ Firestore Rules محكمة
✅ معالجة أخطاء شاملة
✅ توثيق كاملة

**الحالة:** ✅ جاهز للاستخدام الفوري

---

**آخر تحديث:** يناير 2024
