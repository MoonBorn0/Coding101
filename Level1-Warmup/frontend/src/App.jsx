import { useState, useEffect } from 'react'
import './App.css'

function App() {
  // --- STATE TANIMLAMALARI ---
  // books: Ekranda listeleyeceğimiz kitapların tutulduğu yer (Başlangıçta boş dizi: [])
  const [books, setBooks] = useState([]);
  
  // title, author: Form inputlarındaki verileri tutacağımız stateler (Başlangıçta boş string: '')
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');

  // Sayfa ilk yüklendiğinde çalışacak kod bloğu (useEffect)
  // İkinci parametre olan [] (boş dizi), bu bloğun sadece bir kere (ilk render'da) çalışmasını sağlar
  useEffect(() => {
    fetchBooks();
  }, []);

  // --- API İSTEKLERİ ---

  // 1. Backend'den kitapları çeken fonksiyon
  const fetchBooks = async () => {
    try {
      // Backend'imize GET isteği atıyoruz (Cevap gelene kadar 'await' ile bekler)
      const response = await fetch('http://localhost:3000/api/books');
      
      // Gelen veriyi JSON objesine çeviriyoruz
      const data = await response.json(); 
      
      // Çevrilen veriyi 'books' state'ine kaydedip ekranı güncelliyoruz
      setBooks(data); 
    } catch (error) {
      console.error("Kitaplar çekilirken hata oluştu:", error);
    }
  };

  // 2. Yeni kitap ekleme fonksiyonu (Form submit olduğunda tetiklenir)
  const handleAddBook = async (e) => {
    // Formun sayfayı yenilemesini (varsayılan davranıştır) engelliyoruz
    e.preventDefault(); 

    try {
      // Backend'e POST isteği atıyoruz
      const response = await fetch('http://localhost:3000/api/books', {
        method: 'POST', // İstek tipi
        headers: {
          'Content-Type': 'application/json', // Backend'e JSON göndereceğimizi söylüyoruz
        },
        // State'lerdeki verileri JavaScript objesi olarak alıp JSON string'e çeviriyoruz
        body: JSON.stringify({ title, author }), 
      });

      // Eğer istek başarılıysa (Status: 200 veya 201)
      if (response.ok) {
        setTitle(''); // Input'u temizle
        setAuthor(''); // Input'u temizle
        fetchBooks(); // Listeyi yenilemek için arka planda tekrar GET isteği atıyoruz
      }
    } catch (error) {
      console.error("Kitap eklenirken hata oluştu:", error);
    }
  };

  // 3. Kitap silme fonksiyonu (Sil butonuna tıklandığında tetiklenir)
  const handleDelete = async (id) => {
    try {
      // Dinamik URL oluşturarak DELETE isteği atıyoruz (Örn: /api/books/1)
      const response = await fetch(`http://localhost:3000/api/books/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchBooks(); // İstek başarılıysa listeyi tekrar güncelle
      }
    } catch (error) {
      console.error("Kitap silinirken hata oluştu:", error);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '0 auto', textAlign: 'left' }}>
      <h1>📚 Kitaplığım (Seviye 1)</h1>

      {/* --- KİTAP EKLEME FORMU --- */}
      <form onSubmit={handleAddBook} style={{ marginBottom: '20px', display: 'flex', gap: '10px' }}>
        <input 
          type="text" 
          placeholder="Kitap Adı" 
          value={title} 
          onChange={(e) => setTitle(e.target.value)} 
          required 
          style={{ padding: '8px' }}
        />
        <input 
          type="text" 
          placeholder="Yazar Adı" 
          value={author} 
          onChange={(e) => setAuthor(e.target.value)} 
          required 
          style={{ padding: '8px' }}
        />
        <button type="submit" style={{ padding: '8px 16px', background: '#4CAF50', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Ekle
        </button>
      </form>

      {/* --- KİTAPLARI LİSTELEME ALANI --- */}
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {/* books dizisini haritalayarak (map) her bir eleman için bir <li> tag'ı oluşturuyoruz */}
        {books.map((book) => (
          <li key={book.id} style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            background: '#f9f9f9', 
            padding: '12px', 
            marginBottom: '10px', 
            borderRadius: '5px',
            color: '#333',
            border: '1px solid #ddd'
          }}>
            <span>
              <strong>{book.title}</strong> - {book.author}
            </span>
            <button 
              onClick={() => handleDelete(book.id)} 
              style={{ background: '#ff4d4d', color: 'white', border: 'none', padding: '6px 12px', cursor: 'pointer', borderRadius: '3px' }}
            >
              Sil
            </button>
          </li>
        ))}
      </ul>
      
      {/* Eğer kitap dizisi boşsa kullanıcıya mesaj gösteriyoruz */}
      {books.length === 0 && <p style={{ color: '#888' }}>Henüz kitap eklenmemiş.</p>}
    </div>
  )
}

export default App
