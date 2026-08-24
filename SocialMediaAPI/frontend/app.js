const API_URL = 'http://localhost:3000';

document.addEventListener('DOMContentLoaded', () => {
  checkLoginStatus();
});

// Yardımcı Fonksiyon: İsteklere Token (Bilet) ekler
function getAuthHeaders(isFileUpload = false) {
  const token = localStorage.getItem('social_token');
  const headers = { 'Authorization': `Bearer ${token}` };
  
  // EĞER FormData (Resim) yolluyorsak Content-Type YAZMIYORUZ! (Tarayıcı otomatik ayarlar)
  if (!isFileUpload) {
    headers['Content-Type'] = 'application/json';
  }
  return headers;
}

// KAYIT OL (Resim Gönderme Desteği İle!)
async function register() {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const fileInput = document.getElementById('profile-image');

  if(!username || !password) return alert("Kullanıcı adı ve şifre zorunlu!");

  // YENİ KONSEPT: FORM DATA!
  // Json yerine verileri form paketi olarak hazırlıyoruz. Çünkü JSON içine dosya/resim konulamaz.
  const formData = new FormData();
  formData.append('username', username);
  formData.append('password', password);
  
  // Eğer kullanıcı resim seçtiyse onu da pakete ekle (name: 'profile_image' olmalı, Backend öyle bekliyor)
  if (fileInput.files.length > 0) {
    formData.append('profile_image', fileInput.files[0]);
  }

  try {
    const res = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      body: formData // JSON.stringify yok, sadece formData!
    });
    const data = await res.json();
    if(res.ok) {
      alert("Kayıt başarılı! Şimdi giriş yapabilirsin.");
    } else {
      alert(data.error);
    }
  } catch (err) {
    alert("Sunucuya bağlanılamadı.");
  }
}

// GİRİŞ YAP (Resim yok, Klasik JSON ile)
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
      localStorage.setItem('social_token', data.token);
      localStorage.setItem('social_user', JSON.stringify(data.user)); // Profil resmini de kaydediyoruz
      checkLoginStatus();
    } else {
      alert(data.error);
    }
  } catch (err) {
    alert("Giriş başarısız.");
  }
}

function logout() {
  localStorage.removeItem('social_token');
  localStorage.removeItem('social_user');
  checkLoginStatus();
}

// Arayüz Değiştirici
function checkLoginStatus() {
  const token = localStorage.getItem('social_token');
  const userStr = localStorage.getItem('social_user');

  if (token && userStr) {
    const user = JSON.parse(userStr);
    
    // Panelleri Aç/Kapa
    document.getElementById('auth-section').classList.add('hidden');
    document.getElementById('user-section').classList.remove('hidden');
    document.getElementById('create-post-box').classList.remove('hidden');
    
    // Kullanıcı bilgilerini yerleştir
    document.getElementById('welcome-msg').innerText = `@${user.username}`;
    document.getElementById('my-profile-img').src = API_URL + user.profile_image_url;
    document.getElementById('compose-profile-img').src = API_URL + user.profile_image_url;
    
    fetchPosts(); // Giriş yapıldığı için akışı getir!
  } else {
    document.getElementById('auth-section').classList.remove('hidden');
    document.getElementById('user-section').classList.add('hidden');
    document.getElementById('create-post-box').classList.add('hidden');
    document.getElementById('posts-container').innerHTML = '<p style="padding:20px; text-align:center;">Akışı görmek için giriş yapmalısın.</p>';
  }
}

