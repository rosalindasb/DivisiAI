require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const storage = require('./server/storage');
const { processApplicantWithAI } = require('./server/aiFilter');
const { RECRUITMENT_POSITIONS } = require('./server/positions');
const { HRD_QUALIFICATIONS } = require('./server/qualifications');
const { extractTextFromFilePath } = require('./server/pdfExtractor');
const { syncEmailsFromGmail, formatDateIndo } = require('./server/emailService');
const session = require('express-session');
const crypto = require('crypto');
const fs = require('fs');
const { router: authRouter, requireAuthPage, requireAuthApi, requireDirectAccessPage, requireDirectAccessApi } = require('./server/auth');
const assetsRouter = require('./server/assets');
const adminsRouter = require('./server/admins');
const directEmployeesRouter = require('./server/directEmployees');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// =================== SESSION & AUTH ===================
if (!process.env.SESSION_SECRET) {
  console.warn('⚠️  SESSION_SECRET belum diisi di .env — memakai secret acak (semua user logout tiap server restart).');
}
app.use(session({
  secret: process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    maxAge: 8 * 60 * 60 * 1000 // 8 jam
  }
}));

app.use('/api/auth', authRouter);

// Halaman HTML yang wajib login (blokir akses langsung ke file-nya)
const PROTECTED_PAGES = ['/index.html', '/portal.html', '/ga.html', '/admins.html'];
app.use((req, res, next) => {
  if (req.path === '/karyawan-direct.html' || req.path === '/daftar-kontrak-habis.html') {
    return requireDirectAccessPage(req, res, next);
  }
  return PROTECTED_PAGES.includes(req.path) ? requireAuthPage(req, res, next) : next();
});

// Serve frontend static files (index:false -> "/" ditangani route di bawah)
app.use(express.static(path.join(__dirname, 'public'), { index: false }));

// Semua API lain & file upload (CV, foto aset, dokumen karyawan direct) wajib login
app.use('/api', requireAuthApi);
app.use('/uploads/direct-docs', requireDirectAccessApi);
app.use('/uploads', requireAuthApi, express.static(path.join(__dirname, 'uploads')));

// =================== HALAMAN ===================
const page = (file) => (req, res) => res.sendFile(path.join(__dirname, 'public', file));
app.get('/login', (req, res, next) => req.session.user ? res.redirect('/') : page('login.html')(req, res, next));
app.get('/', requireAuthPage, page('portal.html'));
// Halaman rekrutmen: sisipkan dock navigasi kanan-bawah tanpa mengubah index.html
app.get('/recruitment', requireAuthPage, (req, res) => {
  fs.readFile(path.join(__dirname, 'public', 'index.html'), 'utf8', (err, html) => {
    if (err) return res.status(500).send('public/index.html tidak ditemukan');
    const tag = '<script src="/nav-dock.js"></script>';
    res.type('html').set('Cache-Control', 'no-store')
      .send(html.includes('</body>') ? html.replace('</body>', tag + '</body>') : html + tag);
  });
});
app.get('/ga', requireAuthPage, page('ga.html'));
app.get('/admins', requireAuthPage, page('admins.html'));
app.get('/karyawan-direct', requireDirectAccessPage, page('karyawan-direct.html'));
app.get('/daftar-kontrak-habis', requireDirectAccessPage, page('daftar-kontrak-habis.html'));

// API aset kantor (GA), kelola admin, & karyawan direct
app.use('/api/assets', assetsRouter);
app.use('/api/admins', adminsRouter);
app.use('/api/direct-employees', directEmployeesRouter);

// Inisialisasi storage
storage.getApplicants();

// =================== API ENDPOINTS ===================

/**
 * GET /api/config
 * Info konfigurasi email terintegrasi
 */
app.get('/api/config', (req, res) => {
  const email = process.env.GMAIL_USER || 'habibishelterindonesia@gmail.com';
  const hasPassword = !!(process.env.GMAIL_PASSWORD || (process.env.GMAIL_APP_PASSWORD && process.env.GMAIL_APP_PASSWORD !== 'your_gmail_app_password_here'));
  res.json({
    targetEmail: email,
    isConfigured: hasPassword,
    serverTime: new Date().toISOString()
  });
});

/**
 * GET /api/applicants
 * Ambil daftar semua pelamar + ringkasan statistik
 */
