const sqlite3 = require('sqlite3').verbose();

// Veritabanı dosyasına bağlanıyoruz (Yoksa otomatik olarak 'books.db' adında bir dosya oluşturur)
const db = new sqlite3.Database('./books.db', (err) => {
  if (err) {
    console.error('Veritabanına bağlanılamadı:', err.message);
  } else {
    console.log('SQLite veritabanına başarıyla bağlanıldı.');
    
    // Uygulama ilk açıldığında 'books' tablosunu oluşturuyoruz (Eğer yoksa)
    const sqlCreateTable = `
      CREATE TABLE IF NOT EXISTS books (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        author TEXT NOT NULL
      )
    `;
    
    db.run(sqlCreateTable, (err) => {
      if (err) {
        console.error('Tablo oluşturulurken hata:', err.message);
      } else {
        console.log('Books tablosu hazır.');
      }
    });
  }
});

// Diğer dosyalarda kullanabilmek için dışarı aktarıyoruz
module.exports = db;
