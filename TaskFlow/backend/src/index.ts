import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes';
import boardRoutes from './routes/boardRoutes';
import listRoutes from './routes/listRoutes';
import cardRoutes from './routes/cardRoutes';

// .env dosyasındaki ortam değişkenlerini yükler
dotenv.config();

// Express uygulamasını başlatır
const app = express();
const port = process.env.PORT || 3000;

// Farklı domainlerden (örn. frontend'den) gelen isteklere izin verir (CORS)
app.use(cors());

// Gelen JSON formatındaki istek gövdelerini ayrıştırmamızı (parse etmemizi) sağlar
app.use(express.json());

// Tanımladığımız router'ları ilgili yollara (endpoint'lere) bağlıyoruz
app.use('/auth', authRoutes);     // Kullanıcı kayıt ve giriş işlemleri
app.use('/boards', boardRoutes);  // Pano işlemleri
app.use('/lists', listRoutes);    // Liste işlemleri
app.use('/cards', cardRoutes);    // Kart işlemleri

// Sunucuyu belirtilen port üzerinden dinlemeye başlar
app.listen(port, () => {
  console.log(`Sunucu ${port} portunda çalışıyor`);
});
