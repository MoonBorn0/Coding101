const express = require('express');
const http = require('http'); // Express ile Socket.io'yu birleştirmek için şart
const { Server } = require('socket.io'); // Socket.io kütüphanesi
const cors = require('cors');
require('dotenv').config();
const jwt = require('jsonwebtoken');

const authRoutes = require('./routes/authRoutes');
const messageModel = require('./models/messageModel');

const app = express();
// Uygulamayı klasik Express yerine HTTP sunucusuna çeviriyoruz, çünkü WebSocket'ler HTTP üzerinde yükselir
const server = http.createServer(app); 

// Socket.io sunucusunu ayağa kaldır
const io = new Server(server, {
  cors: { origin: '*' } // Herkesin bağlanmasına izin ver
});

const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Normal İstek-Cevap (HTTP) rotaları
app.use('/auth', authRoutes);
app.get('/', (req, res) => res.send('RealTimeChat API çalışıyor!'));

/* -------------------------------------------------------------
   SOCKET.IO (GERÇEK ZAMANLI İLETİŞİM ALANI)
------------------------------------------------------------- */

// GÜVENLİK (Socket.io Middleware)
// Birisi sohbete canlı bağlanmak istediğinde araya girip "Biletin (Token) nerede?" diyoruz.
io.use((socket, next) => {
  // İstemci (Frontend) bağlanırken token'ı 'auth' nesnesi içinde yollayacak.
  const token = socket.handshake.auth.token;
  if (!token) {
    return next(new Error('Yetkisiz bağlantı (Token yok)'));
  }
  
  // Bileti doğrula
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) return next(new Error('Geçersiz token'));
    // Bileti geçerliyse kullanıcının adını ve ID'sini bu kablo (socket) üzerinde hafızaya al!
    socket.user = decoded; 
    next();
  });
});

// BİRİSİ BAĞLANDIĞINDA TETİKLENİR
io.on('connection', async (socket) => {
  console.log(`🔌 Biri bağlandı: ${socket.user.username}`);

  // 1. Yeni bağlanan kişiye, eski mesajları veritabanından çekip gönderelim ki sohbeti okuyabilsin.
  try {
    const oldMessages = await messageModel.getRecentMessages();
    // 'load_old_messages' adında bir olay fırlatıyoruz (Sadece o kişiye gidecek)
    socket.emit('load_old_messages', oldMessages); 
  } catch (err) {
    console.error('Eski mesajlar çekilemedi:', err);
  }

  // 2. Bu kullanıcıdan 'chat_message' adında yeni bir olay (mesaj) gelirse ne yapalım?
  socket.on('chat_message', async (data) => {
    try {
      // Önce mesajı veritabanına kalıcı olarak kaydet (İleride girenler okuyabilsin diye)
      const savedMsg = await messageModel.saveMessage(socket.user.id, data.content);
      
      // Sonra, anlık olarak bağlı olan **HERKESE** bu mesajı fırlat (Broadcast)!
      io.emit('new_message', {
        id: savedMsg.id,
        content: savedMsg.content,
        username: socket.user.username,
        created_at: savedMsg.created_at
      });

    } catch (err) {
      console.error('Mesaj kaydedilemedi:', err);
    }
  });

  // 3. Kullanıcı tarayıcıyı kapattığında veya interneti koptuğunda (Disconnect)
  socket.on('disconnect', () => {
    console.log(`🔴 Çıkış yaptı: ${socket.user.username}`);
  });
});

// app.listen YERİNE server.listen KULLANMAK ZORUNDAYIZ!
server.listen(port, () => {
  console.log(`🚀 Chat Sunucusu http://localhost:${port} adresinde aktif!`);
});
