import axios from 'axios';

// Backend sunucumuzla (Express) iletişim kurmak için merkezi bir Axios istemcisi (instance) oluşturuyoruz.
// Böylece her istekte "http://localhost:3000" yazmak zorunda kalmayacağız.
const api = axios.create({
  baseURL: 'http://localhost:3000',
});

// Interceptor: Gönderilen HER HTTP isteğinden (GET, POST vb.) hemen önce otomatik olarak araya girer.
api.interceptors.request.use((config) => {
  // Kullanıcı giriş yaptığında tarayıcının LocalStorage'ına kaydettiğimiz JWT token'ı alıyoruz
  const token = localStorage.getItem('token');
  
  // Eğer token varsa, isteğin "Authorization" başlığına "Bearer <token>" formatında ekliyoruz.
  // Bu sayede backend tarafındaki 'authenticateToken' middleware'ini geçebiliyoruz.
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  return config; // Değiştirilmiş (token eklenmiş) isteği yola devam ettir.
});

export default api;
