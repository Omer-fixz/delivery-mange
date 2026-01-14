import { adminDb } from '../config/firebase.js';
import { Order, Settlement } from '../types/index.js';
import { uploadImage } from '../config/cloudinary.js';
import { updateAgentBalance } from './settlementService.js';

/**
 * خدمة إدارة الطلبات
 */

/**
 * الحصول على الطلبات المتاحة للمندوب
 * (طلبات لم يتم قبولها بعد وانتهت مهلة الـ 20 ثانية)
 */
export async function getAvailableOrders(
  agentArea: string,
  limit: number = 10
): Promise<Order[]> {
  try {
    const now = new Date();

    const snapshot = await adminDb
      .collection('orders')
      .where('area', '==', agentArea)
      .where('status', '==', 'pending')
      .where('expiresAt', '>', now)
      .orderBy('expiresAt', 'asc')
      .limit(limit)
      .get();

    return snapshot.docs.map((doc) => ({
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
      updatedAt: doc.data().updatedAt?.toDate(),
      expiresAt: doc.data().expiresAt?.toDate(),
    } as Order));
  } catch (error) {
    console.error('Error getting available orders:', error);
    return [];
  }
}

/**
 * قبول طلب من قبل المندوب
 */
export async function acceptOrder(
  orderId: string,
  agentId: string
): Promise<{ success: boolean; message: string; order?: Order }> {
  try {
    const orderRef = adminDb.collection('orders').doc(orderId);
    const orderDoc = await orderRef.get();

    if (!orderDoc.exists) {
      return { success: false, message: 'الطلب غير موجود' };
    }

    const order = orderDoc.data() as Order;

    // التحقق من أن الطلب لم يتم قبوله من قبل
    if (order.status !== 'pending') {
      return { success: false, message: 'تم قبول هذا الطلب من قبل' };
    }

    // التحقق من انتهاء المهلة الزمنية
    if (order.expiresAt && new Date() > order.expiresAt) {
      return { success: false, message: 'انتهت مهلة قبول الطلب' };
    }

    // تحديث الطلب
    await orderRef.update({
      agentId,
      status: 'accepted',
      acceptedAt: new Date(),
      updatedAt: new Date(),
    });

    // تسجيل العهدة (المبلغ المطلوب تسليمه)
    await recordSettlement(agentId, orderId, order.netAmount, 'debit', 'order_amount');

    return {
      success: true,
      message: 'تم قبول الطلب بنجاح',
      order: { ...order, agentId, status: 'accepted' as const },
    };
  } catch (error) {
    console.error('Error accepting order:', error);
    return { success: false, message: 'حدث خطأ أثناء قبول الطلب' };
  }
}

/**
 * رفض طلب من قبل المندوب
 */
