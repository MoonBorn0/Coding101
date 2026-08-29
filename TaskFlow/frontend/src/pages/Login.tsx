import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

// Login bileşeni (Sayfası): Hem "Giriş Yap" hem de "Kayıt Ol" işlemlerini barındıran basit bir form ekranıdır.
const Login: React.FC = () => {
  // Form alanları için React State'leri oluşturuyoruz
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Eğer isRegister "true" ise "Kayıt Ol" modu aktif olur, "false" ise "Giriş Yap" modu.
  const [isRegister, setIsRegister] = useState(false);
  
  // React Router Dom'un sağladığı, sayfalar arası yönlendirme yapmamızı sağlayan fonksiyon
  const navigate = useNavigate();

  // Form gönderildiğinde (submit) çalışacak ana fonksiyon
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); // Sayfanın form gönderilince otomatik olarak yenilenmesini (refresh) engeller
    try {
      if (isRegister) {
        // KAYIT MODU: Backend'in /auth/register endpoint'ine bilgileri gönder
        await api.post('/auth/register', { email, password });
        alert('Kayıt başarılı, giriş yapabilirsiniz.');
        setIsRegister(false); // Kayıt başarılıysa formu tekrar "Giriş Yap" moduna geçir
      } else {
        // GİRİŞ MODU: Backend'in /auth/login endpoint'ine bilgileri gönder
        const res = await api.post('/auth/login', { email, password });
        // Başarılı girişte backend'in döndürdüğü JWT token'ı, tarayıcının "localStorage" (yerel depolama) belleğine kaydet.
        // Bu sayede tarayıcı kapatılıp açılsa bile kullanıcı oturumu (token süresi boyunca) açık kalır.
        localStorage.setItem('token', res.data.token);
        
        // Giriş başarılıysa kullanıcıyı "Dashboard (Panolarım)" ana sayfasına ('/') yönlendir.
        navigate('/');
      }
    } catch (error: any) {
      // Bir hata dönülürse ekrana alert olarak bastır
      alert(error.response?.data?.error || 'Bir hata oluştu');
    }
  };

  return (
    // Ekranın tam ortasında (h-screen, items-center, justify-center) yer alan Tailwind destekli bir arka plan kutusu
    <div className="flex h-screen items-center justify-center bg-gray-100">
      <div className="bg-white p-8 rounded shadow-md w-96">
        <h2 className="text-2xl font-bold mb-6 text-center text-gray-800">
          {isRegister ? 'Kayıt Ol' : 'Giriş Yap'}
        </h2>
        
        {/* onSubmit kısmına yukarıda yazdığımız handleSubmit fonksiyonunu bağlıyoruz */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <input
              type="email"
              required
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
              value={email}
              onChange={(e) => setEmail(e.target.value)} // İnput değiştikçe state'i günceller
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Şifre</label>
            <input
              type="password"
              required
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button
            type="submit"
            className="w-full bg-blue-600 text-white p-2 rounded-md hover:bg-blue-700"
          >
            {isRegister ? 'Kayıt Ol' : 'Giriş Yap'}
          </button>
        </form>
        
        {/* Mod değiştirme (Kayıt Ol / Giriş Yap) butonu */}
        <div className="mt-4 text-center">
          <button
            onClick={() => setIsRegister(!isRegister)}
            className="text-sm text-blue-600 hover:underline"
          >
            {isRegister ? 'Zaten hesabınız var mı? Giriş yapın.' : 'Hesabınız yok mu? Kayıt olun.'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
