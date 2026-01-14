# دليل تكامل النظام المالي

## 📋 نظرة عامة

تم تطوير نظام مالي متكامل لمنصة وصلني يشمل:
- **نظام العُهدة التلقائي** - حساب الأرصدة تلقائياً
- **التقارير المالية** - تقارير يومية وأسبوعية وشاملة
- **إدارة التسويات** - طلبات تسوية وموافقات
- **لوحة المالية** - عرض الإحصائيات والأرقام

---

## 🏗️ البنية المعمارية

### Cloud Functions (Firebase)

#### 1. **settlement.ts** - نظام العُهدة الأساسي
```typescript
// عند قبول الطلب
- تسجيل العُهدة
- خصم المبلغ من رصيد المندوب
- تسجيل المعاملة

// عند تسليم الطلب
- تحديث حالة العُهدة
- إضافة العمولة للمندوب
- تسجيل المعاملة
```

#### 2. **reports.ts** - التقارير المالية
```typescript
- getAgentDailyReport()      // تقرير يومي للمندوب
- getAgentWeeklyReport()     // تقرير أسبوعي للمندوب
- getRestaurantReport()      // تقرير المطعم
- getPlatformReport()        // تقرير المنصة
```

#### 3. **settlements.ts** - إدارة التسويات
```typescript
- createSettlement()         // إنشاء طلب تسوية
- approveSettlement()        // الموافقة على التسوية
- rejectSettlement()         // رفض التسوية
- settleRestaurantAccount()  // تسوية حساب المطعم
```

### API Routes (Next.js)

#### 1. `/api/financial/reports`
```
GET /api/financial/reports?type=platform
GET /api/financial/reports?type=agent-daily&agentId=xxx
GET /api/financial/reports?type=agent-weekly&agentId=xxx
GET /api/financial/reports?type=restaurant&restaurantId=xxx
```

#### 2. `/api/financial/settlements`
```
GET /api/financial/settlements?type=agent&status=pending
GET /api/financial/settlements?type=restaurant
POST /api/financial/settlements (create/approve/reject)
```

### UI Components

#### 1. **FinancialDashboard.tsx**
- عرض إحصائيات المنصة
- إجمالي الإيرادات والأرباح
- عدد المندوبين والمطاعم

#### 2. **SettlementsManager.tsx**
- إدارة طلبات التسوية
- الموافقة والرفض
- عرض التفاصيل

---

## 🔄 تدفق العمل المالي

### 1. عند استقبال الطلب
```
Order Created
    ↓
Agent Accepts Order
    ↓
Cloud Function: createSettlement()
    ├─ Create settlement record
    ├─ Deduct amount from agent balance
    └─ Log transaction
```

### 2. عند تسليم الطلب
```
Agent Delivers Order
    ↓
Cloud Function: onOrderDelivered()
    ├─ Update settlement status
    ├─ Add commission to agent balance
    ├─ Update restaurant due amount
    └─ Log transaction
```

### 3. عند طلب التسوية
```
Agent Requests Settlement
    ↓
API: POST /api/financial/settlements
    ├─ Create settlement request
    ├─ Set status to "pending"
    └─ Log transaction
    ↓
Admin Reviews Settlement
    ├─ Approve → Deduct from balance
    └─ Reject → Keep balance as is
```

---

## 💾 Firestore Collections

### agents
```typescript
{
  id: string
  name: string
  phone: string
  balance: number              // الرصيد الحالي
  totalCollected: number       // إجمالي ما جمعه
  totalSettled: number         // إجمالي ما سلّمه
  totalDeliveries: number      // عدد التسليمات
  status: 'active' | 'suspended'
  lastSettlementAt: Timestamp
}
```

### orders
```typescript
{
  id: string
  agentId: string
  restaurantId: string
  amount: number               // قيمة الطلب
  commission: number           // عمولة التوصيل
  agentCommission: number      // عمولة المندوب
  status: 'pending' | 'accepted' | 'picked' | 'delivered'
  cashCollected: boolean
  deliveredAt: Timestamp
}
```

### settlements
```typescript
{
  id: string
  agentId: string
  amount: number
  method: 'cash' | 'transfer'
  status: 'pending' | 'completed' | 'rejected'
  notes: string
  approvedBy: string
  approvedAt: Timestamp
  createdAt: Timestamp
}
```

### ledger (السجل المالي)
```typescript
{
  id: string
  agentId: string
  type: 'debit' | 'credit' | 'settlement_request' | 'settlement_approved'
  amount: number
  description: string
  createdAt: Timestamp
}
```

### restaurants
```typescript
{
  id: string
  name: string
  totalOrders: number
  totalDue: number             // المستحق
  totalPaid: number            // المدفوع
  lastSettlementAt: Timestamp
}
```

### restaurantSettlements
```typescript
{
  id: string
  restaurantId: string
  amount: number
  method: 'transfer'
  status: 'completed'
  settledBy: string
  createdAt: Timestamp
}
```

---

## 🔐 Firestore Security Rules

