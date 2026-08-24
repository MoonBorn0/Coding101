const { Client } = require('pg');
require('dotenv').config();

const setup = async () => {
  const client = new Client({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: 'postgres',
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT
  });

  try {
    await client.connect();
    // Veritabanı oluşturma
    try {
      await client.query('CREATE DATABASE eticaret_db');
      console.log("✅ Veritabanı (eticaret_db) oluşturuldu.");
    } catch (e) {
      if (e.code === '42P04') {
        console.log("✅ Veritabanı zaten mevcut.");
      } else {
        throw e;
      }
    }
    await client.end();

    // Yeni oluşturulan veritabanına bağlanıp tabloları kurma
    const dbClient = new Client({
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      database: 'eticaret_db',
      password: process.env.DB_PASSWORD,
      port: process.env.DB_PORT
    });
    await dbClient.connect();

    // Users tablosu
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL
      )
    `);

    // Products tablosu
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price DECIMAL(10,2) NOT NULL,
        stock INTEGER DEFAULT 0
      )
    `);

    // Cart tablosu (user_id ve product_id ilişkileriyle)
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS cart (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id),
        product_id INTEGER REFERENCES products(id),
        quantity INTEGER DEFAULT 1
      )
    `);

    // Varsayılan ürünleri ekleme
    const { rowCount } = await dbClient.query('SELECT * FROM products');
    if (rowCount === 0) {
      await dbClient.query(`
        INSERT INTO products (name, description, price, stock) VALUES 
        ('Oyuncu Laptop', '16GB RAM, RTX 4060 Ekran Kartlı Güçlü Laptop', 35000.00, 10),
        ('Akıllı Telefon', 'Yüksek çözünürlüklü kameralı yeni nesil akıllı telefon', 42000.00, 25),
        ('Kablosuz Kulaklık', 'Gürültü engelleyici özellikli kulak üstü bluetooth kulaklık', 2500.00, 50)
      `);
      console.log("💻 Teknolojik ürünler veritabanına eklendi.");
    }

    console.log("✅ Tüm tablolar başarıyla oluşturuldu.");
    await dbClient.end();
  } catch (err) {
    console.error("❌ Kurulum hatası:", err);
  }
};

setup();
