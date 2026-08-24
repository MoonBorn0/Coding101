const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(403).json({ error: 'Erişim reddedildi. Token bulunamadı.' });
  
  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // controller'da req.user.id olarak kullanacağız
    next();
  } catch (err) {
    res.status(401).json({ error: 'Geçersiz Token.' });
  }
};
