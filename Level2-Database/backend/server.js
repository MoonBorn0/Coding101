const express = require('express');
const cors = require('cors');

// Tanımladığımız Route dosyasını içe aktarıyoruz
const bookRoutes = require('./routes/bookRoutes');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Tüm /api/books isteklerini bookRoutes dosyasına yönlendiriyoruz
app.use('/api/books', bookRoutes);

app.listen(PORT, () => {
  console.log(`Backend sunucusu çalışıyor: http://localhost:${PORT}`);
});
