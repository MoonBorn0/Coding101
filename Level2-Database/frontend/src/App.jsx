import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import AddBook from './pages/AddBook';
import './App.css';

function App() {
  return (
    // Uygulamamıza Yönlendirme (Routing) yeteneği kazandırıyoruz
    <BrowserRouter>
      {/* Navbar her sayfada gözükecek */}
      <Navbar />
      
      {/* Sayfa içeriklerinin değiştiği yer */}
      <div style={{ padding: '20px', maxWidth: '800px', margin: '0 auto' }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/ekle" element={<AddBook />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
