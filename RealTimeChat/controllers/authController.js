const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');

const register = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Kullanıcı adı ve şifre zorunlu' });

    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    
    const newUser = await userModel.createUser(username, hash);
    res.status(201).json({ message: 'Kayıt başarılı', user: newUser });
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Kullanıcı adı alınmış.' });
    res.status(500).json({ error: 'Kayıt hatası' });
  }
};

const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await userModel.getUserByUsername(username);
    if (!user) return res.status(400).json({ error: 'Hatalı giriş' });
    
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) return res.status(400).json({ error: 'Hatalı giriş' });
    
    const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ message: 'Giriş başarılı', token, username: user.username });
  } catch (err) {
    res.status(500).json({ error: 'Giriş hatası' });
  }
};

module.exports = { register, login };
