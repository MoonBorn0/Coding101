const express = require('express');
const app = express();
// Port bilgisini artık güvenlik için .env dosyasından alıyoruz
const port = process.env.PORT || 3000;

const cors = require('cors');

// CORS izni (Frontend'in API'ye erişebilmesi için)
app.use(cors());
// İleride POST isteklerinde JSON verilerini okuyabilmemiz için gerekli olan Middleware
app.use(express.json());

// Yönlendirme (Route) ve Güvenlik dosyalarımızı içeri aktarıyoruz
const todoRoutes = require('./routes/todoRoutes');
const authRoutes = require('./routes/authRoutes');
const verifyToken = require('./middlewares/authMiddleware'); // Güvenlik görevlimiz

// '/auth' ile başlayan istekleri (register, login) authRoutes'a yönlendir (Herkese Açık)
app.use('/auth', authRoutes);

// '/todos' ile başlayan istekleri todoRoutes'a yönlendir (KORUMALI ALAN)
// Araya 'verifyToken' (Güvenlik görevlisi) koyduk. Biletsiz (Tokensız) kimse geçemez!
app.use('/todos', verifyToken, todoRoutes);

// Ana dizine (/) gelen GET isteklerini karşılayan endpoint
app.get('/', (req, res) => {
  res.send('Merhaba Dünya! Uygulamamız artık hem MVC mimarili hem de Güvenli.');
});

// Sunucumuzu belirtilen port üzerinden dinlemeye başlıyoruz
app.listen(port, () => {
  console.log(`🚀 Sunucu http://localhost:${port} adresinde ayağa kalktı!`);
});
