const express = require('express');
const multer = require('multer');
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const router = express.Router();

const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'assets.json');
const SEQ_FILE = path.join(DATA_DIR, 'assets-seq.json');
const PHOTO_DIR = path.join(__dirname, '..', 'uploads', 'assets');
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(PHOTO_DIR, { recursive: true });

const CODE_RE = /^AST-(?:[A-Z0-9]{1,8}-)?\d{4}-\d{4}$/;
const EXT = { 'image/jpeg': '.jpg', 'image/jpg': '.jpg', 'image/pjpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const MAX_PHOTOS = 10;
const KONDISI_VALID = ['Baik', 'Service', 'Tidak Baik', 'Tidak Terpakai'];

function readAll() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } catch { return []; }
}
function writeAll(list) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2));
}
function getPhotos(asset) {
  if (!asset) return [];
  if (Array.isArray(asset.photos) && asset.photos.length) return asset.photos;
  return asset.photoPath ? [asset.photoPath] : [];
}
function formatCategoryLabel(raw) {
  const clean = String(raw || '').trim().replace(/\s+/g, ' ');
  if (!clean) return 'Lainnya';
  return clean.replace(/\b\w/g, c => c.toUpperCase());
}
function inferCategory(category, name) {
  const c = String(category || '').trim();
  if (c) return formatCategoryLabel(c);
  const n = String(name || '').trim().replace(/\s+/g, ' ');
  if (!n) return 'Lainnya';
  return formatCategoryLabel(n.split(' ')[0]);
}
function normalizeAsset(asset) {
  const photos = getPhotos(asset);
  const category = inferCategory(asset.category, asset.name);
  return {
    ...asset,
    category,
    photoPath: photos[0] || asset.photoPath || '',
    photos
  };
}
function abbreviateAssetName(name) {
  const words = String(name || '')
    .toUpperCase()
    .replace(/[^A-Z0-9\s]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return 'GEN';
  if (words.length >= 2) {
    return words.slice(0, 4).map(w => w[0]).join('');
  }
  const w = words[0];
  if (w.length <= 3) return w;
  const consonants = w[0] + w.slice(1).replace(/[AEIOU]/g, '');
  if (consonants.length >= 3) return consonants.slice(0, 3);
  return w.slice(0, 3);
}
function nextCode(list, name) {
  const year = Math.max(new Date().getFullYear(), parseInt(process.env.ASSET_CODE_YEAR, 10) || 2027);
  const abbr = abbreviateAssetName(name);
  const prefix = `AST-${abbr}-${year}-`;
  const seqKey = `${abbr}-${year}`;
  const maxInList = list
    .filter(a => String(a.code || '').startsWith(prefix))
    .reduce((m, a) => Math.max(m, parseInt(String(a.code).slice(prefix.length), 10) || 0), 0);

  let seqData = {};
  try { seqData = JSON.parse(fs.readFileSync(SEQ_FILE, 'utf8')); } catch {}
  const lastSeq = maxInList === 0 ? 0 : (Number.isInteger(seqData[seqKey]) ? seqData[seqKey] : 0);
  const nextNum = Math.max(maxInList, lastSeq) + 1;
  seqData[seqKey] = nextNum;
  fs.writeFileSync(SEQ_FILE, JSON.stringify(seqData, null, 2));

  return `${prefix}${String(nextNum).padStart(4, '0')}`;
}
function removePhoto(photoPath) {
  if (!photoPath) return;
  fs.unlink(path.join(PHOTO_DIR, path.basename(photoPath)), () => {});
}

function makeUpload() {
  return multer({
    storage: multer.diskStorage({
      destination: PHOTO_DIR,
      filename: (req, file, cb) => cb(null, crypto.randomBytes(12).toString('hex') + EXT[file.mimetype])
    }),
    limits: { fileSize: 5 * 1024 * 1024, files: MAX_PHOTOS },
    fileFilter: (req, file, cb) => cb(null, !!EXT[file.mimetype])
  }).fields([{ name: 'photos', maxCount: MAX_PHOTOS }, { name: 'photo', maxCount: MAX_PHOTOS }]);
}

function collectFiles(req) {
  if (req.file) return [req.file];
  if (!req.files) return [];
  return [...(req.files.photos || []), ...(req.files.photo || [])];
}

const uploadMany = makeUpload();

// Daftar aset
router.get('/', (req, res) => {
  const data = readAll().map(normalizeAsset).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  res.json({ success: true, data });
});

// Tambah aset (multipart: name, quantity, kondisi, lokasi, photos[])
router.post('/', (req, res) => {
  uploadMany(req, res, (err) => {
    const files = collectFiles(req);
    const fail = (status, message) => {
      files.forEach(f => removePhoto(f.filename));
      return res.status(status).json({ success: false, message });
    };
    if (err) {
      console.error('Upload aset error:', err);
      if (err.code === 'LIMIT_FILE_SIZE') return fail(400, 'Ukuran setiap foto maksimal 5 MB.');
      if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
        return fail(400, `Maksimal ${MAX_PHOTOS} foto per aset.`);
      }
      return fail(400, `Gagal mengunggah foto: ${err.message || 'kesalahan server'}`);
    }

    const name = String(req.body.name || '').trim();
    const category = inferCategory(req.body.category, name);
    const quantity = parseInt(req.body.quantity, 10);
    const kondisi = String(req.body.kondisi || 'Baik').trim();
    const lokasi = String(req.body.lokasi || '').trim();

    if (!name || name.length > 100) return fail(400, 'Nama aset wajib diisi (maksimal 100 karakter).');
    if (category.length > 50) return fail(400, 'Jenis aset maksimal 50 karakter.');
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100000) return fail(400, 'Jumlah harus berupa angka bulat minimal 1.');
    if (!KONDISI_VALID.includes(kondisi)) return fail(400, 'Kondisi tidak valid.');
    if (!files.length) return fail(400, 'Minimal 1 foto aset wajib diunggah (JPG, PNG, atau WEBP).');
    if (files.length > MAX_PHOTOS) return fail(400, `Maksimal ${MAX_PHOTOS} foto per aset.`);

    const photos = files.map(f => `/uploads/assets/${f.filename}`);
    const list = readAll();
    const asset = {
      code: nextCode(list, category),
      name,
      category,
      quantity,
      kondisi,
      lokasi,
      photoPath: photos[0],
      photos,
      createdAt: new Date().toISOString(),
      createdBy: req.session.user.username
    };
    list.push(asset);
    writeAll(list);
    res.json({ success: true, message: `Aset tersimpan dengan kode ${asset.code}`, data: normalizeAsset(asset) });
  });
});

