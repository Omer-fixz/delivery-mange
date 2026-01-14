import { Router, Response } from 'express';
import { adminAuth } from '../config/firebase.js';
import { createAgent, getAgent, approveAgent } from '../services/agentService.js';
import { AuthRequest, verifyFirebaseToken } from '../middleware/auth.js';
import jwt from 'jsonwebtoken';

const router = Router();

/**
 * تسجيل مندوب جديد (الخطوة الأولى - التحقق من الهاتف)
 */
router.post('/register/phone', async (req: AuthRequest, res: Response) => {
  try {
    const { phoneNumber } = req.body;

    if (!phoneNumber) {
      res.status(400).json({ error: 'رقم الهاتف مطلوب' });
      return;
    }

    // إرسال OTP عبر Firebase
    // ملاحظة: في التطبيق الفعلي، يتم هذا من جانب العميل
    res.json({
      success: true,
      message: 'تم إرسال رمز التحقق',
      phoneNumber,
    });
  } catch (error) {
    res.status(500).json({ error: 'حدث خطأ' });
  }
});

/**
 * إكمال التسجيل (بعد التحقق من OTP)
 */
router.post('/register/complete', async (req: AuthRequest, res: Response) => {
  try {
    const {
      phoneNumber,
      fullName,
      profileImage,
      idImage,
      vehicleType,
      area,
      idToken,
    } = req.body;

    // التحقق من البيانات المطلوبة
    if (!phoneNumber || !fullName || !profileImage || !idImage || !vehicleType || !area) {
      res.status(400).json({ error: 'جميع الحقول مطلوبة' });
      return;
    }

    // التحقق من Firebase ID Token
    const decodedToken = await adminAuth.verifyIdToken(idToken);

    // تحويل الصور من Base64 إلى Buffer
    const profileImageBuffer = Buffer.from(profileImage, 'base64');
    const idImageBuffer = Buffer.from(idImage, 'base64');

    // إنشاء حساب المندوب
    const agent = await createAgent(
      phoneNumber,
      fullName,
      profileImageBuffer,
      idImageBuffer,
      vehicleType,
      area
    );

    // إنشاء JWT Token
    const token = jwt.sign(
      {
        userId: agent.id,
        phoneNumber: agent.phoneNumber,
        role: 'agent',
      },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    res.json({
      success: true,
      message: 'تم التسجيل بنجاح. ينتظر موافقة الإدارة',
      token,
      agent: {
        id: agent.id,
        fullName: agent.fullName,
        status: agent.status,
      },
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    res.status(500).json({
      error: error.message || 'حدث خطأ أثناء التسجيل',
    });
  }
});

/**
 * تسجيل الدخول
 */
router.post('/login', async (req: AuthRequest, res: Response) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      res.status(400).json({ error: 'Firebase ID Token مطلوب' });
      return;
    }

    // التحقق من Firebase ID Token
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    const agentId = decodedToken.uid;

    // الحصول على بيانات المندوب
    const agent = await getAgent(agentId);

    if (!agent) {
      res.status(404).json({ error: 'المندوب غير موجود' });
      return;
    }

    if (agent.status === 'pending') {
      res.status(403).json({
        error: 'حسابك قيد المراجعة. يرجى الانتظار لموافقة الإدارة',
      });
      return;
    }

    if (agent.status === 'suspended') {
      res.status(403).json({
        error: 'تم إيقاف حسابك',
      });
      return;
    }

    // إنشاء JWT Token
    const token = jwt.sign(
      {
        userId: agent.id,
        phoneNumber: agent.phoneNumber,
        role: 'agent',
      },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    res.json({
      success: true,
      message: 'تم تسجيل الدخول بنجاح',
      token,
      agent: {
        id: agent.id,
        fullName: agent.fullName,
        phoneNumber: agent.phoneNumber,
        status: agent.status,
        balance: agent.balance,
        totalOrders: agent.totalOrders,
        rating: agent.rating,
      },
    });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(401).json({
      error: 'فشل تسجيل الدخول',
    });
  }
});

/**
 * الحصول على بيانات المندوب الحالي
 */
router.get('/me', verifyFirebaseToken, async (req: AuthRequest, res: Response) => {
  try {
    const agent = await getAgent(req.userId!);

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

export default router;
