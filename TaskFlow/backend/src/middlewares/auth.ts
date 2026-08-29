import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Express Request nesnesine, giriş yapmış kullanıcının bilgilerini (user) eklemek için arayüz genişletmesi yapıyoruz.
export interface AuthRequest extends Request {
  user?: { userId: number; email: string };
}

// Bu middleware, sadece giriş yapmış (token'ı olan) kullanıcıların erişebilmesi gereken yolları (route) korur.
export const authenticateToken = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): void => {
  // İstek başlıklarından (headers) 'Authorization' kısmını alırız. Format: "Bearer <TOKEN>"
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  // Token yoksa 401 (Yetkisiz Erişim) hatası döneriz.
  if (!token) {
    res.status(401).json({ error: 'Erişim reddedildi, token bulunamadı.' });
    return;
  }

  // Token'ın geçerli olup olmadığını doğrularız.
  jwt.verify(token, process.env.JWT_SECRET || 'secret', (err: any, user: any) => {
    if (err) {
      // Token geçersizse veya süresi dolmuşsa 403 (Yasaklı Erişim) hatası döneriz.
      res.status(403).json({ error: 'Geçersiz token.' });
      return;
    }
    // Token geçerliyse, çözülen (decode) kullanıcı bilgisini isteğe ekleyip bir sonraki fonksiyona/route'a geçeriz.
    req.user = user;
    next();
  });
};
