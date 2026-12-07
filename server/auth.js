const express = require('express');
const users = require('./users');

const router = express.Router();
const attempts = new Map(); // ip -> { n, until }

function authenticateUser(username, password) {
  const cleanUser = String(username || '').trim();
  const rawPass = String(password || '');
  if (!cleanUser || !rawPass) return null;

  const list = users.readAll();
  const matched = users.findByUsername(cleanUser);

  if (matched) {
    if (users.verifyPassword(rawPass, matched.password)) {
      return users.sanitizeUser(matched);
    }
    const envU = process.env.ADMIN_USER;
    const envP = process.env.ADMIN_PASSWORD;
    if (!matched.passwordUpdatedAt && envU && envP &&
        users.safeEqual(cleanUser.toLowerCase(), envU.trim().toLowerCase()) &&
        users.safeEqual(rawPass, envP)) {
      return users.sanitizeUser(matched);
    }
    return null;
  }

  // Fallback jika data/users.json kosong dan kredensial .env dipakai
  if (list.length === 0 && process.env.ADMIN_USER && process.env.ADMIN_PASSWORD) {
    if (users.safeEqual(cleanUser.toLowerCase(), process.env.ADMIN_USER.trim().toLowerCase()) &&
        users.safeEqual(rawPass, process.env.ADMIN_PASSWORD)) {
      return {
        id: 'env-admin',
        username: process.env.ADMIN_USER.trim(),
        fullName: 'Administrator',
        role: 'admin'
      };
    }
  }

  return null;
}

router.post('/login', (req, res) => {
  const rec = attempts.get(req.ip) || { n: 0, until: 0 };
  if (rec.until > Date.now()) {
    const menit = Math.ceil((rec.until - Date.now()) / 60000);
    return res.status(429).json({ success: false, message: `Terlalu banyak percobaan. Coba lagi dalam ${menit} menit.` });
  }

  const { username = '', password = '' } = req.body || {};
  const account = authenticateUser(username, password);

  if (!account) {
    rec.n += 1;
    if (rec.n >= 5) { rec.until = Date.now() + 5 * 60 * 1000; rec.n = 0; }
    attempts.set(req.ip, rec);
    return res.status(401).json({ success: false, message: 'Username atau password salah.' });
  }

  attempts.delete(req.ip);
  req.session.regenerate((err) => {
    if (err) return res.status(500).json({ success: false, message: 'Gagal membuat sesi.' });
    req.session.user = account;
    res.json({ success: true, user: account });
  });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.json({ success: true });
  });
});

router.get('/me', (req, res) => {
  if (!req.session.user) return res.status(401).json({ success: false });
  if (req.session.user.id && req.session.user.id !== 'env-admin') {
    const fresh = users.findById(req.session.user.id);
    if (!fresh) {
      return req.session.destroy(() => {
        res.clearCookie('connect.sid');
        res.status(401).json({ success: false });
      });
    }
    req.session.user = users.sanitizeUser(fresh);
  }
  res.json({ success: true, user: req.session.user, canAccessDirect: hasDirectAccess(req.session.user) });
});

const DIRECT_ALLOWED_ROLES = ['operasional', 'admin'];

function getEffectiveRole(sessionUser) {
  if (!sessionUser) return null;
  if (sessionUser.id && sessionUser.id !== 'env-admin') {
    const live = users.findById(sessionUser.id);
    if (live) return String(live.role || '').toLowerCase();
  }
  return String(sessionUser.role || '').toLowerCase();
}

function hasDirectAccess(sessionUser) {
  return DIRECT_ALLOWED_ROLES.includes(getEffectiveRole(sessionUser));
}

// Untuk halaman HTML: belum login -> redirect ke /login
function requireAuthPage(req, res, next) {
  if (req.session && req.session.user) return next();
  res.redirect('/login');
}

// Untuk API & file upload: belum login -> 401
function requireAuthApi(req, res, next) {
  if (req.session && req.session.user) return next();
  res.status(401).json({ success: false, message: 'Sesi habis. Silakan login lagi.' });
}

// Khusus halaman Karyawan Direct: hanya Divisi Operasional (& Administrator), HRD & GA ditolak (403)
function requireDirectAccessPage(req, res, next) {
  if (!req.session || !req.session.user) return res.redirect('/login');
  if (hasDirectAccess(req.session.user)) return next();
  const roleNames = { hrd: 'Staff HRD', ga: 'General Affair', admin: 'Administrator', operasional: 'Divisi Operasional' };
  const roleLabel = roleNames[getEffectiveRole(req.session.user)] || getEffectiveRole(req.session.user) || '-';
  res.status(403).type('html').send(`<!DOCTYPE html>
<html lang="id"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Akses Ditolak – PT SHELTER INDONESIA</title>
<link rel="icon" type="image/jpeg" href="/logo.jpeg">
<link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
<link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
<link rel="stylesheet" href="/portal.css"><script src="/theme.js"></script></head>
<body class="d-flex align-items-center justify-content-center min-vh-100 p-3">
<div class="panel-card bg-white border rounded-4 p-4 p-sm-5 text-center shadow" style="max-width:460px">
  <div class="mx-auto mb-3 d-grid place-items-center rounded-circle" style="width:68px;height:68px;background:#FEE2E2;color:#DC2626;font-size:2rem;display:grid;place-items:center"><i class="bi bi-shield-lock-fill"></i></div>
  <h1 class="h4 fw-bold mb-2">Akses Ditolak</h1>
  <p class="text-secondary mb-3">Halaman <strong>Karyawan Direct</strong> hanya dapat diakses oleh posisi <strong>Divisi Operasional</strong> dan <strong>Administrator</strong>. Akun Anda saat ini terdaftar sebagai <strong>${roleLabel}</strong>.</p>
  <a href="/" class="btn btn-primary px-4"><i class="bi bi-arrow-left me-2"></i>Kembali ke Portal</a>
</div></body></html>`);
}

// Khusus API Karyawan Direct: belum login -> 401, HRD & GA -> 403
function requireDirectAccessApi(req, res, next) {
  if (!req.session || !req.session.user) {
    return res.status(401).json({ success: false, message: 'Sesi habis. Silakan login lagi.' });
  }
  if (!hasDirectAccess(req.session.user)) {
    return res.status(403).json({
      success: false,
      message: 'Akses ditolak. Halaman Karyawan Direct hanya untuk Divisi Operasional (HRD & General Affair tidak diizinkan).'
    });
  }
  next();
}

module.exports = {
  router,
  requireAuthPage,
  requireAuthApi,
  requireDirectAccessPage,
  requireDirectAccessApi,
  hasDirectAccess,
  getEffectiveRole
};
