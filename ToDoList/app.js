const API_URL = 'http://localhost:3000';

document.addEventListener('DOMContentLoaded', () => {
  checkLoginStatus();
});

// Kayıt Ol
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
    if (response.ok) alert('Kayıt başarılı! Şimdi giriş yapabilirsiniz.');
    else alert('Hata: ' + data.error);
  } catch (error) {
    alert('Sunucuya bağlanılamadı.');
  }
}

// Giriş Yap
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
      localStorage.setItem('todo_token', data.token);
      localStorage.setItem('todo_username', username);
      checkLoginStatus();
    } else {
      alert('Hata: ' + data.error);
    }
  } catch (error) {
    alert('Sunucuya bağlanılamadı.');
  }
}

// Çıkış Yap
function logout() {
  localStorage.removeItem('todo_token');
  localStorage.removeItem('todo_username');
  checkLoginStatus();
}

// Arayüzü Güncelle
function checkLoginStatus() {
  const token = localStorage.getItem('todo_token');
  const username = localStorage.getItem('todo_username');

  if (token) {
    document.getElementById('auth-section').classList.add('hidden');
    document.getElementById('info-section').classList.add('hidden');
    document.getElementById('user-section').classList.remove('hidden');
    document.getElementById('todo-section').classList.remove('hidden');
    document.getElementById('welcome-msg').innerText = `Merhaba, ${username}!`;
    fetchTodos(); // Giriş yapılıysa görevleri getir
  } else {
    document.getElementById('auth-section').classList.remove('hidden');
    document.getElementById('info-section').classList.remove('hidden');
    document.getElementById('user-section').classList.add('hidden');
    document.getElementById('todo-section').classList.add('hidden');
  }
}

// Görevleri Getir
async function fetchTodos() {
  const token = localStorage.getItem('todo_token');
  try {
    const response = await fetch(`${API_URL}/todos`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (response.ok) {
      const todos = await response.json();
      const list = document.getElementById('todo-list');
      list.innerHTML = '';
      
      if(todos.length === 0) {
        list.innerHTML = '<p style="text-align:center; color:#6b7280;">Henüz hiç göreviniz yok.</p>';
      }

      todos.forEach(todo => {
        const li = document.createElement('li');
        li.innerHTML = `
          <span>${todo.title}</span>
          <span style="color: ${todo.completed ? '#10b981' : '#f59e0b'}; font-weight:600;">
            ${todo.completed ? '✓ Tamamlandı' : '⌛ Bekliyor'}
          </span>
        `;
        list.appendChild(li);
      });
    }
  } catch (error) {
    console.error('Görevler çekilemedi', error);
  }
}

// Yeni Görev Ekle
async function addTodo() {
  const token = localStorage.getItem('todo_token');
  const titleInput = document.getElementById('new-todo-title');
  const title = titleInput.value.trim();

  if (!title) return alert('Lütfen bir görev yazın.');

  try {
    const response = await fetch(`${API_URL}/todos`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({ title })
    });
    
    if (response.ok) {
      titleInput.value = '';
      fetchTodos(); // Listeyi yenile
    } else {
      const data = await response.json();
      alert('Hata: ' + data.error);
    }
  } catch (error) {
    alert('Görev eklenemedi.');
  }
}
