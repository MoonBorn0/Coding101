import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { token, username, logout } = useContext(AuthContext);

  return (
    <nav style={{ background: '#333', padding: '15px', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderRadius: '8px' }}>
      <div style={{ display: 'flex', gap: '20px' }}>
        <Link to="/" style={{ color: 'white', textDecoration: 'none', fontSize: '18px' }}>🏠 Ana Sayfa</Link>
        {/* Sadece giriş yapmışsa Ekle linkini gösteriyoruz */}
        {token && <Link to="/ekle" style={{ color: 'white', textDecoration: 'none', fontSize: '18px' }}>➕ Yeni Kitap Ekle</Link>}
      </div>

      <div>
        {/* Kullanıcı giriş yapmış mı (token var mı) kontrolü */}
        {token ? (
          <span style={{ fontSize: '16px' }}>
            Merhaba, <strong>{username}</strong>! 
            <button onClick={logout} style={{ marginLeft: '15px', background: 'red', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer' }}>Çıkış Yap</button>
          </span>
        ) : (
          <div style={{ display: 'flex', gap: '10px' }}>
            <Link to="/login" style={{ color: 'white', textDecoration: 'none', padding: '5px 10px', background: 'blue', borderRadius: '4px' }}>Giriş Yap</Link>
            <Link to="/register" style={{ color: 'white', textDecoration: 'none', padding: '5px 10px', background: 'green', borderRadius: '4px' }}>Kayıt Ol</Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
