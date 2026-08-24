const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Yüklenen dosyaların dışarıya (tarayıcıya) açılması için 'static' klasör ayarı!
// Böylece http://localhost:3000/uploads/profiles/123.jpg yazıldığında fotoğraf direkt açılır.
// Normalde backend klasörlerinin içini göremeyiz, ama 'express.static' ile bu izni veriyoruz.
app.use('/uploads', express.static('uploads'));

app.use(cors());
app.use(express.json());

// Rotaları içeri aktar
const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');
const likeRoutes = require('./routes/likeRoutes');
const commentRoutes = require('./routes/commentRoutes');

const verifyToken = require('./middlewares/authMiddleware');

// Herkese Açık Alan (Giriş/Kayıt - Resim Yükleme var)
app.use('/auth', authRoutes);

// Korumalı Alanlar (verifyToken ile korunuyor)
app.use('/posts', verifyToken, postRoutes);
app.use('/likes', verifyToken, likeRoutes);
app.use('/comments', verifyToken, commentRoutes);

app.get('/', (req, res) => {
  res.send('Sosyal Medya API - Aktif!');
});

app.listen(port, () => {
  console.log(`🚀 Sosyal Medya Sunucusu http://localhost:${port} adresinde aktif!`);
});
