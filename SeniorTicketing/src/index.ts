import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import logger from './config/logger';
import ticketRoutes from './api/routes/ticket.routes';
import { errorHandler } from './middlewares/error.middleware';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// Statik dosyaları (Frontend HTML/CSS/JS) dışa açıyoruz
app.use(express.static(path.join(process.cwd(), 'public')));

// Dış dünyaya açılan (API) Rotalarımız
app.use('/api/tickets', ticketRoutes);

app.get('/', (req, res) => {
  res.send('Senior Ticketing API is running!');
});

// En Sona Eklenen Merkezi Hata Yakalayıcı (Tüm uygulamanın can damarı)
app.use(errorHandler);

app.listen(port, () => {
  logger.info(`🚀 Kurumsal Biletleme Sunucusu http://localhost:${port} adresinde aktif!`);
});
