import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// Express'in Request nesnesini genişleterek, token içerisindeki kullanıcı verilerini (userId, email, role) req.user içine koyabilmek için TypeScript arayüzü (interface) oluşturuyoruz.
export interface AuthRequest extends Request {
  user?: { userId: number; email: string; role: string };
}

// Kimlik doğrulama middleware'i: Herhangi bir korumalı işlem öncesinde çalışır.
// Tüm giriş yapmış kullanıcılar için (Müşteri veya Admin) token'ı doğrular.
export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  // HTTP İstek başlığından (Headers) Authorization verisini alıyoruz (Format: "Bearer <TOKEN>")
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  // Token yoksa 401 Unauthorized hatası dönüyoruz
  if (!token) {
    res.status(401).json({ error: 'Erişim reddedildi, token bulunamadı.' });
    return;
  }

  // Token'ın geçerliliğini ve süresini kontrol ediyoruz (Verify)
  jwt.verify(token, process.env.JWT_SECRET || 'secret', (err: any, user: any) => {
    if (err) {
      // Token hatalı veya süresi geçmişse 403 Forbidden hatası dönüyoruz
      res.status(403).json({ error: 'Geçersiz token.' });
      return;
    }
    // Token geçerliyse içindeki kullanıcı verisini req nesnesine ekliyoruz ki sonraki controller'lar kullanabilsin
    req.user = user;
    next(); // İşlemin başarılı olduğunu ve bir sonraki adıma (controller'a) geçilebileceğini belirtir
  });
};

// Yetkilendirme middleware'i: Sadece Admin yetkisi gerektiren işlemler (Örn: Ürün silme) için çalışır.
// Bu middleware çalışmadan önce authenticateToken'ın çalışıp req.user'ı doldurmuş olması gereklidir.
export const requireAdmin = (req: AuthRequest, res: Response, next: NextFunction): void => {
  // Kullanıcının rolü ADMIN değilse işlemi engelliyoruz
  if (req.user?.role !== 'ADMIN') {
    res.status(403).json({ error: 'Bu işlem için admin yetkisi gereklidir.' });
    return;
  }
  next(); // Kullanıcı adminse işleme devam etmesine izin verilir
};
