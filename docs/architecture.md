# Sistem Mimarisi ve Veri Modeli (`docs/architecture.md`)

## 1. Genel Mimari Yapı
**Müşteri Destek Talep Sistemi**, istemci-sunucu (Client-Server) mimarisine dayalı, konteynerleştirilmiş ve bulut üzerinde çalışan katmanlı bir web uygulamasıdır:

```text
[ Kullanıcı / Admin Tarayıcısı (Bootstrap 5 UI) ]
                     │
                     ▼  (HTTPS / REST JSON)
[ Render PaaS Bulut Ortamı (Docker: node:20-alpine) ]
                     │
                     ▼
[ Node.js & Express.js Sunucusu (Port: 3000 / ENV.PORT) ]
   ├── Request Logger Middleware (Metot, URL, Status, Süre)
   ├── Health Check Endpoint (/health)
   ├── Auth & User Controller (/api/login, /api/users)
   ├── Ticket CRUD Controller (/api/tickets)
   └── Admin Stats Controller (/api/admin/stats)
                     │
                     ▼  (SQL Queries)
[ SQLite3 İlişkisel Veritabanı (database.sqlite) ]
   ├── Tablo 1: users (id, username, password, fullName, role, createdAt)
   └── Tablo 2: tickets (id, title, description, priority, status, adminNote, createdAt)