```firestore
// المندوب يقرأ بيانات نفسه فقط
match /agents/{agentId} {
  allow read: if request.auth.uid == agentId;
  allow write: if false;  // فقط Cloud Functions
}

// لا تعديل مباشر على الطلبات
match /orders/{orderId} {
  allow read: if request.auth.uid == resource.data.agentId;
  allow update: if request.auth.uid == resource.data.agentId &&
                   request.resource.data.status in ['picked', 'delivered'];
  allow write: if false;  // فقط Cloud Functions
}

// لا تعديل على التسويات
match /settlements/{settlementId} {
  allow read: if request.auth.uid == resource.data.agentId;
  allow write: if false;  // فقط Cloud Functions
}

// السجل المالي للقراءة فقط
match /ledger/{entryId} {
  allow read: if request.auth.uid == resource.data.agentId;
  allow write: if false;
}
```

---

## 📊 الإحصائيات والتقارير

### تقرير يومي للمندوب
```json
{
  "date": "2024-01-15",
  "totalOrders": 8,
  "totalCollected": 400000,
  "totalCommission": 40000,
  "netAmount": 360000,
  "totalSettled": 200000,
  "currentBalance": 160000,
  "pendingSettlements": 2
}
```

### تقرير أسبوعي للمندوب
```json
{
  "weekStart": "2024-01-08",
  "weekEnd": "2024-01-14",
  "totalOrders": 45,
  "totalCollected": 2250000,
  "totalCommission": 225000,
  "netAmount": 2025000,
  "totalSettled": 1000000,
  "currentBalance": 1025000,
  "averagePerOrder": 50000
}
```

### تقرير المنصة
```json
{
  "startDate": "2024-01-01",
  "endDate": "2024-01-31",
  "totalOrders": 5000,
  "totalRevenue": 250000000,
  "totalCommissions": 25000000,
  "totalAgentEarnings": 15000000,
  "platformProfit": 10000000,
  "activeAgents": 150,
  "totalRestaurants": 45,
  "averageOrderValue": 50000
}
```

---

## 🚀 خطوات التطبيق

### المرحلة 1: إعداد Firebase
```bash
# 1. إنشاء Collections
- agents
- orders
- settlements
- restaurants
- ledger
- restaurantSettlements
- admins

# 2. تفعيل Firestore Rules
- نسخ محتوى firestore-financial.rules
- تطبيق القواعد في Firebase Console

# 3. تفعيل Authentication
- Phone Number Authentication
```

### المرحلة 2: نشر Cloud Functions
```bash
cd firebase/functions
npm install
firebase deploy --only functions
```

### المرحلة 3: تشغيل التطبيقات
```bash
# لوحة الإدارة
cd admin_dashboard/admin_dashboard
npm install
npm run dev

# تطبيق المندوب
cd flutter_agent_app/flutter_agent_app
npm install
npm start
```

---

## 🧪 اختبار النظام المالي

### 1. اختبار نظام العُهدة
```
1. أنشئ طلب جديد
2. اقبل الطلب كمندوب
3. تحقق من خصم المبلغ من الرصيد
4. سلّم الطلب
5. تحقق من إضافة العمولة
```

### 2. اختبار التقارير
```
1. اذهب إلى /financial
2. شاهد لوحة المالية
3. تحقق من الأرقام
4. اختبر الفلاتر
```

### 3. اختبار التسويات
```
1. اطلب تسوية جديدة
2. تحقق من ظهورها في قائمة التسويات
3. وافق على التسوية
4. تحقق من تحديث الرصيد
```

---

## 📱 واجهات المستخدم

### لوحة المالية (Admin)
- عرض إجمالي الإيرادات
- عرض الأرباح والعمولات
- عرض عدد المندوبين والمطاعم
- عرض متوسط قيمة الطلب

### إدارة التسويات (Admin)
- عرض قائمة التسويات
- فلترة حسب الحالة
- الموافقة والرفض
- عرض التفاصيل

### تقارير المندوب (Agent)
- تقرير يومي
- تقرير أسبوعي
- الرصيد الحالي
- التسويات المعلقة

---

## ⚠️ نقاط مهمة

### الأمان
- ✅ جميع العمليات المالية عبر Cloud Functions فقط
- ✅ لا تعديل مباشر من الواجهة
- ✅ Firestore Rules محكمة
- ✅ تسجيل جميع العمليات

### الأداء
- ✅ استخدام Pagination
- ✅ تخزين مؤقت للبيانات
- ✅ حسابات مجمعة
- ✅ عدم تحميل كل البيانات مرة واحدة

### الموثوقية
- ✅ معالجة الأخطاء الشاملة
- ✅ إعادة محاولة تلقائية
- ✅ تسجيل الأخطاء
- ✅ نسخ احتياطية

---

## 📞 الدعم والمساعدة

للمساعدة في تطبيق النظام المالي:
- 📧 البريد: dev-support@wasalni.com
- 📚 الوثائق: في المشروع
- 🐛 Issues: GitHub

---

## 🎯 الخطوات التالية

1. ✅ تم: تصميم النظام المالي
2. ✅ تم: إنشاء Cloud Functions
3. ✅ تم: إنشاء API Routes
4. ✅ تم: إنشاء UI Components
5. ⏳ قادم: نشر Cloud Functions
6. ⏳ قادم: اختبار شامل
7. ⏳ قادم: تطبيق في الإنتاج

---

**آخر تحديث:** يناير 2024
**الحالة:** جاهز للنشر
