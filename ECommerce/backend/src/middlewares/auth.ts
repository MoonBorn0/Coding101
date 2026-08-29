import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthRequest extends Request {
  user?: { userId: number; email: string; role: string };
}

// Tüm giriş yapmış kullanıcılar için (Müşteri veya Admin)
export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    res.status(401).json({ error: 'Erişim reddedildi, token bulunamadı.' });
    return;
  }

  jwt.verify(token, process.env.JWT_SECRET || 'secret', (err: any, user: any) => {
    if (err) {
      res.status(403).json({ error: 'Geçersiz token.' });
      return;
    }
    req.user = user;
    next();
  });
};

// Sadece Admin yetkisi gerektiren işlemler için
export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction): void => {
  if (req.user?.role !== 'ADMIN') {
    res.status(403).json({ error: 'Bu işlem için admin yetkisi gereklidir.' });
    return;
  }
  next();
};
