import { adminDb, adminAuth } from '../config/firebase.js';
import { Agent } from '../types/index.js';
import { uploadImage } from '../config/cloudinary.js';

/**
 * خدمة إدارة بيانات المندوبين
 */

/**
 * إنشاء حساب مندوب جديد
 */
export async function createAgent(
  phoneNumber: string,
  fullName: string,
  profileImageBuffer: Buffer,
  idImageBuffer: Buffer,
  vehicleType: string,
  area: string
): Promise<Agent> {
  try {
    // إنشاء حساب في Firebase Auth
    const userRecord = await adminAuth.createUser({
      phoneNumber: `+249${phoneNumber}`, // رقم السودان
      displayName: fullName,
    });

    // رفع الصور
    const profileImageUrl = await uploadImage(profileImageBuffer, 'agents/profile');
    const idImageUrl = await uploadImage(idImageBuffer, 'agents/id');

    // حفظ بيانات المندوب في Firestore
    const agentData: Agent = {
      id: userRecord.uid,
      phoneNumber,
      fullName,
      profileImage: profileImageUrl,
      idImage: idImageUrl,
      vehicleType: vehicleType as 'bike' | 'car' | 'motorcycle',
      area,
      status: 'pending', // ينتظر موافقة الإدارة
      balance: 0,
      totalOrders: 0,
      rating: 5,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await adminDb.collection('agents').doc(userRecord.uid).set(agentData);

    return agentData;
  } catch (error) {
    console.error('Error creating agent:', error);
    throw error;
  }
}

/**
 * الحصول على بيانات المندوب
 */
export async function getAgent(agentId: string): Promise<Agent | null> {
  try {
    const doc = await adminDb.collection('agents').doc(agentId).get();
    return doc.exists ? (doc.data() as Agent) : null;
  } catch (error) {
    console.error('Error getting agent:', error);
    return null;
  }
}

/**
 * تحديث حالة المندوب (متاح / غير متاح)
 */
export async function updateAgentStatus(
  agentId: string,
  status: 'available' | 'unavailable'
): Promise<void> {
  try {
    await adminDb.collection('agents').doc(agentId).update({
      currentStatus: status,
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Error updating agent status:', error);
    throw error;
  }
}

/**
 * تحديث موقع المندوب
 */
export async function updateAgentLocation(
  agentId: string,
  latitude: number,
  longitude: number
): Promise<void> {
  try {
    await adminDb.collection('agents').doc(agentId).update({
      latitude,
      longitude,
      lastLocationUpdate: new Date(),
    });
  } catch (error) {
    console.error('Error updating agent location:', error);
    throw error;
  }
}

/**
 * الحصول على رصيد المندوب
 */
export async function getAgentBalance(agentId: string): Promise<number> {
  try {
    const agent = await getAgent(agentId);
    return agent?.balance || 0;
  } catch (error) {
    console.error('Error getting agent balance:', error);
    return 0;
  }
}

/**
 * التحقق من أن المندوب يمكنه استقبال طلبات جديدة
 * - الحساب موثق (active)
 * - الرصيد لم يتجاوز الحد الأقصى
 * - لا توجد عهدات معلقة
 */
export async function canAgentAcceptOrders(agentId: string): Promise<boolean> {
  try {
    const agent = await getAgent(agentId);

    if (!agent) return false;
    if (agent.status !== 'active') return false;

    // الحد الأقصى للرصيد المسموح (مثلاً: 50,000 جنيه)
    const MAX_BALANCE = 50000;
    if (agent.balance > MAX_BALANCE) return false;

    // التحقق من عدم وجود طلبات معلقة
    const pendingOrders = await adminDb
      .collection('orders')
      .where('agentId', '==', agentId)
      .where('status', 'in', ['accepted', 'picked_up', 'in_transit'])
      .get();

    return pendingOrders.empty;
  } catch (error) {
    console.error('Error checking if agent can accept orders:', error);
    return false;
  }
}

/**
 * الحصول على عدد الطلبات اليوم
 */
export async function getAgentTodayOrdersCount(agentId: string): Promise<number> {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const snapshot = await adminDb
      .collection('orders')
      .where('agentId', '==', agentId)
      .where('createdAt', '>=', today)
      .where('createdAt', '<', tomorrow)
      .where('status', '==', 'delivered')
      .get();

    return snapshot.size;
  } catch (error) {
    console.error('Error getting agent today orders count:', error);
    return 0;
  }
}

/**
 * موافقة الإدارة على تفعيل حساب المندوب
 */
export async function approveAgent(agentId: string): Promise<void> {
  try {
    await adminDb.collection('agents').doc(agentId).update({
      status: 'active',
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Error approving agent:', error);
    throw error;
  }
}

/**
 * رفض أو إيقاف حساب المندوب
 */
export async function suspendAgent(agentId: string, reason: string): Promise<void> {
  try {
    await adminDb.collection('agents').doc(agentId).update({
      status: 'suspended',
      suspensionReason: reason,
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Error suspending agent:', error);
    throw error;
  }
}
