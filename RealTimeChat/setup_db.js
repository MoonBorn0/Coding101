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
    try {
      await client.query('CREATE DATABASE chat_db');
      console.log("✅ Veritabanı (chat_db) oluşturuldu.");
    } catch (e) {
      if (e.code === '42P04') console.log("✅ Veritabanı zaten mevcut.");
      else throw e;
    }
    await client.end();

    const dbClient = new Client({
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      database: 'chat_db',
      password: process.env.DB_PASSWORD,
      port: process.env.DB_PORT
    });
    await dbClient.connect();

    // 1. Users tablosu
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 2. Messages tablosu
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS messages (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log("✅ Tüm tablolar başarıyla oluşturuldu.");
    await dbClient.end();
  } catch (err) {
    console.error("❌ Kurulum hatası:", err);
  }
};

setup();
