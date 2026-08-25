const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database');
const { SECRET_KEY } = require('../middleware/authMiddleware');

// KULLANICI KAYIT OLMA (REGISTER)
const registerUser = async (req, res) => {
  const { username, password } = req.body;

  try {
    // 1. Şifreyi bcrypt ile şifreliyoruz (Salt level: 10)
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // 2. Veritabanına şifrelenmiş (hash'lenmiş) halini kaydediyoruz
    const sql = "INSERT INTO users (username, password) VALUES (?, ?)";
    db.run(sql, [username, hashedPassword], function(err) {
      if (err) {
        return res.status(400).json({ message: "Bu kullanıcı adı zaten alınmış olabilir." });
      }
      res.status(201).json({ message: "Kayıt başarılı! Şimdi giriş yapabilirsiniz." });
    });
  } catch (error) {
    res.status(500).json({ error: "Sunucu hatası" });
  }
};

// KULLANICI GİRİŞ YAPMA (LOGIN)
const loginUser = (req, res) => {
  const { username, password } = req.body;

  const sql = "SELECT * FROM users WHERE username = ?";
  db.get(sql, [username], async (err, user) => {
    if (err) return res.status(500).json({ error: "Sunucu hatası" });
    
    // 1. Kullanıcı var mı kontrol et
    if (!user) {
      return res.status(401).json({ message: "Kullanıcı bulunamadı!" });
    }

    // 2. Şifre eşleşiyor mu kontrol et (Kullanıcının girdiği düz şifre ile veritabanındaki şifrelenmiş hali karşılaştırılır)
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Hatalı şifre!" });
    }

    // 3. Şifre doğruysa, kullanıcıya dijital kimlik (JWT Token) ver
    // Token içine kullanıcının ID'sini ve ismini gömüyoruz. Geçerlilik süresini 1 saat (1h) yapıyoruz.
    const token = jwt.sign({ id: user.id, username: user.username }, SECRET_KEY, { expiresIn: '1h' });

    res.json({ message: "Giriş başarılı", token: token, username: user.username });
  });
};

module.exports = {
  registerUser,
  loginUser
};
