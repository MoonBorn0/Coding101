import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const AddBook = () => {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  
  // React Router'ın sayfa değiştirme aracı
  const navigate = useNavigate(); 

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const response = await fetch('http://localhost:3000/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, author }),
      });

      if (response.ok) {
        // Kitap başarıyla veritabanına eklenirse, kullanıcıyı ana sayfaya yönlendiriyoruz
        navigate('/');
      }
    } catch (error) {
      console.error("Eklenirken hata:", error);
    }
  };

  return (
    <div>
      <h2>Yeni Kitap Ekle</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px', maxWidth: '400px', margin: '0 auto' }}>
        <input 
          type="text" 
          placeholder="Kitap Adı" 
          value={title} 
          onChange={(e) => setTitle(e.target.value)} 
          required 
          style={{ padding: '12px', fontSize: '16px', borderRadius: '4px', border: '1px solid #ccc' }}
        />
        <input 
          type="text" 
          placeholder="Yazar Adı" 
          value={author} 
          onChange={(e) => setAuthor(e.target.value)} 
          required 
          style={{ padding: '12px', fontSize: '16px', borderRadius: '4px', border: '1px solid #ccc' }}
        />
        <button type="submit" style={{ padding: '12px', background: '#4CAF50', color: 'white', border: 'none', cursor: 'pointer', fontSize: '16px', borderRadius: '4px' }}>
          Veritabanına Kaydet
        </button>
      </form>
    </div>
  );
};

export default AddBook;
