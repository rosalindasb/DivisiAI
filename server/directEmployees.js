const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { requireDirectAccessApi } = require('./auth');
const {
  buildContractSummary,
  buildSiteContractDetail,
  parseValidYmd
} = require('./contractMonitoring');

const router = express.Router();

const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'direct-employees.json');
const DEPT_FILE = path.join(DATA_DIR, 'direct-departments.json');
const DOC_DIR = path.join(__dirname, '..', 'uploads', 'direct-docs');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(DOC_DIR, { recursive: true });

const REQUIRED_DOCS = [
  { key: 'pkwt', label: 'PKWT' },
  { key: 'bpjsKesehatan', label: 'BPJS Kesehatan' },
  { key: 'bpjsKetenagakerjaan', label: 'BPJS Ketenagakerjaan' }
];

const DOC_EXT = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/pjpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'application/pdf': '.pdf'
};

const VALID_CONTRACT_STATUS = ['Aktif', 'Kontrak Habis', 'Cut Off'];

function normalizeContractStatus(status) {
  const s = String(status || '').trim();
  if (s === 'Kontrak Habis') return 'Kontrak Habis';
  if (s === 'Cut Off') return 'Cut Off';
  return 'Aktif';
}

function readAll() {
  try {
    const raw = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

function writeAll(list) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(list, null, 2), 'utf8');
}

function readDepts() {
  try {
    const raw = JSON.parse(fs.readFileSync(DEPT_FILE, 'utf8'));
    return Array.isArray(raw) ? raw : [];
  } catch {
    return ['Operasional', 'Labour Supply', 'Security', 'Cleaning Service', 'Driver & Logistik'];
  }
}

function writeDepts(list) {
  fs.writeFileSync(DEPT_FILE, JSON.stringify(list, null, 2), 'utf8');
}

function removeDocFile(filePath) {
  if (!filePath) return;
  fs.unlink(path.join(DOC_DIR, path.basename(filePath)), () => {});
}

function computeCompleteness(emp) {
  const docs = emp.docs || {};
  const missing = [];
  const complete = [];
  const missingItems = [];
  const completeItems = [];
  for (const d of REQUIRED_DOCS) {
    if (docs[d.key] && (docs[d.key].path || docs[d.key].originalName)) {
      complete.push(d.label);
      completeItems.push({ key: d.key, label: d.label });
    } else {
      missing.push(d.label);
      missingItems.push({ key: d.key, label: d.label });
    }
  }
  const extraCount = Array.isArray(docs.lainnya) ? docs.lainnya.length : 0;
  return {
    missing,
    complete,
    missingItems,
    completeItems,
    extraCount,
    isComplete: missing.length === 0
  };
}

function normalizeEmployee(emp) {
  const docs = emp.docs && typeof emp.docs === 'object' ? emp.docs : {};
  const normalizedDocs = {
    pkwt: docs.pkwt || null,
    bpjsKesehatan: docs.bpjsKesehatan || null,
    bpjsKetenagakerjaan: docs.bpjsKetenagakerjaan || null,
    signature: docs.signature || null,
    lainnya: Array.isArray(docs.lainnya) ? docs.lainnya : []
  };
  const statusKontrak = normalizeContractStatus(emp.statusKontrak);
  const completeness = computeCompleteness({ ...emp, docs: normalizedDocs });
  const tandaTangan = String(emp.tandaTangan || (normalizedDocs.signature && normalizedDocs.signature.path) || '').trim();
  const doj = parseValidYmd(emp.doj) || '';
  return {
    ...emp,
    statusKontrak,
    statusPtkp: String(emp.statusPtkp || '').trim(),
    doj,
    tandaTangan,
    docs: normalizedDocs,
    history: Array.isArray(emp.history) ? emp.history : [],
    completeness
  };
}