app.get('/api/applicants', (req, res) => {
  try {
    const applicants = storage.getApplicants();

    // Hitung statistik
    const total = applicants.length;
    const accepted = applicants.filter(a => !a.isDuplicate).length;
    const duplicateFiltered = applicants.filter(a => a.isDuplicate).length;

    // Daftar posisi resmi halaman rekrutmen
    const positions = RECRUITMENT_POSITIONS;

    res.json({
      success: true,
      stats: {
        total,
        accepted,
        duplicateFiltered,
        positionsCount: positions.length
      },
      positions,
      data: applicants
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * GET /api/applicants/:id
 * Detail pelamar tunggal
 */
app.get('/api/applicants/:id', (req, res) => {
  const applicants = storage.getApplicants();
  const applicant = applicants.find(a => a.id === req.params.id);
  if (!applicant) {
    return res.status(404).json({ success: false, message: 'Pelamar tidak ditemukan' });
  }
  res.json({ success: true, data: applicant });
});

/**
 * PATCH /api/applicants/:id/stage
 * Update status seleksi (Baru, Screening, Psikotes, Interview, Diterima, Ditolak)
 */
app.patch('/api/applicants/:id/stage', (req, res) => {
  try {
    const { stage, rejectedAtStage, rejectionNote } = req.body || {};
    const allowedStages = ['Baru', 'Screening', 'Psikotes', 'Interview', 'Diterima', 'Ditolak'];
    if (!stage || !allowedStages.includes(stage)) {
      return res.status(400).json({
        success: false,
        message: `Status tidak valid. Harus salah satu dari: ${allowedStages.join(', ')}`
      });
    }

    let rejectionMeta = null;
    if (stage === 'Ditolak') {
      const cleanStage = String(rejectedAtStage || '').trim();
      const cleanNote = String(rejectionNote || '').trim();
      if (cleanNote.length > 500) {
        return res.status(400).json({ success: false, message: 'Catatan penolakan maksimal 500 karakter.' });
      }
      rejectionMeta = {
        rejectedAtStage: cleanStage,
        rejectionNote: cleanNote,
        rejectedBy: req.session?.user?.username || ''
      };
    }

    const updated = storage.updateApplicantStage(req.params.id, stage, rejectionMeta);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Pelamar tidak ditemukan' });
    }

    res.json({
      success: true,
      message: `Status kandidat berhasil diubah menjadi "${stage}"`,
      data: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/applicants/:id/view-cv
 * Tambah counter berapa kali CV pelamar sudah dibuka
 */
app.post('/api/applicants/:id/view-cv', (req, res) => {
  try {
    const updated = storage.incrementCvViewCount(req.params.id);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Pelamar tidak ditemukan' });
    }
    res.json({
      success: true,
      cvViewCount: updated.cvViewCount,
      message: `CV dibuka sebanyak ${updated.cvViewCount} kali`
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * DELETE /api/applicants/:id
 * Hapus pelamar dari talent pool
 */
app.delete('/api/applicants/:id', (req, res) => {
  try {
    const deleted = storage.deleteApplicant(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Pelamar tidak ditemukan' });
    }

    res.json({
      success: true,
      message: 'Data pelamar berhasil dihapus dari talent pool.'
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/sync-email
 * Tarik email nyata dari habibishelterindonesia@gmail.com via IMAP
 */
app.post('/api/sync-email', async (req, res) => {
  try {
    const password = req.body.password || req.body.appPassword;
    const customConfig = password ? {
      user: req.body.email || process.env.GMAIL_USER || 'habibishelterindonesia@gmail.com',
      pass: password
    } : null;

    const result = await syncEmailsFromGmail(customConfig);
    const applicants = storage.getApplicants();
    res.json({
      ...result,
      totalApplicants: applicants.length,
      data: applicants
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/sync-demo
 * Cadangan Pintar: Simulasikan penarikan email baru secara instan
 * sangat berguna untuk demo presentasi tugas tanpa kendala blokir Google
 */
app.post('/api/sync-demo', (req, res) => {
  try {
    const demoPool = [
      {
        senderName: 'Rian Pratama',
        senderEmail: 'rian.pratama.dev@gmail.com',
        subject: 'Lamaran Pekerjaan: Fullstack Developer - Rian Pratama',
        bodyText: 'Halo Tim HR Shelter Indonesia, saya mengirimkan lamaran untuk posisi Fullstack Developer dengan penguasaan React, Node.js, Express, dan PostgreSQL. Portofolio dan CV terlampir.'
      },
      {
        senderName: 'Dina Lestari',
        senderEmail: 'dina.lestari.ux@gmail.com',
        subject: 'Lamaran Pekerjaan: UI/UX Designer - Dina Lestari',
        bodyText: 'Kepada Yth. HRD Shelter Indonesia, perkenalkan saya Dina Lestari berpengalaman 2 tahun membuat design system, wireframe, dan prototype di Figma. Terlampir CV saya.'
      },
      {
        senderName: 'Budi Santoso',
        senderEmail: 'budi.santoso@gmail.com',
        subject: 'Lamaran Pekerjaan - Frontend Developer - Budi Santoso',
        bodyText: 'Izin mengirimkan kembali berkas lamaran Frontend Developer saya.'
      },
      {
        senderName: 'Mega Utami',
        senderEmail: 'mega.utami.mkt@gmail.com',
        subject: 'Application: Digital Marketing & Social Media Specialist',
        bodyText: 'Dear HR Team, I am eager to contribute as a Digital Marketing Specialist. Experienced in SEO, copywriting, and social media campaign management.'
      }
    ];

    const currentApplicants = storage.getApplicants();
    // Cari kandidat demo yang belum ada
    const candidate = demoPool.find(d => !currentApplicants.some(a => a.senderEmail === d.senderEmail && a.subject === d.subject)) || demoPool[Math.floor(Math.random() * demoPool.length)];

    const aiResult = processApplicantWithAI({
      from: candidate.senderEmail,
      subject: candidate.subject,
      bodyText: candidate.bodyText
    }, currentApplicants);

    const now = new Date();
    const safeName = candidate.senderName.replace(/\s+/g, '_');

    const newApp = {
      id: `mail-${Date.now()}`,
      senderName: candidate.senderName,
      senderEmail: candidate.senderEmail,
      subject: candidate.subject,
      receivedDate: now.toISOString(),
      receivedDateFormatted: formatDateIndo(now),
      bodyText: candidate.bodyText,
      cvFileName: `CV_${safeName}.pdf`,
      cvFilePath: `/uploads/cvs/preview.html?name=${encodeURIComponent(candidate.senderName)}&email=${encodeURIComponent(candidate.senderEmail)}&subject=${encodeURIComponent(candidate.subject)}`,
      status: aiResult.status,
      isDuplicate: aiResult.isDuplicate,
      stage: aiResult.isDuplicate ? 'Ditolak' : 'Baru',
      cvViewCount: 0,
      position: aiResult.position,
      aiScore: aiResult.aiScore,
      aiReason: aiResult.aiReason,
      detectedSkills: aiResult.detectedSkills,
      qualificationMatch: aiResult.qualificationMatch
    };

    storage.addApplicant(newApp);

    res.json({
      success: true,
      message: `Berhasil menarik 1 email lamaran baru dari "${candidate.senderName}"!`,
      data: newApp
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/simulate-applicant
 * Fitur demo interaktif: Simulasikan pengiriman email pelamar baru
 * untuk menguji aturan filter AI & duplikasi Subject secara langsung!
 */
app.post('/api/simulate-applicant', (req, res) => {
  try {
    const { senderName, senderEmail, subject, bodyText, cvText } = req.body;

    if (!senderName || !senderEmail || !subject) {
      return res.status(400).json({
        success: false,
        message: 'Nama, Email pengirim, dan Subject wajib diisi.'
      });
    }

    const currentApplicants = storage.getApplicants();

    // Proses melalui AI Filter + pencocokan kualifikasi HRD
    const aiResult = processApplicantWithAI({
      from: senderEmail,
      subject: subject,
      bodyText: bodyText || '',
      cvText: cvText || ''
    }, currentApplicants);

    const now = new Date();
    const safeName = senderName.replace(/\s+/g, '_');

    const newApplicant = {
      id: `sim-${Date.now()}`,
      senderName,
      senderEmail,
      subject,
      receivedDate: now.toISOString(),
      receivedDateFormatted: formatDateIndo(now),
      bodyText: bodyText || 'Surat lamaran pekerjaan terlampir.',
      cvFileName: `CV_${safeName}.pdf`,
      cvFilePath: `/uploads/cvs/preview.html?name=${encodeURIComponent(senderName)}&email=${encodeURIComponent(senderEmail)}&subject=${encodeURIComponent(subject)}`,
      status: aiResult.status,
      isDuplicate: aiResult.isDuplicate,
      stage: aiResult.isDuplicate ? 'Ditolak' : 'Baru',
      cvViewCount: 0,
      position: aiResult.position,
      aiScore: aiResult.aiScore,
      aiReason: aiResult.aiReason,
      detectedSkills: aiResult.detectedSkills,
      qualificationMatch: aiResult.qualificationMatch
    };

    storage.addApplicant(newApplicant);

    res.json({
      success: true,
      message: aiResult.isDuplicate 
        ? 'Lamaran berhasil diproses! AI mendeteksi duplikasi karena Subject sama.'
        : 'Lamaran baru berhasil diterima dan dicocokkan dengan kualifikasi HRD oleh AI.',
      data: newApplicant
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * Helper aman membaca teks CV lokal dari cvFilePath (mis. /uploads/cvs/CV_xxx.pdf)
 */
function readLocalCvTextForApplicant(applicant) {
  const rawPath = String(applicant?.cvFilePath || '').split('?')[0];
  if (!rawPath.startsWith('/uploads/cvs/')) return '';
  const baseName = path.basename(rawPath);
  if (!baseName || baseName.endsWith('.html')) return '';
  const uploadsRoot = path.resolve(__dirname, 'uploads', 'cvs');
  const fullPath = path.resolve(uploadsRoot, baseName);
  if (!fullPath.startsWith(uploadsRoot + path.sep)) return '';
  return extractTextFromFilePath(fullPath);
}

/**
 * GET /api/qualifications
 * Daftar standar kualifikasi HRD untuk seluruh 42 posisi
 */
app.get('/api/qualifications', (req, res) => {
  const list = HRD_QUALIFICATIONS.map(q => ({
    position: q.position,
    aliases: q.aliases,
    education: q.education ? q.education.label : 'Tidak dibatasi',
    gender: q.gender === 'L' ? 'Laki-laki' : q.gender === 'P' ? 'Perempuan' : 'Laki-laki atau perempuan',
    age: q.age
      ? (q.age.min ? `${q.age.min}–${q.age.max} tahun` : `Maksimal ${q.age.max} tahun`)
      : 'Tidak dibatasi',
    experience: q.experience?.required
      ? `Wajib${q.experience.minYears ? ` minimal ${q.experience.minYears} tahun` : ''}`
      : (q.experience?.freshGraduateAllowed ? 'Diutamakan / Fresh graduate dipersilakan' : 'Diutamakan berpengalaman'),
    requirements: q.rawRequirements
  }));
  res.json({ success: true, total: list.length, data: list });
});

/**
 * POST /api/applicants/:id/reanalyze
 * Cocokkan ulang 1 pelamar terhadap 42 standar kualifikasi HRD (termasuk membaca file CV lokal jika ada)
 */
app.post('/api/applicants/:id/reanalyze', (req, res) => {
  try {
    const applicants = storage.getApplicants();
    const target = applicants.find(a => a.id === req.params.id);
    if (!target) {
      return res.status(404).json({ success: false, message: 'Pelamar tidak ditemukan' });
    }

    const others = applicants.filter(a => a.id !== target.id && (!target.receivedDate || a.receivedDate <= target.receivedDate));
    const cvText = readLocalCvTextForApplicant(target);

    const aiResult = processApplicantWithAI({
      from: target.senderEmail,
      subject: target.subject,
      bodyText: target.bodyText,
      cvText
    }, others);

    if (target.isDuplicate) {
      aiResult.aiScore = Math.min(35, aiResult.aiScore);
      aiResult.aiReason = target.aiReason;
    }

    const updated = storage.updateApplicantAnalysis(target.id, aiResult);
    res.json({
      success: true,
      message: `Kualifikasi "${target.senderName}" berhasil dicocokkan ulang (${updated.aiScore}%).`,
      data: updated
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/reanalyze-all
 * Cocokkan ulang semua pelamar di Talent Pool terhadap 42 standar kualifikasi HRD
 */
app.post('/api/reanalyze-all', (req, res) => {
  try {
    const applicants = storage.getApplicants();
    const updatedList = applicants.map((app) => {
      const earlier = applicants.filter(a => a.id !== app.id && (!app.receivedDate || a.receivedDate <= app.receivedDate));
      const cvText = readLocalCvTextForApplicant(app);
      const aiResult = processApplicantWithAI({
        from: app.senderEmail,
        subject: app.subject,
        bodyText: app.bodyText,
        cvText
      }, earlier);

      return {
        ...app,
        position: aiResult.position,
        aiScore: app.isDuplicate ? Math.min(35, aiResult.aiScore) : aiResult.aiScore,
        aiReason: app.isDuplicate ? app.aiReason : aiResult.aiReason,
        detectedSkills: aiResult.detectedSkills,
        qualificationMatch: aiResult.qualificationMatch,
        processedAt: aiResult.processedAt
      };
    });

    storage.saveApplicants(updatedList);
    res.json({
      success: true,
      message: `Berhasil mencocokkan ulang ${updatedList.length} pelamar dengan standar kualifikasi HRD.`,
      data: updatedList
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/**
 * POST /api/reset-sample
 * Kembalikan data ke contoh awal untuk kemudahan presentasi tugas
 */
app.post('/api/reset-sample', (req, res) => {
  try {
    const data = storage.resetToSampleData();
    res.json({
      success: true,
      message: 'Data Talent Pool berhasil di-reset ke sample awal.',
      data
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// Fallback: URL tidak dikenal -> balik ke portal
app.get('*', (req, res) => res.redirect('/'));

// Jalankan server
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`🚀 Talent Pool Dashboard Server aktif!`);
  console.log(`🌐 Buka di browser: http://localhost:${PORT}`);
  console.log(`📧 Target Email: ${process.env.GMAIL_USER || 'habibishelterindonesia@gmail.com'}`);
  console.log(`====================================================`);
});