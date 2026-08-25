import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import AddBook from './pages/AddBook';
import Login from './pages/Login';
import Register from './pages/Register';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      {/* Tüm uygulamayı AuthProvider ile sarmalayarak global state'e erişim sağlıyoruz */}
      <AuthProvider>
        <Navbar />
        
        <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Herkesin görebildiği ana sayfa */}
            <Route path="/" element={<Home />} />
            
            {/* Sadece giriş yapmış kullanıcıların girebildiği KORUMALI SAYFA */}
            <Route 
              path="/ekle" 
              element={
                <ProtectedRoute>
                  <AddBook />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
