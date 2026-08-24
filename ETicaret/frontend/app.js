const API_URL = 'http://localhost:3000';

// Sayfa yüklendiğinde çalışacak fonksiyonlar
document.addEventListener('DOMContentLoaded', () => {
  checkLoginStatus(); // Giriş yapılmış mı kontrol et
  fetchProducts();    // API'den ürünleri çek
});

// 1. Ürünleri Backend'den Çekme (GET /products)
async function fetchProducts() {
  try {
    // API'ye GET isteği atıyoruz
    const response = await fetch(`${API_URL}/products`);
    const products = await response.json();
    
    const container = document.getElementById('products-container');
    container.innerHTML = '';

    // Gelen ürün listesini döngüyle HTML'e çeviriyoruz
    products.forEach(product => {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.innerHTML = `
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <div class="price">₺${product.price}</div>
        <button onclick="addToCart(${product.id})">Sepete Ekle</button>
      `;
      container.appendChild(card);
    });
  } catch (error) {
    console.error('Ürünler çekilirken hata:', error);
  }
}

// 2. Kayıt Ol (POST /auth/register)
async function register() {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  try {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await response.json();

    if (response.ok) {
      alert('Kayıt başarılı! Şimdi giriş yapabilirsiniz.');
    } else {
      alert('Hata: ' + data.error);
    }
  } catch (error) {
    alert('Sunucuya bağlanılamadı.');
  }
}

// 3. Giriş Yap (POST /auth/login)
async function login() {
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;

  try {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    const data = await response.json();

    if (response.ok) {
      // 🔑 İŞİN SIRRI BURADA: Backend'in verdiği Token'ı tarayıcının kasasına (localStorage) kaydediyoruz!
      localStorage.setItem('token', data.token);
      localStorage.setItem('username', username);
      checkLoginStatus();
      alert('Giriş başarılı!');
    } else {
      alert('Hata: ' + data.error);
    }
  } catch (error) {
    alert('Sunucuya bağlanılamadı.');
  }
}

// 4. Çıkış Yap
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('username');
  checkLoginStatus();
  goBackToProducts();
}

// Giriş durumunu (Token var mı yok mu) kontrol edip Arayüzü günceller
function checkLoginStatus() {
  const token = localStorage.getItem('token');
  const username = localStorage.getItem('username');

  if (token) {
    document.getElementById('auth-section').classList.add('hidden');
    document.getElementById('user-section').classList.remove('hidden');
    document.getElementById('welcome-msg').innerText = `Hoşgeldin, ${username}!`;
  } else {
    document.getElementById('auth-section').classList.remove('hidden');
    document.getElementById('user-section').classList.add('hidden');
  }
}

// 5. Sepete Ürün Ekle (POST /cart) - TOKEN GEREKTİRİR!
async function addToCart(productId) {
  const token = localStorage.getItem('token');
  
  if (!token) {
    alert('Sepete ürün eklemek için lütfen giriş yapın!');
    return;
  }

  try {
    const response = await fetch(`${API_URL}/cart`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        // 🛡️ GÜVENLİK GÖREVLİSİNE BİLETİ GÖSTERİYORUZ (Authorization Header)
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({ product_id: productId, quantity: 1 })
    });
    
    if (response.ok) {
      alert('Ürün başarıyla sepete eklendi!');
    } else {
      const data = await response.json();
      alert('Hata: ' + data.error);
    }
  } catch (error) {
    alert('Sunucuya bağlanılamadı.');
  }
}

// 6. Sepeti Görüntüle (GET /cart) - TOKEN GEREKTİRİR!
async function viewCart() {
  const token = localStorage.getItem('token');
  if (!token) return;

  try {
    const response = await fetch(`${API_URL}/cart`, {
      // 🛡️ Burada da bileti gösteriyoruz!
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (response.ok) {
      const cartItems = await response.json();
      const container = document.getElementById('cart-container');
      container.innerHTML = '';

      if (cartItems.length === 0) {
        container.innerHTML = '<p>Sepetiniz boş.</p>';
      } else {
        let grandTotal = 0;
        cartItems.forEach(item => {
          grandTotal += Number(item.total_price);
          container.innerHTML += `
            <div class="cart-item">
              <span><strong>${item.name}</strong> (x${item.quantity})</span>
              <span>₺${item.total_price}</span>
            </div>
          `;
        });
        container.innerHTML += `<div class="cart-item" style="background:#eef2ff;"><strong>Toplam Tutar:</strong> <strong>₺${grandTotal}</strong></div>`;
      }

      document.getElementById('products-section').classList.add('hidden');
      document.getElementById('cart-section').classList.remove('hidden');
    }
  } catch (error) {
    alert('Sepet yüklenemedi.');
  }
}

function goBackToProducts() {
  document.getElementById('cart-section').classList.add('hidden');
  document.getElementById('products-section').classList.remove('hidden');
}
