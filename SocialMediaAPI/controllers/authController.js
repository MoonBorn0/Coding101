const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

const register = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Kullanıcı adı ve şifre zorunludur.' });

    // Eğer kullanıcı 'profile_image' adında bir dosya yüklediyse yolunu alalım
    let profileImageUrl = '/uploads/profiles/default.png'; // Varsayılan resim
    if (req.file) {
      // Windows'taki ters slash'leri (\\) normal slash'e (/) çeviriyoruz ki web tarayıcıları okuyabilsin
      profileImageUrl = '/' + req.file.path.replace(/\\/g, '/');
    }
    
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    
    const newUser = await userModel.createUser(username, hash, profileImageUrl);
    res.status(201).json({ message: 'Kayıt başarılı', user: newUser });
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Bu kullanıcı adı zaten alınmış.' });
    console.error(err);
    res.status(500).json({ error: 'Kayıt hatası' });
  }
};

const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await userModel.getUserByUsername(username);
    if (!user) return res.status(400).json({ error: 'Kullanıcı adı veya şifre hatalı' });
    
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(400).json({ error: 'Kullanıcı adı veya şifre hatalı' });
    
    const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '7d' });
    
    // Giriş yapana sadece Token'ı değil, profil fotoğrafı yolunu da verelim (İleride Frontend'de göstermek için)
    res.json({ 
      message: 'Giriş başarılı', 
      token, 
      user: { id: user.id, username: user.username, profile_image_url: user.profile_image_url } 
    });
  } catch (err) {
    res.status(500).json({ error: 'Giriş hatası' });
  }
};

module.exports = { register, login };
