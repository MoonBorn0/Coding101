import { Client } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const setup = async () => {
  const client = new Client({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: 'postgres',
    password: process.env.DB_PASSWORD,
    port: Number(process.env.DB_PORT)
  });

  try {
    await client.connect();
    try {
      await client.query('CREATE DATABASE senior_ticketing_db');
      console.log("✅ Veritabanı (senior_ticketing_db) oluşturuldu.");
    } catch (e: any) {
      if (e.code === '42P04') console.log("✅ Veritabanı zaten mevcut.");
      else throw e;
    }
    await client.end();

    const dbClient = new Client({
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      database: 'senior_ticketing_db',
      password: process.env.DB_PASSWORD,
      port: Number(process.env.DB_PORT)
    });
    await dbClient.connect();

    // 1. Etkinlikler Tablosu (Bilet satış limitini kontrol etmek için CHECK eklendi)
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS events (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        total_tickets INTEGER NOT NULL,
        available_tickets INTEGER NOT NULL CHECK (available_tickets >= 0),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // 2. Satılan Biletler Tablosu
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS tickets (
        id SERIAL PRIMARY KEY,
        event_id INTEGER REFERENCES events(id) ON DELETE CASCADE,
        user_id INTEGER NOT NULL,
        purchase_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Örnek bir etkinlik ekleyelim (Eğer yoksa)
    const eventCheck = await dbClient.query('SELECT * FROM events LIMIT 1');
    if (eventCheck.rows.length === 0) {
      await dbClient.query(`
        INSERT INTO events (name, total_tickets, available_tickets) 
        VALUES ('Tarkan Konseri 2026', 100, 100)
      `);
      console.log("✅ Örnek etkinlik (Tarkan Konseri 2026 - 100 Bilet) eklendi.");
    }

    console.log("✅ Tüm tablolar başarıyla oluşturuldu.");
    await dbClient.end();
  } catch (err) {
    console.error("❌ Kurulum hatası:", err);
  }
};

setup();
