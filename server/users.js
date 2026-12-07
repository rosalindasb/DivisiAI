const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'users.json');

const ALLOWED_ROLES = ['admin', 'hrd', 'ga', 'operasional'];

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    const seed = [];
    if (process.env.ADMIN_USER && process.env.ADMIN_PASSWORD) {
      seed.push({
        id: 'usr-001',
        username: String(process.env.ADMIN_USER).trim(),
        password: hashPassword(process.env.ADMIN_PASSWORD),
        fullName: 'Administrator',
        role: 'admin',
        createdAt: new Date().toISOString()
      });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(seed, null, 2), 'utf8');
  }
}

function readAll() {
  ensureDataFile();
  try {
    const raw = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function writeAll(users) {
  ensureDataFile();
  fs.writeFileSync(DATA_FILE, JSON.stringify(users, null, 2), 'utf8');
}

function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `scrypt:${salt}:${hash}`;
}

function verifyPassword(input, stored) {
  if (!stored) return false;
  const s = String(stored);
  if (s.startsWith('scrypt:')) {
    const parts = s.split(':');
    if (parts.length !== 3) return false;
    const [, salt, expectedHex] = parts;
    const derived = crypto.scryptSync(String(input), salt, 64);
    const expected = Buffer.from(expectedHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  }
  return safeEqual(input, s);
}

function sanitizeUser(user) {
  return {
    id: user.id,
    username: user.username,
    fullName: user.fullName || user.username,
    role: user.role || 'admin',
    createdAt: user.createdAt || null,
    updatedAt: user.updatedAt || null
  };
}

function findByUsername(username) {
  const target = String(username || '').trim().toLowerCase();
  if (!target) return null;
  return readAll().find(u => String(u.username || '').trim().toLowerCase() === target) || null;
}

function findById(id) {
  return readAll().find(u => u.id === id) || null;
}

function nextId(users) {
  const max = users.reduce((m, u) => {
    const match = /^usr-(\d+)$/.exec(String(u.id || ''));
    return match ? Math.max(m, parseInt(match[1], 10)) : m;
  }, 0);
  return `usr-${String(max + 1).padStart(3, '0')}`;
}

module.exports = {
  ALLOWED_ROLES,
  readAll,
  writeAll,
  safeEqual,
  hashPassword,
  verifyPassword,
  sanitizeUser,
  findByUsername,
  findById,
  nextId
};
