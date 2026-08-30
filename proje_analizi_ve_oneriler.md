# 🔍 Proje Analizi & Kişiselleştirilmiş Gelişim Önerileri

## Mevcut Projelerinin Haritası

Kodlama101 repo'nu detaylıca inceledim. İşte seni bir geliştirici olarak nereye konumlandırdığım:

### Tamamladığın Seviyeler

| Proje | Teknolojiler | Öğrendiğin Kavramlar |
|---|---|---|
| **Level1-Warmup** | Express, Vite (React) | Temel backend/frontend ayrımı, REST API |
| **Level2-Database** | Express, SQLite3, Vite | Veritabanı bağlantısı, CRUD operasyonları |
| **Level3-Auth** | Express, SQLite3, bcrypt, JWT | Şifre hashleme, Token tabanlı kimlik doğrulama, Middleware |
| **ToDoList** | Express, PostgreSQL, bcrypt, JWT | Kullanıcı bazlı CRUD, Auth + DB birleştirme |
| **RealTimeChat** | Express, Socket.io, PostgreSQL, JWT | WebSocket, Gerçek zamanlı iletişim, Event-driven mimari |
| **ETicaret** | Express, PostgreSQL, bcrypt, JWT | İlişkisel DB tasarımı (Foreign Keys), Sepet mantığı, Stok yönetimi |
| **SocialMediaAPI** | Express, PostgreSQL, Multer, JWT | Dosya yükleme, One-to-Many/Many-to-Many ilişkiler, CASCADE silme |
| **SeniorTicketing** | Express, PostgreSQL, **TypeScript**, Zod, Winston | 🌟 **Katmanlı mimari** (Controller → Service → Repository), DB Transaction, `FOR UPDATE` kilitleme, Validation, Loglama |
| **HackathonFinanceAI** | Express (TS), **Gemini AI API**, React, Recharts | AI entegrasyonu, Prompt engineering, Fallback stratejisi, Veri görselleştirme |

---

## 📊 Güçlü Yönlerin

- ✅ **Backend temelin çok sağlam**: Express, PostgreSQL, JWT, bcrypt – bunları artık gözün kapalı yazabilirsin
- ✅ **Kademeli öğrenme disiplini**: SQLite → PostgreSQL, JS → TypeScript geçişini doğal bir akışla yapmışsın
- ✅ **Mimari farkındalık**: SeniorTicketing'de Repository Pattern, Service Layer, Zod validation, Winston logging kullanman büyük bir sıçrama
- ✅ **AI entegrasyonu**: HackathonFinanceAI'da Gemini API ile çalışmış, fallback stratejisi bile düşünmüşsün
- ✅ **WebSocket bilgisi**: RealTimeChat ile event-driven programlamaya girmişsin

## ⚠️ Eksik Kalan Alanlar

| Alan | Durum | Açıklama |
|---|---|---|
| **Test yazma** | ❌ Hiç yok | Hiçbir projede test dosyası yok. Bu, profesyonel kariyerinde en büyük eksik olur |
| **ORM kullanımı** | ❌ Hiç yok | Hep raw SQL yazıyorsun. Prisma/Drizzle gibi modern ORM'leri bilmek şart |
| **Frontend derinliği** | ⚠️ Zayıf | Backend'in çok güçlü ama frontend tarafı hep basit HTML/CSS veya temel React |
| **State management** | ❌ Hiç yok | Redux, Zustand gibi global state yönetimi hiç kullanılmamış |
| **Deployment/DevOps** | ❌ Hiç yok | Docker, CI/CD, cloud deploy – hiçbir projede yok |
| **API dokümantasyonu** | ❌ Hiç yok | Swagger/OpenAPI gibi API dökümantasyonu hiç kullanılmamış |
| **Caching** | ❌ Hiç yok | Redis gibi caching mekanizmaları denenmemiş |
| **Error handling standardı** | ⚠️ Kısmen | SeniorTicketing'de merkezi error handler var ama diğer projelerde tutarsız |
| **Input validation** | ⚠️ Kısmen | Sadece SeniorTicketing'de Zod var, diğerlerinde hiç yok |

