const express = require('express');
const users = require('./users');

const router = express.Router();
const USERNAME_RE = /^[a-zA-Z0-9._-]{3,40}$/;

function isCurrentSessionUser(user, sessionUser) {
  if (!sessionUser || !user) return false;
  if (sessionUser.id && user.id === sessionUser.id) return true;
  return String(user.username || '').toLowerCase() === String(sessionUser.username || '').toLowerCase();
}

function getEffectiveSessionRole(sessionUser) {
  if (!sessionUser) return null;
  if (sessionUser.id && sessionUser.id !== 'env-admin') {
    const live = users.findById(sessionUser.id);
    if (live) return String(live.role || 'admin').toLowerCase();
  }
  return String(sessionUser.role || '').toLowerCase();
}

function requireAdministrator(req, res, next) {
  if (getEffectiveSessionRole(req.session.user) !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Akses ditolak. Hanya role Administrator yang dapat menambah, mengedit, atau menghapus akun.'
    });
  }
  next();
}

function validateInput(body, { requirePassword }) {
  const fullName = String(body.fullName || '').trim();
  const username = String(body.username || '').trim();
  const role = String(body.role || 'admin').trim().toLowerCase();
  const password = String(body.password || '');

  if (!fullName || fullName.length > 100) {
    return { error: 'Nama lengkap wajib diisi (maksimal 100 karakter).' };
  }
  if (!USERNAME_RE.test(username)) {
    return { error: 'Username harus 3-40 karakter (huruf, angka, titik, garis bawah, atau tanda hubung).' };
  }
  if (!users.ALLOWED_ROLES.includes(role)) {
    return { error: 'Role tidak valid.' };
  }
  if (requirePassword && !password) {
    return { error: 'Password wajib diisi.' };
  }
  if (password && (password.length < 4 || password.length > 100)) {
    return { error: 'Password minimal 4 karakter (maksimal 100 karakter).' };
  }

  return { fullName, username, role, password };
}

// Daftar semua akun admin/login (tanpa password)
router.get('/', (req, res) => {
  const currentRole = getEffectiveSessionRole(req.session.user);
  const list = users.readAll().map(u => ({
    ...users.sanitizeUser(u),
    isCurrentUser: isCurrentSessionUser(u, req.session.user)
  }));
  res.json({ success: true, canManage: currentRole === 'admin', currentRole, data: list });
});

// Tambah akun baru (khusus Administrator)
router.post('/', requireAdministrator, (req, res) => {
  const parsed = validateInput(req.body || {}, { requirePassword: true });
  if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });

  const list = users.readAll();
  const duplicate = list.some(u => String(u.username || '').toLowerCase() === parsed.username.toLowerCase());
  if (duplicate) {
    return res.status(409).json({ success: false, message: `Username "${parsed.username}" sudah digunakan.` });
  }

  const now = new Date().toISOString();
  const created = {
    id: users.nextId(list),
    username: parsed.username,
    password: users.hashPassword(parsed.password),
    fullName: parsed.fullName,
    role: parsed.role,
    createdAt: now,
    createdBy: req.session.user.username
  };

  list.push(created);
  users.writeAll(list);

  res.status(201).json({
    success: true,
    message: `Akun "${created.username}" berhasil ditambahkan.`,
    data: { ...users.sanitizeUser(created), isCurrentUser: false }
  });
});

// Edit akun (password opsional: kosong = tetap pakai password lama; khusus Administrator)
router.patch('/:id', requireAdministrator, (req, res) => {
  const list = users.readAll();
  const idx = list.findIndex(u => u.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Akun tidak ditemukan.' });
  }

  const parsed = validateInput(req.body || {}, { requirePassword: false });
  if (parsed.error) return res.status(400).json({ success: false, message: parsed.error });

  const duplicate = list.some((u, i) => i !== idx && String(u.username || '').toLowerCase() === parsed.username.toLowerCase());
  if (duplicate) {
    return res.status(409).json({ success: false, message: `Username "${parsed.username}" sudah digunakan.` });
  }

  const prev = list[idx];
  if (String(prev.role || '').toLowerCase() === 'admin' && parsed.role !== 'admin') {
    const otherAdmins = list.filter((u, i) => i !== idx && String(u.role || '').toLowerCase() === 'admin');
    if (otherAdmins.length === 0) {
      return res.status(400).json({ success: false, message: 'Minimal harus ada 1 akun dengan role Administrator.' });
    }
  }
  const wasCurrent = isCurrentSessionUser(prev, req.session.user);
  const now = new Date().toISOString();

  const updated = {
    ...prev,
    username: parsed.username,
    fullName: parsed.fullName,
    role: parsed.role,
    updatedAt: now,
    updatedBy: req.session.user.username
  };

  if (parsed.password) {
    updated.password = users.hashPassword(parsed.password);
    updated.passwordUpdatedAt = now;
  }

  list[idx] = updated;
  users.writeAll(list);

  const sanitized = users.sanitizeUser(updated);
  if (wasCurrent) {
    req.session.user = sanitized;
  }

  res.json({
    success: true,
    message: `Akun "${updated.username}" berhasil diperbarui.`,
    data: { ...sanitized, isCurrentUser: wasCurrent }
  });
});

// Hapus akun (khusus Administrator)
router.delete('/:id', requireAdministrator, (req, res) => {
  const list = users.readAll();
  const idx = list.findIndex(u => u.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ success: false, message: 'Akun tidak ditemukan.' });
  }

  const target = list[idx];
  if (isCurrentSessionUser(target, req.session.user)) {
    return res.status(400).json({ success: false, message: 'Tidak dapat menghapus akun yang sedang Anda gunakan untuk login.' });
  }
  if (list.length <= 1) {
    return res.status(400).json({ success: false, message: 'Minimal harus ada 1 akun login yang tersisa.' });
  }

  list.splice(idx, 1);
  users.writeAll(list);

  res.json({
    success: true,
    message: `Akun "${target.username}" berhasil dihapus.`
  });
});

module.exports = router;
