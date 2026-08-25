import { createContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';

// Global (Evrensel) state'imizi oluşturuyoruz
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  // Token ve Kullanıcı adı bilgilerini tutacağız
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [username, setUsername] = useState(localStorage.getItem('username') || null);
  
  const navigate = useNavigate();

  const login = (newToken, newUsername) => {
    setToken(newToken);
    setUsername(newUsername);
    // Sayfa yenilense de silinmemesi için tarayıcı hafızasına (Local Storage) kaydediyoruz
    localStorage.setItem('token', newToken); 
    localStorage.setItem('username', newUsername);
    navigate('/');
  };

  const logout = () => {
    setToken(null);
    setUsername(null);
    localStorage.removeItem('token');
    localStorage.removeItem('username');
    navigate('/login');
  };

  return (
    // Sağlayıcı (Provider) sayesinde içindeki tüm sayfalara (children) bu değerleri (value) dağıtıyoruz
    <AuthContext.Provider value={{ token, username, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
