import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes';
import categoryRoutes from './routes/categoryRoutes';
import productRoutes from './routes/productRoutes';
import orderRoutes from './routes/orderRoutes';
import dashboardRoutes from './routes/dashboardRoutes';

// Çevresel değişkenleri (.env dosyası) yükleyerek process.env üzerinden erişilebilir hale getiriyoruz
dotenv.config();

// Express uygulamasını başlatıyoruz
const app = express();
// Ortam değişkenlerinde PORT yoksa varsayılan olarak 3000'i kullan
const port = process.env.PORT || 3000;

// CORS (Cross-Origin Resource Sharing) ayarı: Farklı domain veya portlardan gelen isteklere (örneğin frontend'in 5173 portundan gelmesi) izin verir
app.use(cors());
// Gelen HTTP isteklerinin gövdesindeki (body) JSON verilerini ayrıştırmak (parse) için middleware
app.use(express.json());

// Yüklenen ürün resimlerinin dışarıdan erişilebilir (sunulabilir) olması için 'uploads' klasörünü statik klasör olarak tanımlıyoruz
app.use('/uploads', express.static('uploads'));

// API Rota tanımlamaları - İlgili endpoint'leri (Örn: /auth/login) çalıştırır
app.use('/auth', authRoutes); // Kimlik doğrulama işlemleri (Kayıt, Giriş)
app.use('/categories', categoryRoutes); // Kategori işlemleri (CRUD)
app.use('/products', productRoutes); // Ürün işlemleri (CRUD)
app.use('/orders', orderRoutes); // Sipariş işlemleri
app.use('/dashboard', dashboardRoutes); // Admin analitik verileri

// Sunucuyu belirtilen port üzerinden dinlemeye başlıyoruz
app.listen(port, () => {
  console.log(`E-Ticaret Backend ${port} portunda çalışıyor`);
});
