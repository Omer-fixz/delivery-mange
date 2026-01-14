# إعداد Firebase Collections 🔥

## ✅ تم إعداد Firebase بنجاح!

بيانات الاتصال جاهزة. الآن تحتاج إلى إنشاء Collections في Firestore.

---

## 📋 Collections المطلوبة

### 1. agents (المندوبون)

اذهب إلى Firebase Console > Firestore > Create Collection

**اسم Collection:** `agents`

أضف مستند تجريبي:
```json
{
  "id": "agent_1",
  "phone": "+249912345678",
  "name": "أحمد محمد",
  "profileImage": "",
  "idImage": "",
  "vehicleType": "bike",
  "area": "الخرطوم",
  "status": "pending",
  "balance": 0,
  "totalDeliveries": 0,
  "rating": 0,
  "createdAt": "2024-01-01T00:00:00Z"
}
```

### 2. orders (الطلبات)

**اسم Collection:** `orders`

```json
{
  "id": "order_1",
  "restaurantId": "rest_1",
  "agentId": "",
  "pickupLocation": "شارع النيل، الخرطوم",
  "deliveryLocation": "حي الأمين، الخرطوم",
  "amount": 50000,
  "commission": 5000,
  "status": "pending",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

### 3. restaurants (المطاعم)

**اسم Collection:** `restaurants`

```json
{
  "id": "rest_1",
  "name": "مطعم الفرح",
  "phone": "+249912345678",
  "area": "الخرطوم",
  "totalOrders": 0,
  "totalAmount": 0,
  "settled": 0,
  "pending": 0,
  "createdAt": "2024-01-01T00:00:00Z"
}
```

### 4. settlements (العُهدات)

**اسم Collection:** `settlements`

```json
{
  "id": "settlement_1",
  "agentId": "agent_1",
  "orderId": "order_1",
  "restaurantId": "rest_1",
  "amount": 50000,
  "commission": 5000,
  "netAmount": 45000,
  "status": "pending",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

### 5. transactions (المعاملات)

**اسم Collection:** `transactions`

```json
{
  "id": "transaction_1",
  "agentId": "agent_1",
  "orderId": "order_1",
  "type": "debit",
  "amount": 50000,
  "description": "عُهدة طلب",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

---

## 🔐 تفعيل Firestore Rules

اذهب إلى Firebase Console > Firestore > Rules

استبدل القواعس الحالية بـ:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // المندوبون
    match /agents/{agentId} {
      allow read: if request.auth.uid == agentId;
      allow write: if request.auth.uid == agentId;
      allow read, write: if isAdmin();
    }
    
    // الطلبات
    match /orders/{orderId} {
      allow read: if request.auth.uid == resource.data.agentId;
      allow update: if request.auth.uid == resource.data.agentId;
      allow read, write: if isAdmin();
    }
    
    // المطاعم
    match /restaurants/{restaurantId} {
      allow read: if request.auth.uid == restaurantId;
      allow read, write: if isAdmin();
    }
    
    // العُهدات
    match /settlements/{settlementId} {
      allow read: if request.auth.uid == resource.data.agentId;
      allow read, write: if isAdmin();
    }
    
    // المعاملات
    match /transactions/{transactionId} {
      allow read: if request.auth.uid == resource.data.agentId;
      allow read: if isAdmin();
    }
    
    function isAdmin() {
      return get(/databases/$(database)/documents/admins/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

---

## 🔑 تفعيل Authentication

اذهب إلى Firebase Console > Authentication > Sign-in method

1. فعّل **Phone Number**
2. أضف أرقام اختبار (للـ Development):
   - `+249912345678` - رمز: `123456`
   - `+249987654321` - رمز: `123456`

---

## 📊 إنشاء Admin User

أضف مستند في Collection `admins`:

```json
{
  "id": "your_uid",
  "email": "admin@wasalni.com",
  "role": "admin",
  "createdAt": "2024-01-01T00:00:00Z"
}
```

---

## ✅ قائمة التحقق

- [ ] أنشأت Collection `agents`
- [ ] أنشأت Collection `orders`
- [ ] أنشأت Collection `restaurants`
- [ ] أنشأت Collection `settlements`
- [ ] أنشأت Collection `transactions`
- [ ] فعّلت Firestore Rules
- [ ] فعّلت Phone Number Authentication
- [ ] أضفت أرقام اختبار
- [ ] أنشأت Admin User

---

## 🚀 الآن شغّل التطبيق

```bash
cd admin_dashboard/admin_dashboard
npm run dev
```

---

## 📞 الدعم

إذا واجهت مشاكل:
1. تأكد من إنشاء جميع Collections
2. تأكد من تفعيل Firestore Rules
3. تأكد من تفعيل Phone Number Authentication
4. اقرأ `QUICK_START.md`

---

**تم! 🎉 Firebase جاهز الآن**
