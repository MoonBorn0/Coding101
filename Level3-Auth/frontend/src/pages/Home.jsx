import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';

const Home = () => {
  const [books, setBooks] = useState([]);
  
  // Sadece giriş yapmış olanlara "Sil" butonunu göstermek ve silme işleminde Token'ı yollamak için
  const { token } = useContext(AuthContext);

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/books');
      const data = await response.json();
      setBooks(data);
    } catch (error) {
      console.error("Kitaplar çekilirken hata:", error);
    }
  };

  const handleDelete = async (id) => {
    try {
      // Backend'deki güvenlik kalkanını (authMiddleware) geçmek için headers'a Token ekliyoruz
      const response = await fetch(`http://localhost:3000/api/books/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      if (response.ok) {
        fetchBooks();
      } else {
        alert("Silme işlemi için yetkiniz yok.");
      }
    } catch (error) {
      console.error("Silinirken hata:", error);
    }
  };

  return (
    <div>
      <h2>Kitap Listesi</h2>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {books.map(book => (
          <li key={book.id} style={{
            background: '#f4f4f4', padding: '15px', marginBottom: '10px', 
            borderRadius: '5px', display: 'flex', justifyContent: 'space-between',
            alignItems: 'center', color: '#333'
          }}>
            <div>
              <strong>{book.title}</strong>
              <div style={{ fontSize: '14px', color: '#666' }}>Yazar: {book.author}</div>
            </div>
            
            {/* Eğer token varsa (Kullanıcı giriş yapmışsa) sil butonunu göster */}
            {token && (
              <button onClick={() => handleDelete(book.id)} style={{ background: '#ff4d4d', color: 'white', border: 'none', padding: '8px 12px', cursor: 'pointer', borderRadius: '4px' }}>Sil</button>
            )}
          </li>
        ))}
      </ul>
      {books.length === 0 && <p>Veritabanında henüz kitap yok.</p>}
    </div>
  );
};

export default Home;
