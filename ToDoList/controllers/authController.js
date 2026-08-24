const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

// POST /auth/register - Kullanıcı Kayıt
const register = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Kullanıcı adı ve şifre zorunludur.' });
    }

    // Şifreyi şifreleme (hashing) - 10 salt rounds kullanıyoruz
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Veritabanına kaydet
    const newUser = await userModel.createUser(username, passwordHash);

    res.status(201).json({
      message: 'Kullanıcı başarıyla oluşturuldu!',
      user: newUser
    });
  } catch (err) {
    if (err.code === '23505') { // PostgreSQL 'Unique' hatası (aynı kullanıcı adından var)
      return res.status(400).json({ error: 'Bu kullanıcı adı zaten alınmış.' });
    }
    console.error("Kayıt hatası:", err.message);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

// POST /auth/login - Kullanıcı Girişi
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Kullanıcıyı veritabanında ara
    const user = await userModel.getUserByUsername(username);
    if (!user) {
      return res.status(400).json({ error: 'Kullanıcı adı veya şifre hatalı.' });
    }

    // Gelen şifre ile veritabanındaki şifrelenmiş (hash'li) şifreyi karşılaştır
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ error: 'Kullanıcı adı veya şifre hatalı.' });
    }

    // Şifreler eşleşti! Kullanıcıya dijital kimlik (JWT) verelim.
    const token = jwt.sign(
      { id: user.id, username: user.username }, // Token'ın içindeki veriler (Payload)
      process.env.JWT_SECRET,                   // Bizim gizli anahtarımız
      { expiresIn: '1h' }                       // Token 1 saat geçerli olsun
    );

    res.json({
      message: 'Giriş başarılı!',
      token: token
    });
  } catch (err) {
    console.error("Giriş hatası:", err.message);
    res.status(500).json({ error: 'Sunucu hatası' });
  }
};

module.exports = {
  register,
  login
};
