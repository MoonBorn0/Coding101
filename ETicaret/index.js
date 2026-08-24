const express = require('express');
const cors = require('cors'); // Frontend ile haberleşmek için gerekli izin paketi
const app = express();
const port = process.env.PORT || 3000;

app.use(cors()); // Her domain'den gelen isteklere (Örn: HTML dosyamıza) izin ver
app.use(express.json());

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const cartRoutes = require('./routes/cartRoutes');
const verifyToken = require('./middlewares/authMiddleware');

app.use('/auth', authRoutes);
app.use('/products', productRoutes); // Ürünlere herkes bakabilir (Token gerekmez)
app.use('/cart', verifyToken, cartRoutes); // Sepet sadece giriş yapanlara açıktır (Token GEREKİR)

app.get('/', (req, res) => res.send('E-Ticaret API Başarıyla Çalışıyor!'));

app.listen(port, () => console.log(`🚀 E-Ticaret Sunucusu http://localhost:${port} adresinde aktif!`));
