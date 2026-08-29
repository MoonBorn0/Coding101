import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import api from '../api/axios';

const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.returnTo || '/';
  
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const loginMutation = useMutation({
    mutationFn: () => api.post('/auth/login', { email, password }),
    onSuccess: ({ data }) => {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      
      if (data.user.role === 'ADMIN') {
        navigate('/admin');
      } else {
        navigate(returnTo);
      }
    },
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.error || 'Giriş yapılamadı.');
    }
  });

  const registerMutation = useMutation({
    mutationFn: () => api.post('/auth/register', { email, password, name, role: 'CUSTOMER' }),
    onSuccess: () => {
      // Kayıt başarılıysa otomatik giriş yapmayı deneyebiliriz veya kullanıcıyı login ekranına çevirebiliriz.
      setIsLogin(true);
      setErrorMsg('');
      alert('Kayıt başarılı! Şimdi giriş yapabilirsiniz.');
    },
    onError: (err: any) => {
      setErrorMsg(err.response?.data?.error || 'Kayıt yapılamadı.');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (isLogin) {
      loginMutation.mutate();
    } else {
      registerMutation.mutate();
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-lg border border-gray-100 w-full max-w-md">
        
        <div className="text-center mb-8">
          <Link to="/" className="text-3xl font-bold text-blue-600 tracking-tight">
            ECommerce
          </Link>
          <h2 className="text-xl font-bold text-gray-800 mt-6">
            {isLogin ? 'Hesabınıza Giriş Yapın' : 'Yeni Hesap Oluşturun'}
          </h2>
        </div>

        {errorMsg && (
          <div className="mb-4 p-3 bg-red-50 text-red-700 rounded text-sm text-center">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Ad Soyad</label>
              <input 
                type="text" 
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full border border-gray-300 rounded-md p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" 
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">E-posta Adresi</label>
            <input 
              type="email" 
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full border border-gray-300 rounded-md p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" 
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Şifre</label>
            <input 
              type="password" 
              required
              minLength={6}
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-md p-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none" 
            />
          </div>

          <button 
            type="submit" 
            disabled={loginMutation.isPending || registerMutation.isPending}
            className="w-full bg-blue-600 text-white py-3 rounded-md hover:bg-blue-700 font-bold transition-colors disabled:opacity-70 mt-2"
          >
            {loginMutation.isPending || registerMutation.isPending ? 'Bekleyin...' : (isLogin ? 'Giriş Yap' : 'Kayıt Ol')}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-600 border-t pt-6">
          {isLogin ? (
            <p>Hesabınız yok mu? <button type="button" onClick={() => setIsLogin(false)} className="text-blue-600 hover:underline font-medium">Hemen Kayıt Olun</button></p>
          ) : (
            <p>Zaten hesabınız var mı? <button type="button" onClick={() => setIsLogin(true)} className="text-blue-600 hover:underline font-medium">Giriş Yapın</button></p>
          )}
        </div>

      </div>
    </div>
  );
};

export default Login;
