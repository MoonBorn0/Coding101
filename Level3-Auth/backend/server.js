const express = require('express');
const cors = require('cors');

const bookRoutes = require('./routes/bookRoutes');
const authRoutes = require('./routes/authRoutes'); // Auth Rotalarını ekledik

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Yeni eklenen Auth rotaları
app.use('/api/auth', authRoutes);

// Kitap rotaları
app.use('/api/books', bookRoutes);

app.listen(PORT, () => {
  console.log(`Backend sunucusu çalışıyor: http://localhost:${PORT}`);
});