// GÖNDERİ PAYLAŞ (YİNE FORM DATA)
async function createPost() {
  const content = document.getElementById('post-content').value;
  const fileInput = document.getElementById('post-image');

  if (!content) return alert("Gönderi içeriği boş olamaz.");

  const formData = new FormData();
  formData.append('content', content);
  
  if (fileInput.files.length > 0) {
    formData.append('post_image', fileInput.files[0]); // Backend 'post_image' bekliyor
  }

  try {
    const res = await fetch(`${API_URL}/posts`, {
      method: 'POST',
      headers: getAuthHeaders(true), // isFileUpload = true (Yani Content-Type Ekleme)
      body: formData
    });
    
    if (res.ok) {
      document.getElementById('post-content').value = '';
      fileInput.value = ''; // Kutuları temizle
      fetchPosts(); // Akışı yenile
    }
  } catch (err) {
    alert("Gönderi paylaşılamadı.");
  }
}

// GÖNDERİLERİ ÇEK
async function fetchPosts() {
  try {
    const res = await fetch(`${API_URL}/posts`, { headers: getAuthHeaders() });
    if(res.ok) {
      const posts = await res.json();
      renderPosts(posts); // Ekrana bastır
    }
  } catch (err) {
    console.error(err);
  }
}

// KARMAŞIK SQL ÇIKTISINI EKRANA YANSIT
function renderPosts(posts) {
  const container = document.getElementById('posts-container');
  container.innerHTML = '';

  posts.forEach(post => {
    // Fotoğraf varsa IMG etiketini oluştur
    const imageHtml = post.image_url ? `<img src="${API_URL}${post.image_url}" class="post-img" alt="Post Image">` : '';
    
    // Yorumları HTML formatına çevir
    const commentsHtml = post.comments.map(c => `
      <div class="comment">
        <div class="comment-text">
          <span class="comment-user">@${c.username}</span> ${c.content}
        </div>
      </div>
    `).join('');

    // Gönderi Kartı (HTML Template Literal)
    const postHtml = `
      <div class="post">
        <!-- Post Başlığı (Profil resmi, İsim, Tarih) -->
        <div class="post-header">
          <img src="${API_URL}${post.profile_image_url}" class="avatar" alt="Avatar">
          <div class="username">@${post.username}</div>
          <div class="date">${new Date(post.created_at).toLocaleString('tr-TR')}</div>
        </div>
        
        <!-- Post İçeriği (Yazı ve Resim) -->
        <div class="post-content">
          <div class="post-text">${post.content}</div>
          ${imageHtml}
        </div>
        
        <!-- Post Butonları (Beğeni / Yorum) -->
        <div class="post-footer">
          <div class="action-btn ${post.is_liked_by_me ? 'liked' : ''}" onclick="toggleLike(${post.id})">
            ${post.is_liked_by_me ? '❤️' : '🤍'} ${post.like_count} Beğeni
          </div>
          <div class="action-btn" onclick="toggleComments('comments-${post.id}')">
            💬 ${post.comments.length} Yorum
          </div>
        </div>
        
        <!-- Yorumlar Bölmesi -->
        <div id="comments-${post.id}" class="comments-section hidden">
          ${commentsHtml}
          <div class="add-comment">
            <input type="text" id="comment-input-${post.id}" placeholder="Yorum yaz...">
            <button class="btn-primary" onclick="addComment(${post.id})">Gönder</button>
          </div>
        </div>
      </div>
    `;
    
    // Hazırlanan HTML'i container'a ekle
    container.innerHTML += postHtml;
  });
}

// Yorumları Göster/Gizle
function toggleComments(id) {
  document.getElementById(id).classList.toggle('hidden');
}

// BEĞEN / BEĞENİYİ GERİ ÇEK
async function toggleLike(postId) {
  try {
    await fetch(`${API_URL}/likes/${postId}`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    fetchPosts(); // Beğeni sayısı güncellendi, akışı yenile
  } catch (err) {
    console.error(err);
  }
}

// YORUM EKLE
async function addComment(postId) {
  const content = document.getElementById(`comment-input-${postId}`).value;
  if(!content) return;

  try {
    await fetch(`${API_URL}/comments/${postId}`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ content })
    });
    fetchPosts(); // Yorum eklendi, akışı yenile
  } catch (err) {
    console.error(err);
  }
}
