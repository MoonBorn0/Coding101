const API_URL = 'http://localhost:3000';
let socket = null; // Canlı bağlantı tünelimiz (Başta boş)
let currentUser = null;

document.addEventListener('DOMContentLoaded', () => {
  checkLoginStatus();

  // Enter tuşuna basınca mesaj gönderme kolaylığı
  document.getElementById('message-input').addEventListener('keypress', function (e) {
    if (e.key === 'Enter') {
      sendMessage();
    }
  });
});

// Kayıt Ol (Normal Fetch İsteği)
async function register() {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  if(!username || !password) return alert("Kullanıcı adı ve şifre zorunlu!");

  try {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if(res.ok) alert("Kayıt başarılı! Şimdi giriş yapabilirsin.");
    else alert(data.error);
  } catch (err) {
    alert("Sunucuya bağlanılamadı.");
  }
}

// Giriş Yap (Normal Fetch İsteği)
async function login() {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  try {
    const res = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if(res.ok) {
      localStorage.setItem('chat_token', data.token);
      localStorage.setItem('chat_username', data.username);
      checkLoginStatus();
    } else {
      alert(data.error);
    }
  } catch (err) {
    alert("Giriş başarısız.");
  }
}

// Çıkış Yap
function logout() {
  localStorage.removeItem('chat_token');
  localStorage.removeItem('chat_username');
  if (socket) socket.disconnect(); // ÇIKIŞ YAPINCA CANLI BAĞLANTIYI KOPAR!
  checkLoginStatus();
}

// Arayüz Değiştirme ve Socket Başlatma
function checkLoginStatus() {
  const token = localStorage.getItem('chat_token');
  const username = localStorage.getItem('chat_username');

  if (token && username) {
    currentUser = username;
    document.getElementById('auth-screen').classList.add('hidden');
    document.getElementById('chat-screen').classList.remove('hidden');
    
    // Kullanıcı bilgilerini yerleştir
    document.getElementById('welcome-msg').innerText = username;
    document.getElementById('my-avatar').innerText = username.charAt(0).toUpperCase();

    // DİKKAT: Giriş başarılıysa Socket.io ile canlı tüneli AÇ!
    connectSocket(token);
  } else {
    document.getElementById('auth-screen').classList.remove('hidden');
    document.getElementById('chat-screen').classList.add('hidden');
    currentUser = null;
    if (socket) socket.disconnect(); // Token silindiyse bağlantıyı kes
  }
}

/* -------------------------------------------------------------
   SOCKET.IO MUCİZESİ (WEB-SOCKETS)
------------------------------------------------------------- */
function connectSocket(token) {
  // Eğer zaten bağlı bir socket varsa kapatıp yenisini açalım
  if (socket) socket.disconnect();

  // 1. Sunucuya bağlanırken biletimizi (token) özel olarak gönderiyoruz. 
  // 'io' nesnesi index.html içine eklediğimiz özel cdn script'ten geliyor.
  socket = io(API_URL, {
    auth: { token: token }
  });

  // 2. Sunucu bağlanırken bize eski mesajları ('load_old_messages' olayı) fırlattığında bunu yakala
  socket.on('load_old_messages', (messages) => {
    const container = document.getElementById('messages-container');
    container.innerHTML = ''; // Önce temizle
    messages.forEach(msg => appendMessage(msg));
    scrollToBottom();
  });

  // 3. PÜF NOKTA: Sunucu 'new_message' adında bir yayın yaptığında (biri mesaj attığında) onu YAKALA!
  socket.on('new_message', (msg) => {
    appendMessage(msg);
    scrollToBottom(); // Yeni mesaj gelince sayfayı en alta kaydır
  });

  // 4. Olası Hataları Yakala (Biletin süresi geçmiş vb.)
  socket.on('connect_error', (err) => {
    alert("Canlı bağlantı hatası: " + err.message);
    logout();
  });
}

// YENİ MESAJ GÖNDERME
function sendMessage() {
  const input = document.getElementById('message-input');
  const content = input.value.trim();

  if (!content) return;

  // DİKKAT: Mesajı normal bir API isteği (fetch) ile yollamıyoruz! 
  // Zaten açık olan canlı tünelden (socket) sunucuya fırlatıyoruz!
  socket.emit('chat_message', { content: content });
  
  input.value = ''; // Kutuyu temizle
}

// MESAJI EKRANA BASTIRAN YARDIMCI FONKSİYON
function appendMessage(msg) {
  const container = document.getElementById('messages-container');
  
  // Mesajı atan kişinin adının baş harfini avatar harfi yapalım
  const avatarLetter = msg.username.charAt(0).toUpperCase();
  // Tarihi saat-dakika formatına çevir
  const time = new Date(msg.created_at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

  const msgHtml = `
    <div class="message">
      <div class="msg-avatar" style="display:flex; align-items:center; justify-content:center; color:white; font-weight:bold; font-size:1.2rem;">${avatarLetter}</div>
      <div class="msg-content">
        <div class="msg-header">
          <span class="msg-username">${msg.username}</span>
          <span class="msg-date">bugün saat ${time}</span>
        </div>
        <div class="msg-text">${msg.content}</div>
      </div>
    </div>
  `;
  container.innerHTML += msgHtml;
}

// En alta kaydırma fonksiyonu
function scrollToBottom() {
  const container = document.getElementById('messages-container');
  container.scrollTop = container.scrollHeight;
}
