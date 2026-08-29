import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useBoardStore } from '../store/useBoardStore';

// Dashboard (Panolarım) bileşeni: Giriş yapmış kullanıcının kendi panolarını listelediği ve yeni pano oluşturduğu yerdir.
const Dashboard: React.FC = () => {
  // Zustand store'dan (global state'den) gerekli veri ve fonksiyonları destruct ediyoruz (çekiyoruz).
  const { boards, fetchBoards, createBoard } = useBoardStore();
  
  // Yeni oluşturulacak panonun adı için yerel bir state (durum)
  const [newTitle, setNewTitle] = useState('');
  const navigate = useNavigate();

  // useEffect Hook'u: Bu bileşen (sayfa) ilk yüklendiğinde içerisindeki işlemleri (sadece 1 kez) çalıştırır.
  useEffect(() => {
    // Tarayıcı hafızasında (localStorage) oturum anahtarı (token) var mı diye kontrol et.
    const token = localStorage.getItem('token');
    
    // Yoksa (giriş yapılmamışsa) kullanıcıyı zorla /login ekranına yönlendir.
    if (!token) {
      navigate('/login');
    } else {
      // Varsa (giriş yapılmışsa), backend'den kullanıcının sahip olduğu tüm panoları çek.
      fetchBoards();
    }
  }, [fetchBoards, navigate]);

  // Yeni Pano Ekleme formu gönderildiğinde çalışır
  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    // String boşluklarını temizle (trim), boş bir isim gönderilmesini engelle
    if (newTitle.trim()) {
      createBoard(newTitle); // Store'daki oluşturma fonksiyonunu tetikler (API isteği yapar)
      setNewTitle(''); // Başarılı olunca input kutusunun içini temizler
    }
  };

  // Çıkış yapma işlemi
  const handleLogout = () => {
    localStorage.removeItem('token'); // Tarayıcıdan token silinir (Oturum kapatılır)
    navigate('/login'); // Kullanıcı login ekranına atılır
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      {/* Başlık ve Çıkış Yap butonu bölümü */}
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800">Panolarım</h1>
        <button
          onClick={handleLogout}
          className="bg-red-500 text-white px-4 py-2 rounded shadow hover:bg-red-600"
        >
          Çıkış Yap
        </button>
      </div>

      {/* Grid mimarisi ile panoları liste halinde (kutu kutu) dizer */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
        
        {/* Zustand State'indeki "boards" (panolar) dizisinde dön (map) ve her biri için ekrana bir kutu bas */}
        {boards.map((board) => (
          // <Link> kullanarak, tıklanan panonun kendi detay sayfasına (/board/1 gibi) yönlendirilmesini sağlar
          <Link
            key={board.id}
            to={`/board/${board.id}`}
            className="block h-32 bg-white rounded shadow hover:shadow-lg transition-shadow p-4 border-t-4 border-blue-500"
          >
            <h2 className="text-xl font-semibold text-gray-800">{board.title}</h2>
          </Link>
        ))}

        {/* Yeni bir pano oluşturmak için ekrana basılan sabit form kutusu */}
        <div className="h-32 bg-gray-200 rounded shadow p-4 flex flex-col justify-center">
          <form onSubmit={handleCreate} className="flex flex-col gap-2">
            <input
              type="text"
              placeholder="Yeni Pano Adı..."
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              className="p-2 border rounded"
            />
            <button type="submit" className="bg-blue-600 text-white p-2 rounded hover:bg-blue-700">
              Oluştur
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