function nextId(list) {
  const max = list.reduce((m, e) => {
    const match = /^emp-(\d+)$/.exec(String(e.id || ''));
    return match ? Math.max(m, parseInt(match[1], 10)) : m;
  }, 0);
  return `emp-${String(max + 1).padStart(3, '0')}`;
}

const uploadDoc = multer({
  storage: multer.diskStorage({
    destination: DOC_DIR,
    filename: (req, file, cb) => cb(null, crypto.randomBytes(12).toString('hex') + (DOC_EXT[file.mimetype] || '.bin'))
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => cb(null, !!DOC_EXT[file.mimetype])
}).single('file');

// Semua endpoint Karyawan Direct wajib login & khusus Divisi Operasional (+ Administrator)
router.use(requireDirectAccessApi);

// GET /api/direct-employees
router.get('/', (req, res) => {
  const list = readAll().map(normalizeEmployee);
  const incomplete = list.filter(e => !e.completeness.isComplete).length;
  const complete = list.length - incomplete;
  const activeContract = list.filter(e => e.statusKontrak === 'Aktif').length;
  const expiredContract = list.filter(e => e.statusKontrak === 'Kontrak Habis').length;

  res.json({
    success: true,
    data: list,
    departments: readDepts(),
    stats: {
      total: list.length,
      incomplete,
      complete,
      activeContract,
      expiredContract
    }
  });
});

// GET /api/direct-employees/contracts/summary (3 kartu + agregasi Level 1 per site)
router.get('/contracts/summary', (req, res) => {
  const list = readAll().map(normalizeEmployee);
  const summary = buildContractSummary(list, {
    windowDays: req.query.windowDays
  });
  res.json({ success: true, ...summary });
});

// GET /api/direct-employees/contracts/site (Level 2 detail karyawan pada satu site)
router.get('/contracts/site', (req, res) => {
  const list = readAll().map(normalizeEmployee);
  const detail = buildSiteContractDetail(list, {
    siteBisnis: req.query.siteBisnis,
    bisnisUnit: req.query.bisnisUnit,
    branch: req.query.branch,
    status: req.query.status
  }, {
    windowDays: req.query.windowDays
  });
  res.json({ success: true, ...detail });
});

// POST /api/direct-employees/contracts/renew (Perpanjang PKWT satuan / massal)
router.post('/contracts/renew', (req, res) => {
  const b = req.body || {};
  const ids = Array.isArray(b.ids) ? [...new Set(b.ids.map(x => String(x || '').trim()).filter(Boolean))] : [];
  const kontrakMulai = parseValidYmd(b.kontrakMulai);
  const kontrakBerakhir = parseValidYmd(b.kontrakBerakhir);
  const note = String(b.note || '').trim();

  if (!ids.length) {
    return res.status(400).json({ success: false, message: 'Pilih minimal 1 karyawan untuk diperpanjang PKWT-nya.' });
  }
  if (!kontrakMulai || !kontrakBerakhir) {
    return res.status(400).json({ success: false, message: 'Tanggal mulai dan akhir kontrak baru wajib diisi dengan format valid.' });
  }
  if (kontrakBerakhir < kontrakMulai) {
    return res.status(400).json({ success: false, message: 'Tanggal akhir kontrak baru tidak boleh lebih awal dari tanggal mulai.' });
  }

  const list = readAll();
  const idSet = new Set(ids);
  const now = new Date().toISOString();
  const updatedRows = [];

  for (let i = 0; i < list.length; i++) {
    if (!idSet.has(list[i].id)) continue;
    const prev = list[i];
    const prevPeriod = `${prev.kontrakMulai || '-'} s/d ${prev.kontrakBerakhir || '-'}`;
    const newPeriod = `${kontrakMulai} s/d ${kontrakBerakhir}`;
    const history = Array.isArray(prev.history) ? [...prev.history] : [];
    history.unshift({
      date: now,
      action: 'Perpanjangan PKWT',
      note: `Periode: ${prevPeriod} → ${newPeriod}${note ? ` | ${note}` : ''}`,
      by: req.session.user.username
    });
    list[i] = {
      ...prev,
      statusKontrak: 'Aktif',
      kontrakMulai,
      kontrakBerakhir,
      history: history.slice(0, 50),
      updatedAt: now,
      updatedBy: req.session.user.username
    };
    updatedRows.push(normalizeEmployee(list[i]));
  }

  if (!updatedRows.length) {
    return res.status(404).json({ success: false, message: 'Data karyawan yang dipilih tidak ditemukan.' });
  }

  writeAll(list);
  const summary = buildContractSummary(list.map(normalizeEmployee));

  res.json({
    success: true,
    message: `Perpanjangan PKWT berhasil untuk ${updatedRows.length} karyawan.`,
    updatedCount: updatedRows.length,
    updated: updatedRows,
    summary
  });
});

// POST /api/direct-employees
router.post('/', (req, res) => {
  const b = req.body || {};
  const fullName = String(b.fullName || '').trim();
  const nikKtp = String(b.nikKtp || '').trim();
  const employeeId = String(b.employeeId || '').trim();
  const branch = String(b.branch || '').trim();
  const bisnisUnit = String(b.bisnisUnit || '').trim();
  const siteBisnis = String(b.siteBisnis || '').trim();
  const jabatan = String(b.jabatan || '').trim();
  const departemen = String(b.departemen || '').trim();
  const kotaKtp = String(b.kotaKtp || '').trim();
  const kecamatanKtp = String(b.kecamatanKtp || '').trim();
  const desaKtp = String(b.desaKtp || '').trim();
  const statusKontrak = VALID_CONTRACT_STATUS.includes(String(b.statusKontrak || '').trim())
    ? String(b.statusKontrak).trim()
    : 'Aktif';
  const statusPtkp = String(b.statusPtkp || '').trim();
  const doj = parseValidYmd(b.doj) || '';
  const tandaTangan = String(b.tandaTangan || '').trim();
  const kontrakMulai = parseValidYmd(b.kontrakMulai) || '';
  const kontrakBerakhir = parseValidYmd(b.kontrakBerakhir) || '';
  const noHp = String(b.noHp || '').trim();
  const alamat = String(b.alamat || '').trim();

  if (!fullName || fullName.length > 120) {
    return res.status(400).json({ success: false, message: 'Nama lengkap wajib diisi (maks. 120 karakter).' });
  }
  if (!nikKtp || !/^\d{8,20}$/.test(nikKtp)) {
    return res.status(400).json({ success: false, message: 'NIK KTP wajib diisi berupa 8–20 digit angka.' });
  }
  if (!siteBisnis) {
    return res.status(400).json({ success: false, message: 'Site Bisnis wajib diisi.' });
  }

  const list = readAll();
  if (list.some(e => String(e.nikKtp) === nikKtp)) {
    return res.status(409).json({ success: false, message: `NIK KTP ${nikKtp} sudah terdaftar.` });
  }

  const now = new Date().toISOString();
  const created = {
    id: nextId(list),
    employeeId,
    nikKtp,
    fullName,
    branch,
    bisnisUnit,
    siteBisnis,
    jabatan,
    departemen,
    kotaKtp,
    kecamatanKtp,
    desaKtp,
    statusKontrak,
    statusPtkp,
    doj,
    tandaTangan,
    kontrakMulai,
    kontrakBerakhir,
    noHp,
    alamat,
    docs: {
      pkwt: null,
      bpjsKesehatan: null,
      bpjsKetenagakerjaan: null,
      signature: null,
      lainnya: []
    },
    history: [
      {
        date: now,
        action: 'Data Karyawan Ditambahkan',
        note: `Site: ${siteBisnis}${jabatan ? ` • Jabatan: ${jabatan}` : ''}`,
        by: req.session.user.username
      }
    ],
    createdAt: now,
    createdBy: req.session.user.username
  };

  list.unshift(created);
  writeAll(list);

  // Jika departemen baru belum ada di daftar departemen, tambahkan otomatis
  if (departemen) {
    const depts = readDepts();
    if (!depts.some(d => d.toLowerCase() === departemen.toLowerCase())) {
      depts.push(departemen);
      writeDepts(depts);
    }
  }

  res.status(201).json({
    success: true,
    message: `Karyawan "${fullName}" berhasil ditambahkan.`,
    data: normalizeEmployee(created)
  });
});

// PATCH /api/direct-employees/:id
router.patch('/:id', (req, res) => {
  const list = readAll();
  const idx = list.findIndex(e => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Data karyawan tidak ditemukan.' });

  const prev = list[idx];
  const b = req.body || {};
  const fullName = String(b.fullName !== undefined ? b.fullName : prev.fullName).trim();
  const nikKtp = String(b.nikKtp !== undefined ? b.nikKtp : prev.nikKtp).trim();
  const siteBisnis = String(b.siteBisnis !== undefined ? b.siteBisnis : prev.siteBisnis).trim();

  if (!fullName || fullName.length > 120) {
    return res.status(400).json({ success: false, message: 'Nama lengkap wajib diisi.' });
  }
  if (!nikKtp || !/^\d{8,20}$/.test(nikKtp)) {
    return res.status(400).json({ success: false, message: 'NIK KTP harus berupa 8–20 digit angka.' });
  }
  if (list.some((e, i) => i !== idx && String(e.nikKtp) === nikKtp)) {
    return res.status(409).json({ success: false, message: `NIK KTP ${nikKtp} sudah digunakan karyawan lain.` });
  }

  const nextStatus = b.statusKontrak !== undefined
    ? (VALID_CONTRACT_STATUS.includes(String(b.statusKontrak).trim()) ? String(b.statusKontrak).trim() : prev.statusKontrak)
    : prev.statusKontrak;

  const nextDept = b.departemen !== undefined ? String(b.departemen).trim() : (prev.departemen || '');
  const now = new Date().toISOString();
  const changes = [];
  if (nextStatus !== prev.statusKontrak) changes.push(`Status kontrak: ${prev.statusKontrak} → ${nextStatus}`);
  if (siteBisnis !== prev.siteBisnis) changes.push(`Site: ${prev.siteBisnis || '-'} → ${siteBisnis || '-'}`);
  if ((b.jabatan !== undefined ? String(b.jabatan).trim() : prev.jabatan) !== prev.jabatan) {
    changes.push(`Jabatan: ${prev.jabatan || '-'} → ${String(b.jabatan).trim() || '-'}`);
  }

  const history = Array.isArray(prev.history) ? [...prev.history] : [];
  history.unshift({
    date: now,
    action: 'Perubahan Data Karyawan',
    note: changes.length ? changes.join(' | ') : (String(b.historyNote || '').trim() || 'Pembaruan profil karyawan'),
    by: req.session.user.username
  });

  const updated = {
    ...prev,
    employeeId: b.employeeId !== undefined ? String(b.employeeId).trim() : (prev.employeeId || ''),
    nikKtp,
    fullName,
    branch: b.branch !== undefined ? String(b.branch).trim() : (prev.branch || ''),
    bisnisUnit: b.bisnisUnit !== undefined ? String(b.bisnisUnit).trim() : (prev.bisnisUnit || ''),
    siteBisnis,
    jabatan: b.jabatan !== undefined ? String(b.jabatan).trim() : (prev.jabatan || ''),
    departemen: nextDept,
    kotaKtp: b.kotaKtp !== undefined ? String(b.kotaKtp).trim() : (prev.kotaKtp || ''),
    kecamatanKtp: b.kecamatanKtp !== undefined ? String(b.kecamatanKtp).trim() : (prev.kecamatanKtp || ''),
    desaKtp: b.desaKtp !== undefined ? String(b.desaKtp).trim() : (prev.desaKtp || ''),
    statusKontrak: nextStatus,
    statusPtkp: b.statusPtkp !== undefined ? String(b.statusPtkp).trim() : (prev.statusPtkp || ''),
    doj: b.doj !== undefined ? (parseValidYmd(b.doj) || '') : (parseValidYmd(prev.doj) || ''),
    tandaTangan: b.tandaTangan !== undefined ? String(b.tandaTangan).trim() : (prev.tandaTangan || ''),
    kontrakMulai: b.kontrakMulai !== undefined ? (parseValidYmd(b.kontrakMulai) || '') : (prev.kontrakMulai || ''),
    kontrakBerakhir: b.kontrakBerakhir !== undefined ? (parseValidYmd(b.kontrakBerakhir) || '') : (prev.kontrakBerakhir || ''),
    noHp: b.noHp !== undefined ? String(b.noHp).trim() : (prev.noHp || ''),
    alamat: b.alamat !== undefined ? String(b.alamat).trim() : (prev.alamat || ''),
    history: history.slice(0, 50),
    updatedAt: now,
    updatedBy: req.session.user.username
  };

  list[idx] = updated;
  writeAll(list);

  if (nextDept) {
    const depts = readDepts();
    if (!depts.some(d => d.toLowerCase() === nextDept.toLowerCase())) {
      depts.push(nextDept);
      writeDepts(depts);
    }
  }

  res.json({
    success: true,
    message: `Data karyawan "${fullName}" berhasil diperbarui.`,
    data: normalizeEmployee(updated)
  });
});

// POST /api/direct-employees/:id/docs (Upload dokumen karyawan)
router.post('/:id/docs', (req, res) => {
  uploadDoc(req, res, (err) => {
    const fail = (status, message) => {
      if (req.file) removeDocFile(req.file.filename);
      return res.status(status).json({ success: false, message });
    };
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') return fail(400, 'Ukuran file maksimal 5 MB.');
      return fail(400, `Gagal mengunggah dokumen: ${err.message || 'kesalahan server'}`);
    }

    const list = readAll();
    const idx = list.findIndex(e => e.id === req.params.id);
    if (idx === -1) return fail(404, 'Data karyawan tidak ditemukan.');

    const docType = String((req.body && req.body.docType) || '').trim();
    const docLabel = String((req.body && req.body.docLabel) || '').trim();
    const validKeys = [...REQUIRED_DOCS.map(d => d.key), 'signature', 'lainnya'];

    if (!validKeys.includes(docType)) {
      return fail(400, 'Jenis dokumen tidak valid.');
    }
    if (!req.file) {
      return fail(400, 'File dokumen wajib dipilih (PDF, JPG, PNG, atau WEBP).');
    }

    const emp = list[idx];
    const docs = emp.docs && typeof emp.docs === 'object' ? { ...emp.docs } : {};
    const now = new Date().toISOString();
    const fileInfo = {
      path: `/uploads/direct-docs/${req.file.filename}`,
      originalName: req.file.originalname,
      label: docType === 'lainnya'
        ? (docLabel || req.file.originalname)
        : (docType === 'signature' ? 'Tanda Tangan' : (REQUIRED_DOCS.find(d => d.key === docType)?.label || docType)),
      uploadedAt: now,
      uploadedBy: req.session.user.username
    };

    let nextTandaTangan = emp.tandaTangan || '';
    if (docType === 'lainnya') {
      const replacePath = String((req.body && req.body.replacePath) || '').trim();
      const arr = Array.isArray(docs.lainnya) ? [...docs.lainnya] : [];
      const repIdx = replacePath ? arr.findIndex(d => d.path === replacePath) : -1;
      if (repIdx !== -1) {
        if (arr[repIdx].path) removeDocFile(arr[repIdx].path);
        arr[repIdx] = fileInfo;
        docs.lainnya = arr;
      } else {
        docs.lainnya = [...arr, fileInfo];
      }
    } else {
      if (docs[docType] && docs[docType].path) removeDocFile(docs[docType].path);
      docs[docType] = fileInfo;
      if (docType === 'signature') nextTandaTangan = fileInfo.path;
    }

    const history = Array.isArray(emp.history) ? [...emp.history] : [];
    history.unshift({
      date: now,
      action: 'Upload Dokumen',
      note: `${fileInfo.label} (${req.file.originalname})`,
      by: req.session.user.username
    });

    list[idx] = {
      ...emp,
      tandaTangan: nextTandaTangan,
      docs,
      history: history.slice(0, 50),
      updatedAt: now,
      updatedBy: req.session.user.username
    };
    writeAll(list);

    res.json({
      success: true,
      message: `Dokumen "${fileInfo.label}" berhasil diunggah.`,
      data: normalizeEmployee(list[idx])
    });
  });
});

// PATCH /api/direct-employees/:id/docs/:docType (Edit nama/label atau catatan dokumen)
router.patch('/:id/docs/:docType', (req, res) => {
  const list = readAll();
  const idx = list.findIndex(e => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Data karyawan tidak ditemukan.' });

  const emp = list[idx];
  const docs = emp.docs && typeof emp.docs === 'object' ? { ...emp.docs } : {};
  const docType = req.params.docType;
  const label = String((req.body && req.body.label) || '').trim();
  const note = String((req.body && req.body.note) || '').trim();
  const now = new Date().toISOString();

  if (docType === 'lainnya') {
    const targetPath = String((req.body && req.body.path) || '');
    const arr = Array.isArray(docs.lainnya) ? [...docs.lainnya] : [];
    const dIdx = arr.findIndex(d => d.path === targetPath);
    if (dIdx === -1) return res.status(404).json({ success: false, message: 'Dokumen tidak ditemukan.' });
    arr[dIdx] = {
      ...arr[dIdx],
      label: label || arr[dIdx].label,
      note,
      updatedAt: now,
      updatedBy: req.session.user.username
    };
    docs.lainnya = arr;
  } else if (REQUIRED_DOCS.some(d => d.key === docType)) {
    if (!docs[docType]) return res.status(404).json({ success: false, message: 'Dokumen belum diunggah.' });
    docs[docType] = {
      ...docs[docType],
      note,
      updatedAt: now,
      updatedBy: req.session.user.username
    };
  } else {
    return res.status(400).json({ success: false, message: 'Jenis dokumen tidak valid.' });
  }

  const history = Array.isArray(emp.history) ? [...emp.history] : [];
  history.unshift({
    date: now,
    action: 'Edit Info Dokumen',
    note: `${label || docType}${note ? ` (${note})` : ''}`,
    by: req.session.user.username
  });

  list[idx] = { ...emp, docs, history: history.slice(0, 50), updatedAt: now, updatedBy: req.session.user.username };
  writeAll(list);
  res.json({ success: true, message: 'Info dokumen diperbarui.', data: normalizeEmployee(list[idx]) });
});

// DELETE /api/direct-employees/:id/docs/:docType
router.delete('/:id/docs/:docType', (req, res) => {
  const list = readAll();
  const idx = list.findIndex(e => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Data karyawan tidak ditemukan.' });

  const emp = list[idx];
  const docs = emp.docs && typeof emp.docs === 'object' ? { ...emp.docs } : {};
  const docType = req.params.docType;
  const now = new Date().toISOString();

  let nextTandaTangan = emp.tandaTangan || '';
  if (docType === 'lainnya') {
    const targetPath = String(req.query.path || '');
    const arr = Array.isArray(docs.lainnya) ? docs.lainnya : [];
    const found = arr.find(d => d.path === targetPath);
    if (!found) return res.status(404).json({ success: false, message: 'Dokumen tidak ditemukan.' });
    removeDocFile(found.path);
    docs.lainnya = arr.filter(d => d.path !== targetPath);
  } else if (REQUIRED_DOCS.some(d => d.key === docType) || docType === 'signature') {
    if (docs[docType] && docs[docType].path) removeDocFile(docs[docType].path);
    docs[docType] = null;
    if (docType === 'signature') nextTandaTangan = '';
  } else {
    return res.status(400).json({ success: false, message: 'Jenis dokumen tidak valid.' });
  }

  const history = Array.isArray(emp.history) ? [...emp.history] : [];
  history.unshift({
    date: now,
    action: 'Hapus Dokumen',
    note: `Dokumen ${docType} dihapus`,
    by: req.session.user.username
  });

  list[idx] = { ...emp, tandaTangan: nextTandaTangan, docs, history: history.slice(0, 50), updatedAt: now, updatedBy: req.session.user.username };
  writeAll(list);
  res.json({ success: true, message: 'Dokumen dihapus.', data: normalizeEmployee(list[idx]) });
});

function removeAllEmployeeDocs(emp) {
  const d = (emp && emp.docs) || {};
  REQUIRED_DOCS.forEach(r => d[r.key] && d[r.key].path && removeDocFile(d[r.key].path));
  if (d.signature && d.signature.path) removeDocFile(d.signature.path);
  if (Array.isArray(d.lainnya)) d.lainnya.forEach(x => x.path && removeDocFile(x.path));
}

// POST /api/direct-employees/bulk-delete
router.post('/bulk-delete', (req, res) => {
  const ids = Array.isArray(req.body && req.body.ids) ? req.body.ids : [];
  if (!ids.length) return res.status(400).json({ success: false, message: 'Pilih minimal 1 karyawan.' });
  const idSet = new Set(ids);
  const list = readAll();
  const kept = [];
  let removedCount = 0;
  for (const emp of list) {
    if (idSet.has(emp.id)) {
      removedCount += 1;
      removeAllEmployeeDocs(emp);
    } else {
      kept.push(emp);
    }
  }
  writeAll(kept);
  res.json({ success: true, message: `${removedCount} data karyawan berhasil dihapus.` });
});

// DELETE /api/direct-employees/:id
router.delete('/:id', (req, res) => {
  const list = readAll();
  const idx = list.findIndex(e => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Data karyawan tidak ditemukan.' });

  const [removed] = list.splice(idx, 1);
  writeAll(list);
  removeAllEmployeeDocs(removed);

  res.json({ success: true, message: `Karyawan "${removed.fullName}" berhasil dihapus.` });
});

// Kelola Departemen
router.get('/departments', (req, res) => {
  res.json({ success: true, data: readDepts() });
});

router.post('/departments', (req, res) => {
  const name = String((req.body && req.body.name) || '').trim();
  if (!name || name.length > 60) {
    return res.status(400).json({ success: false, message: 'Nama departemen wajib diisi (maks. 60 karakter).' });
  }
  const depts = readDepts();
  if (depts.some(d => d.toLowerCase() === name.toLowerCase())) {
    return res.status(409).json({ success: false, message: `Departemen "${name}" sudah ada.` });
  }
  depts.push(name);
  writeDepts(depts);
  res.status(201).json({ success: true, message: `Departemen "${name}" ditambahkan.`, data: depts });
});

router.delete('/departments/:name', (req, res) => {
  const target = decodeURIComponent(req.params.name || '').trim().toLowerCase();
  const depts = readDepts();
  const next = depts.filter(d => d.toLowerCase() !== target);
  if (next.length === depts.length) {
    return res.status(404).json({ success: false, message: 'Departemen tidak ditemukan.' });
  }
  writeDepts(next);
  res.json({ success: true, message: 'Departemen dihapus.', data: next });
});

module.exports = router;
