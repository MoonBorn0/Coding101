const jwt = require('jsonwebtoken');

const verifyToken = (req, res, next) => {
  // Token genelde istek başlıklarında (headers) 'Authorization: Bearer <token>' şeklinde gönderilir
  const authHeader = req.headers['authorization'];
  
  if (!authHeader) {
    return res.status(403).json({ error: 'Erişim reddedildi. Token bulunamadı. Lütfen giriş yapın.' });
  }

  // "Bearer " kelimesini kesip sadece token'i alıyoruz
  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(403).json({ error: 'Token formatı hatalı.' });
  }

  try {
    // Token'ın geçerliliğini ve kimin ürettiğini (kendi gizli anahtarımızla) kontrol ediyoruz
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Doğrulanan kullanıcı bilgilerini (içindeki id, username vs.) isteğe (req) ekliyoruz
    req.user = decoded;
    
    // İzin verildi! Sıradaki fonksiyona (controller) geçebilirsin
    next(); 
  } catch (err) {
    return res.status(401).json({ error: 'Geçersiz veya süresi dolmuş Token.' });
  }
};

module.exports = verifyToken;
