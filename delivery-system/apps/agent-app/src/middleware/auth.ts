import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { adminAuth } from '../config/firebase.js';

export interface AuthRequest extends Request {
  userId?: string;
  userRole?: string;
  user?: any;
}

/**
 * التحقق من Firebase Token
 */
export async function verifyFirebaseToken(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = req.headers.authorization?.split('Bearer ')[1];

    if (!token) {
      res.status(401).json({ error: 'لا يوجد توكن' });
      return;
    }

    const decodedToken = await adminAuth.verifyIdToken(token);
    req.userId = decodedToken.uid;
    next();
  } catch (error) {
    res.status(401).json({ error: 'توكن غير صحيح' });
  }
}

/**
 * التحقق من JWT Token
 */
export function verifyJWT(req: AuthRequest, res: Response, next: NextFunction): void {
  try {
    const token = req.headers.authorization?.split('Bearer ')[1];

    if (!token) {
      res.status(401).json({ error: 'لا يوجد توكن' });
      return;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.userId = (decoded as any).userId;
    req.userRole = (decoded as any).role;
    next();
  } catch (error) {
    res.status(401).json({ error: 'توكن غير صحيح' });
  }
}

/**
 * التحقق من أن المستخدم مندوب
 */
export function requireAgent(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  if (req.userRole !== 'agent') {
    res.status(403).json({ error: 'صلاحيات غير كافية' });
    return;
  }
  next();
}

/**
 * التحقق من أن المستخدم مسؤول
 */
export function requireAdmin(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void {
  if (!['admin', 'dispatcher', 'accountant'].includes(req.userRole || '')) {
    res.status(403).json({ error: 'صلاحيات غير كافية' });
    return;
  }
  next();
}
