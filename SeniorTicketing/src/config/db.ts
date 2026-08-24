import { Pool } from 'pg';
import dotenv from 'dotenv';
import logger from './logger';

dotenv.config();

// Pool: Veritabanına aynı anda yüzlerce bağlantı gelmesini kaldırabilen havuz sistemi
export const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: Number(process.env.DB_PORT),
});

// Veritabanı beklenmeyen bir hata verirse sistemi çökertmek yerine Logger ile kayıt altına al
pool.on('error', (err) => {
  logger.error(`Beklenmeyen veritabanı hatası: ${err.message}`);
});