---

## 🚀 Seni Bir Üst Seviyeye Taşıyacak Proje Önerileri

Her proje, mevcut bilgilerinin üzerine **spesifik yeni beceriler** ekleyecek şekilde tasarlandı.

---

### 🟢 Proje 1: **TaskFlow – Kanban Board** (Zorluk: ⭐⭐⭐)
> *"Trello klonu yaparak Frontend oyununu bir üst seviyeye çıkar"*

**Neden bu proje?** Backend'in çok güçlü ama frontend'te hâlâ temel seviyedesin. Bu proje seni tam olarak oradan vuracak.

**Öğreneceklerin:**
- 🆕 **React (derinlemesine)**: useState, useEffect, useContext, custom hooks
- 🆕 **Drag & Drop**: `@dnd-kit` ile sürükle-bırak mekanizması
- 🆕 **State Management**: Zustand veya Context API ile global state
- 🆕 **Prisma ORM**: Raw SQL'den modern ORM'e geçiş
- 🆕 **React Router**: Multi-page SPA deneyimi

**Kapsam:**
- Board → List → Card hiyerarşisi
- Kartları sürükle-bırak ile listeler arası taşıma
- Kart detayları (açıklama, etiket, son tarih, atanmış kişi)
- Kullanıcı bazlı board'lar (JWT auth zaten biliyorsun)
- Backend: Express + TypeScript + Prisma + PostgreSQL
- Frontend: React + Vite + Zustand

---

### 🟡 Proje 2: **DevBlog – Kişisel Blog Platformu** (Zorluk: ⭐⭐⭐)
> *"Test yazmayı ve API dokümantasyonunu öğrenmek için mükemmel bir proje"*

**Neden bu proje?** Hiçbir projende test yok. Bu, iş başvurularında seni en çok zorlayacak eksik. Ayrıca Swagger ile API dokümantasyonu da profesyonel bir standart.

**Öğreneceklerin:**
- 🆕 **Unit Test**: Jest veya Vitest ile controller/service testleri
- 🆕 **Integration Test**: Supertest ile API endpoint testleri
- 🆕 **Swagger/OpenAPI**: Otomatik API dokümantasyonu
- 🆕 **Markdown rendering**: Blog yazılarını Markdown olarak saklayıp render etme
- 🆕 **Pagination & Search**: Veritabanında performanslı sayfalama ve arama

