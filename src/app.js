const express = require('express');
const app = express();
const path = require('path');
const db = require('./db');
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Basit İstek Loglama Middleware'i (Monitoring için)
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${duration}ms)`);
  });
  next();
});

app.use(express.static('src/public'));

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    message: 'Müşteri Destek API Çalışıyor',
    uptime: `${Math.floor(process.uptime())}s`,
    timestamp: new Date().toISOString()
  });
});

// --- KULLANICI / ÇALIŞAN GİRİŞ & YÖNETİM ENDPOINT'LERİ ---

// Giriş Yap (Admin veya Çalışan)
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Kullanıcı adı ve şifre zorunludur.' });
  }

  db.get(
    'SELECT id, username, fullName, role, createdAt FROM users WHERE username = ? AND password = ?',
    [username, password],
    (err, user) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!user) return res.status(401).json({ error: 'Hatalı kullanıcı adı veya şifre.' });
      res.status(200).json({ message: 'Giriş başarılı', user });
    }
  );
});

// Tüm Çalışanları Listele (Admin için)
app.get('/api/users', (req, res) => {
  db.all('SELECT id, username, fullName, role, createdAt FROM users', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(200).json(rows);
  });
});

// Yeni Çalışan Ekle
app.post('/api/users', (req, res) => {
  const { username, password, fullName, role } = req.body;
  if (!username || !password || !fullName) {
    return res.status(400).json({ error: 'Tüm alanlar zorunludur.' });
  }

  db.run(
    'INSERT INTO users (username, password, fullName, role) VALUES (?, ?, ?, ?)',
    [username, password, fullName, role || 'employee'],
    function (err) {
      if (err) return res.status(400).json({ error: 'Bu kullanıcı adı zaten mevcut.' });
      res.status(201).json({ id: this.lastID, username, fullName, role: role || 'employee' });
    }
  );
});

// --- DESTEK TALEPLERİ (TICKETS) ENDPOINT'LERİ ---

// Yeni Talep Oluştur
app.post('/api/tickets', (req, res) => {
  const { title, description, priority } = req.body;
  if (!title || !description) {
    return res.status(400).json({ error: 'Başlık ve açıklama zorunludur.' });
  }

  const createdAt = new Date().toISOString();
  db.run(
    'INSERT INTO tickets (title, description, priority, status, adminNote, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
    [title, description, priority || 'Medium', 'Open', '', createdAt],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json({
        id: this.lastID,
        title,
        description,
        priority: priority || 'Medium',
        status: 'Open',
        adminNote: '',
        createdAt
      });
    }
  );
});

// Talepleri Listele ve Filtrele
app.get('/api/tickets', (req, res) => {
  const { priority, status } = req.query;
  let query = 'SELECT * FROM tickets WHERE 1=1';
  const params = [];

  if (priority) {
    query += ' AND LOWER(priority) = LOWER(?)';
    params.push(priority);
  }
  if (status) {
    query += ' AND LOWER(status) = LOWER(?)';
    params.push(status);
  }
  query += ' ORDER BY id DESC';

  db.all(query, params, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.status(200).json(rows);
  });
});

// Talep Durumu ve Admin Geri Dönüş Notu Güncelle
app.put('/api/tickets/:id', (req, res) => {
  const ticketId = parseInt(req.params.id);
  const { status, priority, adminNote } = req.body;

  db.get('SELECT * FROM tickets WHERE id = ?', [ticketId], (err, ticket) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!ticket) return res.status(404).json({ error: 'Talep bulunamadı.' });

    const newStatus = status || ticket.status;
    const newPriority = priority || ticket.priority;
    const newNote = adminNote !== undefined ? adminNote : ticket.adminNote;

    db.run(
      'UPDATE tickets SET status = ?, priority = ?, adminNote = ? WHERE id = ?',
      [newStatus, newPriority, newNote, ticketId],
      (updateErr) => {
        if (updateErr) return res.status(500).json({ error: updateErr.message });
        res.status(200).json({ ...ticket, status: newStatus, priority: newPriority, adminNote: newNote });
      }
    );
  });
});

// Talep Sil
app.delete('/api/tickets/:id', (req, res) => {
  const ticketId = parseInt(req.params.id);
  db.run('DELETE FROM tickets WHERE id = ?', [ticketId], function (err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'Silinecek talep bulunamadı.' });
    res.status(200).json({ message: 'Talep başarıyla silindi.' });
  });
});

// Admin İstatistik Özeti
app.get('/api/admin/stats', (req, res) => {
  db.get(
    `SELECT 
      COUNT(*) as totalTickets,
      SUM(CASE WHEN status = 'Open' THEN 1 ELSE 0 END) as openTickets,
      SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END) as resolvedTickets
     FROM tickets`,
    [],
    (err, ticketStats) => {
      if (err) return res.status(500).json({ error: err.message });
      db.get('SELECT COUNT(*) as totalUsers FROM users', [], (uErr, userStats) => {
        if (uErr) return res.status(500).json({ error: uErr.message });
        res.status(200).json({
          totalTickets: ticketStats.totalTickets || 0,
          openTickets: ticketStats.openTickets || 0,
          resolvedTickets: ticketStats.resolvedTickets || 0,
          totalUsers: userStats.totalUsers || 0
        });
      });
    }
  );
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Müşteri Destek API http://localhost:${PORT} üzerinde çalışıyor.`);
  });
}

module.exports = app;