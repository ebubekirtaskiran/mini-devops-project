const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '..', 'database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Veritabanı bağlantı hatası:', err.message);
  } else {
    console.log('SQLite veritabanına bağlanıldı.');
  }
});

db.serialize(() => {
  // 1. Çalışanlar ve Admin Tablosu
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      fullName TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'employee', -- 'admin' veya 'employee'
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 2. Destek Talepleri (Tickets) Tablosu
  db.run(`
    CREATE TABLE IF NOT EXISTS tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      priority TEXT DEFAULT 'Medium',
      status TEXT DEFAULT 'Open',
      adminNote TEXT DEFAULT '',
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Varsayılan Admin ve Örnek Çalışan Ekleme (Yoksa ekler)
  db.run(`
    INSERT OR IGNORE INTO users (username, password, fullName, role)
    VALUES ('admin', 'admin123', 'Sistem Yöneticisi', 'admin')
  `);
  db.run(`
    INSERT OR IGNORE INTO users (username, password, fullName, role)
    VALUES ('calisan', 'calisan123', 'Ahmet Yılmaz', 'employee')
  `);
});

module.exports = db;