**Kapsam:**
- Markdown destekli blog yazıları (CRUD)
- Etiketleme sistemi (Many-to-Many ilişki – bunu SocialMediaAPI'da gördün)
- Arama & filtreleme (Full-text search with PostgreSQL `tsvector`)
- Rate limiting (brute-force koruması)
- **Her endpoint için en az 2 test**
- Swagger UI ile dökümante edilmiş API

---

### 🟠 Proje 3: **SpotQueue – Müzik Kuyruğu** (Zorluk: ⭐⭐⭐⭐)
> *"Redis, Queue sistemi ve microservice düşüncesini öğren"*

**Neden bu proje?** Hiç caching veya queue mekanizması kullanmamışsın. Büyük şirketlerde bu bilgi olmazsa olmaz.

**Öğreneceklerin:**
- 🆕 **Redis**: Caching ve session yönetimi
- 🆕 **Bull/BullMQ**: Job queue sistemi (arka plan görevleri)
- 🆕 **Rate Limiting**: Redis tabanlı API limitleme
- 🆕 **Server-Sent Events (SSE)**: Socket.io biliyorsun, şimdi SSE ile alternatifini öğren
- 🆕 **Spotify/YouTube API**: 3rd-party API entegrasyonu

**Kapsam:**
- Kullanıcılar bir "oda" oluşturur ve şarkı ekler
- Şarkılar kuyrukta sırayla çalar (Queue yapısı)
- Oylama sistemi: En çok oy alan şarkı sırası yukarı çıkar
- Redis ile oylama sayıları cache'lenir
- BullMQ ile "sıradaki şarkıya geç" arka plan görevi

---

### 🔴 Proje 4: **DeployHub – CI/CD Dashboard** (Zorluk: ⭐⭐⭐⭐⭐)
> *"Docker, CI/CD ve DevOps dünyasına ilk adımın"*

**Neden bu proje?** Hiçbir projeni deploy etmemişsin. Bu proje hem Docker öğretir hem de deploy sürecini kavratır.

**Öğreneceklerin:**
- 🆕 **Docker**: Uygulamalarını container'a paketleme
- 🆕 **Docker Compose**: Multi-container setup (backend + db + redis)
- 🆕 **GitHub Actions**: Otomatik test ve deploy pipeline'ı
- 🆕 **Environment yönetimi**: dev/staging/prod ortam ayrımı
- 🆕 **Nginx reverse proxy**: Production-grade sunucu yapılandırması

**Kapsam:**
- Mevcut projelerinden birini (örn: SeniorTicketing) Dockerize et
- `docker-compose.yml` ile PostgreSQL + Backend + Frontend'i tek komutla ayağa kaldır
- GitHub Actions ile push'ta otomatik test çalıştır
- Railway/Render/Fly.io'ya otomatik deploy
- Dashboard: Deploy geçmişi, log viewer, sağlık kontrolü

---

### 🟣 Proje 5: **CodeCollab – Gerçek Zamanlı Kod Editörü** (Zorluk: ⭐⭐⭐⭐⭐)
> *"WebSocket bilgini zirveye taşı + CRDT algoritmasıyla distributed systems'a giriş"*

**Neden bu proje?** RealTimeChat'te Socket.io'yu basit mesajlaşma için kullandın. Bu proje seni conflict resolution ve operational transformation dünyasına sokar.

**Öğreneceklerin:**
- 🆕 **Yjs/Automerge (CRDT)**: Gerçek zamanlı çakışma çözümü
- 🆕 **Monaco Editor**: VS Code'un tarayıcı versiyonu
- 🆕 **Room-based WebSocket**: Odalar arası izolasyon
- 🆕 **Awareness Protocol**: "Kim nereyi editliyor?" gösterimi
- 🆕 **Debouncing/Throttling**: Network optimizasyonu

**Kapsam:**
- Monaco Editor ile tarayıcıda kod yazma
- Birden fazla kullanıcı aynı anda aynı dosyayı düzenler
- Her kullanıcının imleci farklı renkle görünür
- Oda sistemi (link paylaşarak davet)
- Syntax highlighting ve dil desteği

---

## 📋 Önerilen Sıralama (Yol Haritası)

```mermaid
graph LR
    A["1. TaskFlow<br/>(Frontend + ORM)"] --> B["2. DevBlog<br/>(Test + Dokümantasyon)"]
    B --> C["3. SpotQueue<br/>(Redis + Queue)"]
    C --> D["4. DeployHub<br/>(Docker + CI/CD)"]
    D --> E["5. CodeCollab<br/>(İleri WebSocket)"]
    
    style A fill:#10b981,color:#fff
    style B fill:#f59e0b,color:#fff
    style C fill:#f97316,color:#fff
    style D fill:#ef4444,color:#fff
    style E fill:#8b5cf6,color:#fff
```

> [!TIP]
> **İlk iki projeyi (TaskFlow + DevBlog) tamamladığında**, iş başvuruları için çok güçlü bir portföy oluşmuş olur. Özellikle **test yazma** becerisi seni diğer junior adaylardan ayıracak en önemli fark olacaktır.

> [!IMPORTANT]
> **Her yeni projede mutlaka bir öncekinde öğrendiğini uygula.** Örneğin TaskFlow'da Prisma öğrendiysen, DevBlog'da da Prisma kullan. DevBlog'da test yazmayı öğrendiysen, SpotQueue'da da testleri yaz. Bu şekilde bilgiler pekişir.
