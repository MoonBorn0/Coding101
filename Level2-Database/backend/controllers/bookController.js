// Veritabanı bağlantımızı içe aktarıyoruz
const db = require('../database');

// Tüm kitapları getiren Controller fonksiyonu
const getAllBooks = (req, res) => {
  const sql = "SELECT * FROM books";
  
  db.all(sql, [], (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    // Gelen verileri (rows) JSON olarak frontend'e gönderiyoruz
    res.json(rows);
  });
};

// Yeni kitap ekleyen Controller fonksiyonu
const addBook = (req, res) => {
  const { title, author } = req.body;
  const sql = "INSERT INTO books (title, author) VALUES (?, ?)";
  
  // ? işaretleri yerine title ve author değerlerini güvenli bir şekilde yerleştiriyoruz
  db.run(sql, [title, author], function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    // Başarıyla eklendiğini dönüyoruz. 'this.lastID' bize eklenen yeni satırın ID'sini verir.
    res.status(201).json({ id: this.lastID, title, author });
  });
};

// Kitap silen Controller fonksiyonu
const deleteBook = (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM books WHERE id = ?";
  
  db.run(sql, id, function(err) {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json({ message: "Kitap başarıyla silindi" });
  });
};

// Fonksiyonları routes dosyasında kullanmak üzere dışa aktarıyoruz
module.exports = {
  getAllBooks,
  addBook,
  deleteBook
};
