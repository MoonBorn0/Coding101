const { Pool } = require('pg');
require('dotenv').config();

// PostgreSQL bağlantı ayarlarımız .env dosyasından çekiliyor
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});

// Bağlantıyı test edelim
pool.connect((err, client, release) => {
  if (err) {
    return console.error('❌ Veritabanına bağlanılamadı. Lütfen .env ayarlarınızı ve PostgreSQL hizmetini kontrol edin.', err.stack);
  }
  console.log('✅ PostgreSQL veritabanına başarıyla bağlanıldı!');
  release(); // Test bağlantısını geri havuza bırak
});

module.exports = {
  query: (text, params) => pool.query(text, params),
};
