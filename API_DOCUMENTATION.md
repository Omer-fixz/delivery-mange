# توثيق API - نظام وصلني

## Base URL
```
http://localhost:3000/api
```

## Authentication
جميع الطلبات تتطلب Firebase Authentication Token في الـ Header:
```
Authorization: Bearer {firebase_token}
```

---

## 1. Agents API

### GET /api/agents
الحصول على جميع المندوبين (للإدارة فقط)

**Response:**
```json
[
  {
    "id": "agent_123",
    "phone": "+249912345678",
    "name": "أحمد محمد",
    "profileImage": "https://...",
    "idImage": "https://...",
    "vehicleType": "bike",
    "area": "الخرطوم",
    "status": "active",
    "balance": 5000,
    "totalDeliveries": 45,
    "rating": 4.8,
    "createdAt": 1704067200000,
    "approvedAt": 1704153600000
  }
]
```

### POST /api/agents
موافقة على مندوب أو إيقافه

**Request Body:**
```json
{
  "agentId": "agent_123",
  "action": "approve" // أو "suspend"
}
```

**Response:**
```json
{
  "success": true
}
```

---

## 2. Orders API

### GET /api/orders
الحصول على جميع الطلبات

**Query Parameters:**
- `status`: pending, accepted, picked, delivered, cancelled
- `agentId`: معرف المندوب
- `restaurantId`: معرف المطعم

**Response:**
```json
[
  {
    "id": "order_123",
    "restaurantId": "rest_456",
    "restaurantName": "مطعم الفرح",
    "agentId": "agent_123",
    "pickupLocation": "شارع النيل، الخرطوم",
    "deliveryLocation": "حي الأمين، الخرطوم",
    "amount": 50000,
    "commission": 5000,
    "status": "picked",
    "createdAt": 1704067200000,
    "acceptedAt": 1704067260000,
    "deliveredAt": null,
    "proofImage": null,
    "gpsLocation": {
      "lat": 15.5007,
      "lng": 32.5599
    }
  }
]
```

### POST /api/orders
تعيين طلب لمندوب

**Request Body:**
```json
{
  "orderId": "order_123",
  "agentId": "agent_123"
}
```

**Response:**
```json
{
  "success": true
}
```

### PUT /api/orders/{orderId}
تحديث حالة الطلب

**Request Body:**
```json
{
  "status": "delivered",
  "proofImage": "https://...",
  "gpsLocation": {
    "lat": 15.5007,
    "lng": 32.5599
  }
}
```

**Response:**
```json
{
  "success": true
}
```

---

## 3. Settlements API

### GET /api/settlements
الحصول على جميع العُهدات

**Query Parameters:**
- `status`: pending, completed
- `agentId`: معرف المندوب

**Response:**
```json
[
  {
    "id": "settlement_123",
    "agentId": "agent_123",
    "orderId": "order_123",
    "restaurantId": "rest_456",
    "amount": 50000,
    "commission": 5000,
    "netAmount": 45000,
    "status": "pending",
    "createdAt": 1704067200000,
    "deliveredAt": null
  }
]
```

---

## 4. Transactions API

### GET /api/transactions
الحصول على المعاملات المالية

**Query Parameters:**
- `agentId`: معرف المندوب
- `type`: debit, credit
- `startDate`: تاريخ البداية
- `endDate`: تاريخ النهاية

**Response:**
```json
[
  {
    "id": "transaction_123",
    "agentId": "agent_123",
    "orderId": "order_123",
    "type": "debit",
    "amount": 50000,
    "description": "عُهدة طلب #order_123",
    "createdAt": 1704067200000
  }
]
```

---

## 5. Reports API

### GET /api/reports/daily
تقرير الأرباح اليومية

**Query Parameters:**
- `date`: YYYY-MM-DD

**Response:**
```json
{
  "totalRevenue": 500000,
  "totalCommissions": 50000,
  "platformProfit": 450000,
  "ordersCount": 10
}
```

### GET /api/reports/monthly
تقرير الأداء الشهري

**Query Parameters:**
- `year`: 2024
- `month`: 1

**Response:**
```json
{
  "totalRevenue": 5000000,
  "totalCommissions": 500000,
  "platformProfit": 4500000,
  "ordersCount": 100,
  "agentStats": {
    "agent_123": {
      "ordersCount": 45,
      "totalCommissions": 225000
    }
  }
}
```

### GET /api/reports/agents
تقرير المندوبين

**Response:**
```json
[
  {
    "id": "agent_123",
    "name": "أحمد محمد",
    "status": "active",
    "balance": 5000,
    "totalDeliveries": 45,
    "rating": 4.8,
    "totalTransactions": 45,
    "pendingSettlements": 2
  }
]
```

---

## 6. Cloud Functions

### validateAgentEligibility
التحقق من أهلية المندوب لاستقبال طلبات

**Request:**
```javascript
firebase.functions().httpsCallable('validateAgentEligibility')({
  agentId: 'agent_123'
})
```

**Response:**
```json
{
  "eligible": true,
  "errors": []
}
```

أو في حالة عدم الأهلية:
```json
{
  "eligible": false,
  "errors": [
    "الرصيد متجاوز الحد المسموح",
    "لديك عُهدات معلقة يجب تسليمها"
  ]
}
```

---

## Error Handling

### Error Response Format:
```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "status": 400
}
```

### Common Error Codes:
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

### Example Error:
```json
{
  "error": "Agent not found",
  "code": "AGENT_NOT_FOUND",
  "status": 404
}
```

---

## Rate Limiting

- **Limit:** 100 requests per minute per user
- **Header:** `X-RateLimit-Remaining`

---

## Pagination

للقوائم الطويلة:

**Query Parameters:**
- `page`: رقم الصفحة (افتراضي: 1)
- `limit`: عدد العناصر (افتراضي: 20، الحد الأقصى: 100)

**Response:**
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 150,
    "pages": 8
  }
}
```

---

## Timestamps

جميع الـ timestamps بصيغة Unix Timestamp (milliseconds)

---

## Examples

### مثال 1: الحصول على الطلبات المعلقة
```bash
curl -X GET "http://localhost:3000/api/orders?status=pending" \
  -H "Authorization: Bearer {token}"
```

### مثال 2: تعيين طلب لمندوب
```bash
curl -X POST "http://localhost:3000/api/orders" \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "order_123",
    "agentId": "agent_123"
  }'
```

### مثال 3: الحصول على تقرير يومي
```bash
curl -X GET "http://localhost:3000/api/reports/daily?date=2024-01-01" \
  -H "Authorization: Bearer {token}"
```

---

## WebSocket Events (Real-time Updates)

### Connection:
```javascript
const socket = io('http://localhost:3000');
```

### Events:

#### order:created
```javascript
socket.on('order:created', (order) => {
  console.log('New order:', order);
});
```

#### order:updated
```javascript
socket.on('order:updated', (order) => {
  console.log('Order updated:', order);
});
```

#### agent:status-changed
```javascript
socket.on('agent:status-changed', (agent) => {
  console.log('Agent status changed:', agent);
});
```

---

## Best Practices

1. **استخدم Pagination** للقوائم الطويلة
2. **Cache البيانات** محلياً عند الإمكان
3. **استخدم Compression** للصور
4. **تعامل مع الأخطاء** بشكل صحيح
5. **استخدم Retry Logic** للطلبات الفاشلة
6. **راقب Rate Limiting** وتجنب تجاوزه

---

## Support

للمساعدة والدعم:
- 📧 البريد الإلكتروني: api-support@wasalni.com
- 📚 الوثائق: https://docs.wasalni.com
