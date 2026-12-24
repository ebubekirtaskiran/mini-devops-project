# 🎧 Müşteri Destek Talep Sistemi (Mini DevOps Project)

Modern yazılım geliştirme ve DevOps pratikleri (Agile/Kanban, Git Feature Branch & PR, Jest Entegrasyon Testleri, GitHub Actions CI/CD, Docker Konteynerleştirme ve Bulut Dağıtımı) uygulanarak geliştirilmiş uçtan uca **Müşteri Destek Talep Yönetim Sistemi**.

🔗 **Canlı Uygulama (Render Cloud):** [https://mini-devops-project-l4bi.onrender.com](https://mini-devops-project-l4bi.onrender.com)

---

## 🚀 Özellikler ve Mimari

- **Katmanlı Veritabanı Yapısı (SQLite):**
  - `users` tablosu: Rol bazlı kullanıcı yönetimi (`admin` ve `employee`).
  - `tickets` tablosu: Destek talepleri, öncelik seviyeleri, durum takibi ve admin geri dönüş notları.
- **Rol Bazlı Yönetim Paneli:**
  - **Müşteriler:** Yeni destek talebi oluşturabilir ve aktif talepleri takip edebilir.
  - **Çalışanlar (`calisan / calisan123`):** Taleplere çözüm notu ekleyebilir, durumlarını güncelleyebilir ve silebilir.
  - **Yöneticiler (`admin / admin123`):** Sistem istatistiklerini görüntüleyebilir ve yeni çalışan hesapları tanımlayabilir.
- **Gözlemlenebilirlik (Monitoring & Logging):**
  - `/health` uç noktası ile servis durumu, çalışma süresi (`uptime`) ve zaman damgası izleme.
  - HTTP istek/yanıt sürelerini kaydeden özel loglama middleware'i.

---

## 🛠️ Teknoloji Yığını ve DevOps Araçları

- **Backend & Veritabanı:** Node.js, Express.js, SQLite3
- **Frontend:** HTML5, Bootstrap 5, Vanilla JavaScript
- **Test & Kalite Güvencesi:** Jest, Supertest
- **CI/CD Pipeline:** GitHub Actions (Otomatik test + Render Deploy Hook tetikleme)
- **Konteynerleştirme:** Docker (`node:20-alpine`)
- **Cloud / PaaS:** Render.com

---

## ⚙️ Kurulum ve Çalıştırma

### 1. Yerel Ortamda (Node.js)
```bash
git clone [https://github.com/ebubekirtaskiran/mini-devops-project.git](https://github.com/ebubekirtaskiran/mini-devops-project.git)
cd mini-devops-project
npm install
npm test
npm start