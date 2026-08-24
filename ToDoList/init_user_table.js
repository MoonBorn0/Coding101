const db = require('./db');

const queryText = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL
);
`;

db.query(queryText)
  .then(() => {
    console.log("✅ 'users' tablosu başarıyla oluşturuldu.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ Tablo oluşturulurken hata:", err);
    process.exit(1);
  });