// Gambar QR (PNG) -> isi QR = kode aset
router.get('/:code/qr', async (req, res) => {
  const { code } = req.params;
  if (!CODE_RE.test(code) || !readAll().some(a => a.code === code)) return res.status(404).end();
  const png = await QRCode.toBuffer(code, { width: 480, margin: 2, errorCorrectionLevel: 'M' });
  res.type('png').send(png);
});

// Cari aset by kode (dipakai fitur scan)
router.get('/:code', (req, res) => {
  const code = String(req.params.code).trim().toUpperCase();
  const asset = CODE_RE.test(code) && readAll().find(a => a.code === code);
  if (!asset) return res.status(404).json({ success: false, message: `Aset dengan kode ${code} tidak ditemukan.` });
  res.json({ success: true, data: normalizeAsset(asset) });
});

// Edit aset (PATCH - mendukung tambah/hapus beberapa foto)
router.patch('/:code', (req, res) => {
  uploadMany(req, res, (err) => {
    const files = collectFiles(req);
    const fail = (status, message) => {
      files.forEach(f => removePhoto(f.filename));
      return res.status(status).json({ success: false, message });
    };
    if (err) {
      console.error('Upload aset error:', err);
      if (err.code === 'LIMIT_FILE_SIZE') return fail(400, 'Ukuran setiap foto maksimal 5 MB.');
      if (err.code === 'LIMIT_FILE_COUNT' || err.code === 'LIMIT_UNEXPECTED_FILE') {
        return fail(400, `Maksimal ${MAX_PHOTOS} foto per aset.`);
      }
      return fail(400, `Gagal mengunggah foto: ${err.message || 'kesalahan server'}`);
    }

    const code = String(req.params.code).trim().toUpperCase();
    const list = readAll();
    const idx = list.findIndex(a => a.code === code);
    if (idx === -1) return fail(404, 'Aset tidak ditemukan.');

    const name = String(req.body.name || '').trim();
    const category = inferCategory(
      req.body.category !== undefined ? req.body.category : list[idx].category,
      name
    );
    const quantity = parseInt(req.body.quantity, 10);
    const kondisi = String(req.body.kondisi || list[idx].kondisi || 'Baik').trim();
    const lokasi = String(req.body.lokasi !== undefined ? req.body.lokasi : list[idx].lokasi || '').trim();

    if (!name || name.length > 100) return fail(400, 'Nama aset wajib diisi.');
    if (category.length > 50) return fail(400, 'Jenis aset maksimal 50 karakter.');
    if (!Number.isInteger(quantity) || quantity < 1) return fail(400, 'Jumlah tidak valid.');
    if (!KONDISI_VALID.includes(kondisi)) return fail(400, 'Kondisi tidak valid.');

    const prevPhotos = getPhotos(list[idx]);
    const uploadedPaths = files.map(f => `/uploads/assets/${f.filename}`);
    let nextPhotos = prevPhotos;

    if (req.body.keepPhotos !== undefined) {
      let kept = [];
      try {
        const parsed = JSON.parse(req.body.keepPhotos);
        if (!Array.isArray(parsed)) return fail(400, 'Format foto tidak valid.');
        kept = parsed.filter(p => prevPhotos.includes(p));
      } catch {
        return fail(400, 'Format foto tidak valid.');
      }
      nextPhotos = [...kept, ...uploadedPaths];
    } else if (uploadedPaths.length) {
      nextPhotos = uploadedPaths;
    }

    if (!nextPhotos.length) return fail(400, 'Minimal harus ada 1 foto aset.');
    if (nextPhotos.length > MAX_PHOTOS) return fail(400, `Maksimal ${MAX_PHOTOS} foto per aset.`);

    prevPhotos.filter(p => !nextPhotos.includes(p)).forEach(removePhoto);

    list[idx] = {
      ...list[idx],
      name,
      category,
      quantity,
      kondisi,
      lokasi,
      photoPath: nextPhotos[0],
      photos: nextPhotos,
      updatedAt: new Date().toISOString(),
      updatedBy: req.session.user.username
    };
    writeAll(list);
    res.json({ success: true, message: `Aset ${code} berhasil diperbarui.`, data: normalizeAsset(list[idx]) });
  });
});

