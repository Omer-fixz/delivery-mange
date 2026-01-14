# 🚀 بطاقة المرجع السريع - نظام الإدارة

## 📍 الملفات الرئيسية

| الملف | الموقع | الوصف |
|------|--------|--------|
| agentManagement.ts | `firebase/functions/src/admin/` | Cloud Functions |
| firestore-admin.rules | `firebase/` | Firestore Rules |
| AdminAgentManagement.tsx | `flutter_agent_app/src/components/` | Flutter Component |
| AdminAgentManagement.tsx | `admin_dashboard/src/components/` | React Component |
| AdminLogsViewer.tsx | `admin_dashboard/src/components/` | Logs Viewer |

---

## 🔧 الأوامر السريعة

### نشر Cloud Functions
```bash
cd firebase/functions
npm install
npm run build
firebase deploy --only functions
```

### تشغيل Flutter
```bash
cd flutter_agent_app/flutter_agent_app
npm install
npm start
```

### تشغيل React
```bash
cd admin_dashboard/admin_dashboard
npm install
npm run dev
```

---

## 📱 استدعاء Cloud Functions

### Flutter
```dart
final callable = FirebaseFunctions.instance.httpsCallable('suspendAgent');
final result = await callable.call({'agentId': 'agent_123'});
```

### React
```typescript
const callable = httpsCallable(functions, 'suspendAgent');
const result = await callable({ agentId: 'agent_123' });
```

---

## 🎯 Cloud Functions

| الدالة | الاستخدام | المعاملات |
|-------|----------|---------|
| suspendAgent | إيقاف المندوب | agentId |
| activateAgent | إعادة تشغيل | agentId |
| softDeleteAgent | حذف المندوب | agentId, reason |
| getAdminLogs | جلب السجلات | limit, offset, action, targetId |

---

## 🔐 معالجة الأخطاء

```typescript
try {
  const result = await callable(params);
  if (result.data.success) {
    // نجح
  }
} catch (error: any) {
  if (error.code === 'permission-denied') {
    // ليس لديك صلاحيات
  } else if (error.code === 'not-found') {
    // المندوب غير موجود
  } else if (error.code === 'failed-precondition') {
    // لا يمكن تنفيذ العملية
  }
}
```

---

## 📊 Firestore Collections

### agents
```
id, name, phone, status, balance, totalDeliveries,
createdAt, suspendedAt, suspendedBy, activatedAt,
activatedBy, deletedAt, deletedBy
```

### admin_logs
```
id, action, targetType, targetId, performedBy,
performedByPhone, beforeData, afterData, timestamp,
ipAddress, status, error
```

### admins
```
uid, phone, name, role, createdAt
```

---

## ✅ قائمة التحقق السريعة

- [ ] نشر Cloud Functions
- [ ] تطبيق Firestore Rules
- [ ] اختبار suspendAgent
- [ ] اختبار activateAgent
- [ ] اختبار softDeleteAgent
- [ ] اختبار getAdminLogs
- [ ] اختبار الأمان
- [ ] تدريب الـ Admins

---

## 🆘 استكشاف الأخطاء

| المشكلة | الحل |
|--------|------|
| permission-denied | تأكد من أن المستخدم Admin |
| not-found | تحقق من أن agentId صحيح |
| failed-precondition | تحقق من حالة المندوب |
| unauthenticated | تأكد من تسجيل دخول المستخدم |

---

## 📞 الدعم

- 📧 البريد: dev-support@wasalni.com
- 📚 الوثائق: ADMIN_MANAGEMENT_GUIDE.md
- 🐛 Issues: GitHub

---

## 🎯 الحالة

✅ **مكتمل وجاهز للنشر الفوري**

---

**آخر تحديث:** يناير 2024
