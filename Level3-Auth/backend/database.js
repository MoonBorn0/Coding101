const sqlite3 = require('sqlite3').verbose();

// Veritabanı dosyasına bağlanıyoruz (Level 3 için books.db kullanmaya devam edebiliriz)
const db = new sqlite3.Database('./books.db', (err) => {
  if (err) {
    console.error('Veritabanına bağlanılamadı:', err.message);
  } else {
    console.log('SQLite veritabanına başarıyla bağlanıldı (Level 3).');
    
    // 1. Books Tablosu
    const sqlCreateBooks = `
      CREATE TABLE IF NOT EXISTS books (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        author TEXT NOT NULL
      )
    `;
    db.run(sqlCreateBooks, (err) => {
      if (err) console.error('Books tablosu oluşturulurken hata:', err.message);
    });

    // 2. Users Tablosu (YENİ EKLENDİ)
    // Şifreleri (password) düz metin değil, bcrypt ile şifrelenmiş (hash) olarak tutacağız.
    const sqlCreateUsers = `
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
      )
    `;
    db.run(sqlCreateUsers, (err) => {
      if (err) console.error('Users tablosu oluşturulurken hata:', err.message);
      else console.log('Books ve Users tabloları hazır.');
    });
  }
});

module.exports = db;