// Hapus seluruh aset dalam 1 folder (berdasarkan jenis/category)
router.delete('/folder/:category', (req, res) => {
  const target = inferCategory(decodeURIComponent(req.params.category || ''), '').toLowerCase();
  const list = readAll();
  const removed = [];
  const kept = [];
  for (const item of list) {
    if (inferCategory(item.category, item.name).toLowerCase() === target) {
      removed.push(item);
    } else {
      kept.push(item);
    }
  }
  if (!removed.length) {
    return res.status(404).json({ success: false, message: 'Folder aset tidak ditemukan.' });
  }
  writeAll(kept);
  removed.forEach(item => getPhotos(item).forEach(removePhoto));
  res.json({
    success: true,
    deletedCount: removed.length,
    message: `Folder "${inferCategory(decodeURIComponent(req.params.category || ''), '')}" (${removed.length} data aset) berhasil dihapus.`
  });
});

// Hapus aset
router.delete('/:code', (req, res) => {
  const code = String(req.params.code).trim().toUpperCase();
  const list = readAll();
  const idx = list.findIndex(a => a.code === code);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Aset tidak ditemukan.' });
  const [removed] = list.splice(idx, 1);
  writeAll(list);
  getPhotos(removed).forEach(removePhoto);
  res.json({ success: true, message: 'Aset dihapus.' });
});

module.exports = router;
