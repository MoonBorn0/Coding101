const db = require('./db');

const queryText = `
CREATE TABLE IF NOT EXISTS todos (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  completed BOOLEAN DEFAULT false
);
`;

db.query(queryText)
  .then(() => {
    console.log("✅ 'todos' tablosu başarıyla oluşturuldu/kontrol edildi.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ Tablo oluşturulurken hata:", err);
    process.exit(1);
  });
