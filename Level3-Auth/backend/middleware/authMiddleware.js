const jwt = require('jsonwebtoken');

// Token şifrelemek için gizli bir anahtar (Gerçek projelerde .env dosyasında saklanır)
const SECRET_KEY = "benim_cok_gizli_anahtarim_123";

// Bu bir Middleware (Ara katman). Gelen istekleri araya girip kontrol eder.
const verifyToken = (req, res, next) => {
  // İstek başlığından (Headers) Authorization kısmını alıyoruz (Örn: "Bearer <token_string>")
  const authHeader = req.headers['authorization'];
  
  // Eğer başlık yoksa yetkisiz (403) hatası döndür
  if (!authHeader) {
    return res.status(403).json({ message: "Erişim engellendi, Token eksik!" });
  }

  // "Bearer " kelimesini atıp sadece token string'ini alıyoruz
  const token = authHeader.split(' ')[1];

  // Token geçerli mi diye kontrol ediyoruz
  jwt.verify(token, SECRET_KEY, (err, decoded) => {
    if (err) {
      return res.status(401).json({ message: "Geçersiz veya süresi dolmuş Token!" });
    }
    
    // Token geçerliyse, şifresi çözülmüş bilgileri (decoded) req içine koyuyoruz
    // Böylece sonraki Controller fonksiyonları hangi kullanıcının işlem yaptığını bilebilir.
    req.user = decoded;
    
    // next() diyerek isteğin yoluna (Controller'a) devam etmesine izin veriyoruz
    next(); 
  });
};

module.exports = { verifyToken, SECRET_KEY };
