import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import BoardView from './pages/BoardView';

// Uygulamanın ana giriş noktası (Root Component)
// Sayfalar arası geçişi yöneten React Router Dom yapısını (Router, Routes, Route) kullanıyoruz
function App() {
  return (
    // <Router> : Uygulamadaki URL değişikliklerini dinleyip sayfaları render eder
    <Router>
      <Routes>
        {/* /login adresine gidildiğinde Login bileşenini (Kayıt/Giriş Formu) göster */}
        <Route path="/login" element={<Login />} />
        
        {/* Kök adresine (/) gidildiğinde Dashboard (Panolarım) bileşenini göster */}
        <Route path="/" element={<Dashboard />} />
        
        {/* /board/:id adresine gidildiğinde (Örn: /board/5), id parametresiyle BoardView (Pano Detay) bileşenini göster */}
        <Route path="/board/:id" element={<BoardView />} />
      </Routes>
    </Router>
  );
}

export default App;