export async function rejectOrder(orderId: string): Promise<void> {
  try {
    await adminDb.collection('orders').doc(orderId).update({
      status: 'pending', // يعود الطلب للحالة المعلقة
      agentId: null,
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Error rejecting order:', error);
    throw error;
  }
}

/**
 * تحديث حالة الطلب
 * (استلام من المطعم -> في الطريق -> تم التسليم)
 */
export async function updateOrderStatus(
  orderId: string,
  newStatus: 'picked_up' | 'in_transit' | 'delivered',
  agentId: string
): Promise<{ success: boolean; message: string }> {
  try {
    const orderRef = adminDb.collection('orders').doc(orderId);
    const orderDoc = await orderRef.get();

    if (!orderDoc.exists) {
      return { success: false, message: 'الطلب غير موجود' };
    }

    const order = orderDoc.data() as Order;

    // التحقق من أن المندوب هو من قبل الطلب
    if (order.agentId !== agentId) {
      return { success: false, message: 'أنت لم تقبل هذا الطلب' };
    }

    // التحقق من ترتيب الحالات
    const validTransitions: Record<string, string[]> = {
      accepted: ['picked_up'],
      picked_up: ['in_transit'],
      in_transit: ['delivered'],
    };

    if (!validTransitions[order.status]?.includes(newStatus)) {
      return {
        success: false,
        message: `لا يمكن تغيير الحالة من ${order.status} إلى ${newStatus}`,
      };
    }

    const updateData: any = {
      status: newStatus,
      updatedAt: new Date(),
    };

    if (newStatus === 'delivered') {
      updateData.deliveredAt = new Date();
      // إضافة عمولة المندوب عند التسليم
      await recordSettlement(
        agentId,
        orderId,
        order.agentCommission,
        'credit',
        'delivery_commission'
      );
    }

    await orderRef.update(updateData);

    return { success: true, message: 'تم تحديث حالة الطلب بنجاح' };
  } catch (error) {
    console.error('Error updating order status:', error);
    return { success: false, message: 'حدث خطأ أثناء تحديث الحالة' };
  }
}

/**
 * إثبات التسليم (صورة + موقع GPS)
 */
export async function submitDeliveryProof(
  orderId: string,
  agentId: string,
  proofImageBuffer?: Buffer,
  latitude?: number,
  longitude?: number
): Promise<{ success: boolean; message: string }> {
  try {
    const orderRef = adminDb.collection('orders').doc(orderId);
    const orderDoc = await orderRef.get();

    if (!orderDoc.exists) {
      return { success: false, message: 'الطلب غير موجود' };
    }

    const order = orderDoc.data() as Order;

    if (order.agentId !== agentId) {
      return { success: false, message: 'أنت لم تقبل هذا الطلب' };
    }

    const updateData: any = {
      status: 'delivered',
      deliveredAt: new Date(),
      proofTimestamp: new Date(),
      updatedAt: new Date(),
    };

    // رفع صورة الإثبات إن وجدت
    if (proofImageBuffer) {
      updateData.proofImage = await uploadImage(proofImageBuffer, 'orders/proof');
    }

    // حفظ موقع GPS
    if (latitude !== undefined && longitude !== undefined) {
      updateData.proofLocation = { latitude, longitude };
    }

    await orderRef.update(updateData);

    // إضافة عمولة المندوب
    await recordSettlement(
      agentId,
      orderId,
      order.agentCommission,
      'credit',
      'delivery_commission'
    );

    return { success: true, message: 'تم تسجيل التسليم بنجاح' };
  } catch (error) {
    console.error('Error submitting delivery proof:', error);
    return { success: false, message: 'حدث خطأ أثناء تسجيل التسليم' };
  }
}

/**
 * الحصول على تفاصيل الطلب
 */
export async function getOrderDetails(orderId: string): Promise<Order | null> {
  try {
    const doc = await adminDb.collection('orders').doc(orderId).get();
    if (!doc.exists) return null;

    const data = doc.data() as Order;
    return {
      ...data,
      createdAt: data.createdAt?.toDate?.() || new Date(),
      updatedAt: data.updatedAt?.toDate?.() || new Date(),
      expiresAt: data.expiresAt?.toDate?.() || undefined,
      acceptedAt: data.acceptedAt?.toDate?.() || undefined,
      deliveredAt: data.deliveredAt?.toDate?.() || undefined,
    };
  } catch (error) {
    console.error('Error getting order details:', error);
    return null;
  }
}

/**
 * الحصول على طلبات المندوب الحالية
 */
export async function getAgentCurrentOrders(agentId: string): Promise<Order[]> {
  try {
    const snapshot = await adminDb
      .collection('orders')
      .where('agentId', '==', agentId)
      .where('status', 'in', ['accepted', 'picked_up', 'in_transit'])
      .orderBy('createdAt', 'desc')
      .get();

    return snapshot.docs.map((doc) => {
      const data = doc.data() as Order;
      return {
        ...data,
        createdAt: data.createdAt?.toDate?.() || new Date(),
        updatedAt: data.updatedAt?.toDate?.() || new Date(),
      };
    });
  } catch (error) {
    console.error('Error getting agent current orders:', error);
    return [];
  }
}

/**
 * تسجيل عملية عهدة
 */
async function recordSettlement(
  agentId: string,
  orderId: string,
  amount: number,
  type: 'credit' | 'debit',
  reason: string
): Promise<void> {
  try {
    const settlement: Settlement = {
      id: `${orderId}-${Date.now()}`,
      agentId,
      orderId,
      amount,
      type,
      reason: reason as any,
      status: 'completed',
      createdAt: new Date(),
      completedAt: new Date(),
    };

    await adminDb.collection('settlements').doc(settlement.id).set(settlement);

    // تحديث رصيد المندوب
    const currentBalance = await getAgentBalance(agentId);
    const newBalance = type === 'credit' ? currentBalance + amount : currentBalance - amount;
    await updateAgentBalance(agentId, newBalance);
  } catch (error) {
    console.error('Error recording settlement:', error);
  }
}

async function getAgentBalance(agentId: string): Promise<number> {
  try {
    const doc = await adminDb.collection('agents').doc(agentId).get();
    return doc.data()?.balance || 0;
  } catch {
    return 0;
  }
}
