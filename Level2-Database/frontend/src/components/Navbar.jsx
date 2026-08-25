import { Link } from 'react-router-dom';

const Navbar = () => {
  return (
    <nav style={{ background: '#333', padding: '15px', color: 'white', display: 'flex', gap: '20px', justifyContent: 'center', borderRadius: '8px' }}>
      {/* 'a' etiketi (href) yerine React Router'ın Link bileşenini kullanıyoruz. Böylece sayfa yenilenmeden geçiş yapılıyor. */}
      <Link to="/" style={{ color: 'white', textDecoration: 'none', fontSize: '18px' }}>🏠 Ana Sayfa (Kitaplar)</Link>
      <Link to="/ekle" style={{ color: 'white', textDecoration: 'none', fontSize: '18px' }}>➕ Yeni Kitap Ekle</Link>
    </nav>
  );
};

export default Navbar;
