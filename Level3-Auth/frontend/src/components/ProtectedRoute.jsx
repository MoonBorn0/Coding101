import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

// Bu bileşen, içine aldığı bileşenleri (children) korur. 
// Eğer kullanıcı giriş yapmamışsa (token yoksa) doğrudan Login sayfasına fırlatır.
const ProtectedRoute = ({ children }) => {
  const { token } = useContext(AuthContext);

  if (!token) {
    // Giriş yapılmamışsa, yönlendir.
    return <Navigate to="/login" replace />;
  }

  // Giriş yapılmışsa asıl gitmek istediği sayfayı göster
  return children;
};

export default ProtectedRoute;
