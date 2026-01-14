import { Router, Response } from 'express';
import {
  getAvailableOrders,
  acceptOrder,
  rejectOrder,
  updateOrderStatus,
  submitDeliveryProof,
  getOrderDetails,
  getAgentCurrentOrders,
} from '../services/orderService.js';
import { getAgent } from '../services/agentService.js';
import { AuthRequest, verifyJWT, requireAgent } from '../middleware/auth.js';

const router = Router();

// تطبيق middleware التحقق على جميع الطلبات
router.use(verifyJWT, requireAgent);

/**
 * الحصول على الطلبات المتاحة
 */
router.get('/available', async (req: AuthRequest, res: Response) => {
  try {
    const agent = await getAgent(req.userId!);

    if (!agent) {
      res.status(404).json({ error: 'المندوب غير موجود' });
      return;
    }

    const orders = await getAvailableOrders(agent.area);

    res.json({
      success: true,
      orders,
    });
  } catch (error) {
    res.status(500).json({ error: 'حدث خطأ' });
  }
});

/**
 * قبول طلب
 */
router.post('/:orderId/accept', async (req: AuthRequest, res: Response) => {
  try {
    const { orderId } = req.params;
    const agentId = req.userId!;

    const result = await acceptOrder(orderId, agentId);

    if (!result.success) {
      res.status(400).json({ error: result.message });
      return;
    }

    res.json({
      success: true,
      message: result.message,
      order: result.order,
    });
  } catch (error) {
    res.status(500).json({ error: 'حدث خطأ' });
  }
});

/**
 * رفض طلب
 */
router.post('/:orderId/reject', async (req: AuthRequest, res: Response) => {
  try {
    const { orderId } = req.params;

    await rejectOrder(orderId);

    res.json({
      success: true,
      message: 'تم رفض الطلب',
    });
  } catch (error) {
    res.status(500).json({ error: 'حدث خطأ' });
  }
});

/**
 * تحديث حالة الطلب
 */
router.put('/:orderId/status', async (req: AuthRequest, res: Response) => {
  try {
    const { orderId } = req.params;
    const { status } = req.body;
    const agentId = req.userId!;

    if (!['picked_up', 'in_transit', 'delivered'].includes(status)) {
      res.status(400).json({ error: 'حالة غير صحيحة' });
      return;
    }

    const result = await updateOrderStatus(orderId, status, agentId);

    if (!result.success) {
      res.status(400).json({ error: result.message });
      return;
    }

    res.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    res.status(500).json({ error: 'حدث خطأ' });
  }
});

/**
 * إثبات التسليم
 */
router.post('/:orderId/proof', async (req: AuthRequest, res: Response) => {
  try {
    const { orderId } = req.params;
    const { proofImage, latitude, longitude } = req.body;
    const agentId = req.userId!;

    let proofImageBuffer: Buffer | undefined;
    if (proofImage) {
      proofImageBuffer = Buffer.from(proofImage, 'base64');
    }

    const result = await submitDeliveryProof(
      orderId,
      agentId,
      proofImageBuffer,
      latitude,
      longitude
    );

    if (!result.success) {
      res.status(400).json({ error: result.message });
      return;
    }

    res.json({
      success: true,
      message: result.message,
    });
  } catch (error) {
    res.status(500).json({ error: 'حدث خطأ' });
  }
});

/**
 * الحصول على تفاصيل الطلب
 */
router.get('/:orderId', async (req: AuthRequest, res: Response) => {
  try {
    const { orderId } = req.params;

    const order = await getOrderDetails(orderId);

    if (!order) {
      res.status(404).json({ error: 'الطلب غير موجود' });
      return;
    }

    res.json({
      success: true,
      order,
    });
  } catch (error) {
    res.status(500).json({ error: 'حدث خطأ' });
  }
});

/**
 * الحصول على الطلبات الحالية للمندوب
 */
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const agentId = req.userId!;

    const orders = await getAgentCurrentOrders(agentId);

    res.json({
      success: true,
      orders,
    });
  } catch (error) {
    res.status(500).json({ error: 'حدث خطأ' });
  }
});

export default router;
