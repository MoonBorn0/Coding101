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
      await client.query('CREATE DATABASE social_db');
      console.log("✅ Veritabanı (social_db) oluşturuldu.");
    } catch (e) {
      if (e.code === '42P04') console.log("✅ Veritabanı zaten mevcut.");
      else throw e;
    }
    await client.end();

    const dbClient = new Client({
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      database: 'social_db',
      password: process.env.DB_PASSWORD,
      port: process.env.DB_PORT
    });
    await dbClient.connect();

    // 1. Users
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        profile_image_url VARCHAR(255) DEFAULT '/uploads/profiles/default.png',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 2. Posts
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS posts (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        content TEXT NOT NULL,
        image_url VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 3. Comments (One-to-Many)
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS comments (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
        content TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 4. Likes (Many-to-Many)
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS likes (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(user_id, post_id)
      )
    `);

    console.log("✅ Tüm tablolar başarıyla oluşturuldu.");
    await dbClient.end();
  } catch (err) {
    console.error("❌ Kurulum hatası:", err);
  }
};

setup();
