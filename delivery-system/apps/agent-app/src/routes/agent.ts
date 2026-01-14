import { Router, Response } from 'express';
import {
  getAgent,
  updateAgentStatus,
  updateAgentLocation,
  getAgentTodayOrdersCount,
} from '../services/agentService.js';
import { getAgentSettlements, getAgentSettlementSummary } from '../services/settlementService.js';
import { AuthRequest, verifyJWT, requireAgent } from '../middleware/auth.js';

const router = Router();

// تطبيق middleware التحقق على جميع الطلبات
router.use(verifyJWT, requireAgent);

/**
 * الحصول على بيانات المندوب
 */
router.get('/profile', async (req: AuthRequest, res: Response) => {
  try {
    const agentId = req.userId!;
    const agent = await getAgent(agentId);

    if (!agent) {
      res.status(404).json({ error: 'المندوب غير موجود' });
      return;
    }

    res.json({
      success: true,
      agent,
    });
  } catch (error) {
    res.status(500).json({ error: 'حدث خطأ' });
  }
});

/**
 * تحديث حالة المندوب (متاح / غير متاح)
 */
router.put('/status', async (req: AuthRequest, res: Response) => {
  try {
    const { status } = req.body;
    const agentId = req.userId!;

    if (!['available', 'unavailable'].includes(status)) {
      res.status(400).json({ error: 'حالة غير صحيحة' });
      return;
    }

    await updateAgentStatus(agentId, status);

    res.json({
      success: true,
      message: 'تم تحديث الحالة',
    });
  } catch (error) {
    res.status(500).json({ error: 'حدث خطأ' });
  }
});

/**
 * تحديث موقع المندوب (GPS)
 */
router.put('/location', async (req: AuthRequest, res: Response) => {
  try {
    const { latitude, longitude } = req.body;
    const agentId = req.userId!;

    if (latitude === undefined || longitude === undefined) {
      res.status(400).json({ error: 'الموقع مطلوب' });
      return;
    }

    await updateAgentLocation(agentId, latitude, longitude);

    res.json({
      success: true,
      message: 'تم تحديث الموقع',
    });
  } catch (error) {
    res.status(500).json({ error: 'حدث خطأ' });
  }
});

/**
 * الحصول على ملخص الرصيد
 */
router.get('/balance/summary', async (req: AuthRequest, res: Response) => {
  try {
    const agentId = req.userId!;

    const summary = await getAgentSettlementSummary(agentId);

    res.json({
      success: true,
      summary,
    });
  } catch (error) {
    res.status(500).json({ error: 'حدث خطأ' });
  }
});

/**
 * الحصول على سجل العهدات
 */
router.get('/settlements', async (req: AuthRequest, res: Response) => {
  try {
    const agentId = req.userId!;
    const limit = parseInt(req.query.limit as string) || 50;

    const settlements = await getAgentSettlements(agentId, limit);

    res.json({
      success: true,
      settlements,
    });
  } catch (error) {
    res.status(500).json({ error: 'حدث خطأ' });
  }
});

/**
 * الحصول على عدد الطلبات اليوم
 */
router.get('/stats/today', async (req: AuthRequest, res: Response) => {
  try {
    const agentId = req.userId!;

    const todayOrdersCount = await getAgentTodayOrdersCount(agentId);

    res.json({
      success: true,
      todayOrdersCount,
    });
  } catch (error) {
    res.status(500).json({ error: 'حدث خطأ' });
  }
});

export default router;
