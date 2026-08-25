// express modülünü dahil ediyoruz (Sunucu oluşturmak için)
const express = require('express');
// cors modülünü dahil ediyoruz (Frontend'in farklı bir porttan bizim backend'imize istek atabilmesi için gerekli bir güvenlik ayarı)
const cors = require('cors');

const app = express();
const PORT = 3000;

// Middleware (Ara Katmanlar)
app.use(cors()); // Tüm frontend isteklerine izin ver
app.use(express.json()); // Gelen isteklerdeki JSON verilerini okuyabilmemizi sağlar

// Başlangıç verilerimiz (Şimdilik veritabanı yok, geçici bir dizi kullanıyoruz)
let books = [
  { id: 1, title: "1984", author: "George Orwell" },
  { id: 2, title: "Sefiller", author: "Victor Hugo" }
];

// --- API ENDPOINT'LERİ ---

// 1. Tüm kitapları getiren endpoint (GET isteği)
app.get('/api/books', (req, res) => {
  // Gelen isteğe karşılık olarak 'books' dizisini JSON formatında yolluyoruz
  res.json(books);
});

// 2. Yeni bir kitap ekleyen endpoint (POST isteği)
app.post('/api/books', (req, res) => {
  // Frontend'den gönderilen veriyi (body) alıyoruz
  const newBook = {
    id: Date.now(), // Basitçe anlık zamanı ID olarak kullanıyoruz
    title: req.body.title,
    author: req.body.author
  };
  
  // Kitabı listeye ekle
  books.push(newBook);
  
  // Başarılı olduğuna dair yeni kitabı geri döndür (201: Created)
  res.status(201).json(newBook);
});

// 3. Kitap silen endpoint (DELETE isteği)
app.delete('/api/books/:id', (req, res) => {
  // URL'deki :id parametresini alıyoruz
  const bookId = parseInt(req.params.id);
  
  // Listeyi güncelliyoruz (Gönderilen ID'ye eşit OLMAYANLARI tutuyoruz)
  books = books.filter(book => book.id !== bookId);
  
  // Başarılı yanıtı döndür
  res.json({ message: "Kitap silindi" });
});

// Sunucuyu başlatıyoruz
app.listen(PORT, () => {
  console.log(`Backend sunucusu çalışıyor: http://localhost:${PORT}`);
});
