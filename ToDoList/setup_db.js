const { Client } = require('pg');
require('dotenv').config();

const client = new Client({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: 'postgres', // Varsayılan veritabanına bağlanıp yenisini oluşturacağız
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT
});

client.connect()
  .then(() => {
    console.log("Varsayılan veritabanına bağlanıldı, kodlama101 oluşturuluyor...");
    return client.query('CREATE DATABASE kodlama101');
  })
  .then(() => {
    console.log("✅ Veritabanı başarıyla oluşturuldu!");
    client.end();
  })
  .catch(e => {
    if (e.code === '42P04') { // 42P04: database already exists
        console.log("✅ Veritabanı zaten mevcut.");
    } else {
        console.error("Hata:", e);
    }
    client.end();
  });
