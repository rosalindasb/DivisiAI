/**
 * AI Filter Module
 * Aturan Bisnis:
 * 1. Email/CV dari pengirim yang sama tetap bisa masuk lebih dari 1x jika Subject Email berbeda.
 * 2. Jika pengirim yang sama mengirim email dengan Subject yang sama persis (atau variasi normalisasi yang sama),
 *    maka email tersebut difilter oleh AI sebagai DUPLIKAT.
 * 3. Analisis kualifikasi pelamar berdasarkan Subject & Body Email (ekstraksi skill & scoring kecocokan).
 */

const POSITION_PATTERNS = [
  [/customer\s*service|\bcs\b/i, 'Customer service'],
  [/front\s*office|\bfo\b/i, 'Front Office'],
  [/resepsionis|receptionist/i, 'Resepsionis'],
  [/warehouse\s*helper/i, 'Warehouse Helper'],
  [/warehouse\s*staff|staff\s*warehouse/i, 'Warehouse staff'],
  [/\bhelper\b/i, 'Helper'],
  [/driver\s*direksi/i, 'Driver Direksi'],
  [/driver\s*expedisi|driver\s*ekspedisi/i, 'Driver Expedisi'],
  [/driver\s*logistik/i, 'Driver Logistik'],
  [/security\s*(wanita|perempuan)|satpam\s*(wanita|perempuan)|\bsecwan\b/i, 'Security Wanita'],
  [/security\s*guard|\bsecurity\b|\bsatpam\b/i, 'Security Guard'],
  [/\bdanru\b|komandan\s*regu/i, 'Danru'],
  [/shift\s*leader/i, 'Shift Leader'],
  [/\btkbm\b/i, 'TKBM'],
  [/admin\s*operasional/i, 'Admin Operasional'],
  [/admin\s*return|admin\s*retur/i, 'Admin Return'],
  [/staff\s*admin|\badmin(istrasi)?\b/i, 'Staff Admin'],
  [/qc\s*line|quality\s*control\s*line/i, 'QC Line'],
  [/qc\s*incoming|quality\s*control\s*incoming/i, 'QC Incoming'],
  [/beauty\s*advisor|\bba\b/i, 'Beauty Advisor'],
  [/cutting\s*packing/i, 'Cutting Packing'],
  [/office\s*boy|cleaning\s*service|\bob\b/i, 'Office Boy / Cleaning Service'],
  [/crew\s*store|store\s*crew/i, 'Crew Store'],
  [/manager\s*store|store\s*manager/i, 'Manager Store'],
  [/\bkurir\b|courier/i, 'Kurir'],
  [/\bdso\b/i, 'DSO'],
  [/\bbaking\b|baker/i, 'Baking'],
  [/sanitasi|sanitation/i, 'Sanitasi'],
  [/operator\s*produksi/i, 'Operator Produksi'],
  [/operator\s*laundry|\blaundry\b/i, 'Operator Laundry'],
  [/operator\s*reach\s*truck|reach\s*truck/i, 'Operator Reach Truck'],
  [/gardener|tukang\s*taman/i, 'Gardener'],
  [/hathery|hatchery/i, 'Hathery'],
  [/business\s*development|\bbd\b/i, 'Business Development'],
  [/sales\s*merchandiser|\bsmd\b/i, 'Sales Merchandiser'],
  [/\bsales\b/i, 'Sales'],
  [/\bhrga\b|hr\s*&\s*ga|hr\s*ga/i, 'HRGA'],
  [/\bhrd\b|human\s*resource/i, 'HRD'],
  [/general\s*affairs?|\bga\b/i, 'General Affairs'],
  [/check\s*gudang|cek\s*gudang|checker\s*gudang/i, 'Check Gudang'],
  [/dw\s*engineering|engineering/i, 'DW Engineering'],
  [/\bkitchen\b/i, 'Kitchen']
];

function extractPosition(subjectClean) {
  const matched = POSITION_PATTERNS.find(([regex]) => regex.test(subjectClean));
  if (matched) return matched[1];
  const cleaned = subjectClean.replace(/lamaran\s*(pekerjaan|kerja)?\s*[:-]?/i, '').trim();
  return cleaned || 'Umum / Talent Pool';
}

function normalizeSubject(subject = '') {
  return subject
    .toLowerCase()
    .replace(/^(re:|fwd:|bls:|\s+)+/gi, '')
    .trim();
}

/**
 * Filter duplikasi email/CV berdasarkan pengirim dan Subject Email
 * @param {Object} newEmail - Data email baru
 * @param {Array} existingApplicants - Daftar pelamar yang sudah tersimpan
 * @returns {Object} Hasil filter AI
 */
function processApplicantWithAI(newEmail, existingApplicants = []) {
  const senderEmail = (newEmail.from || '').toLowerCase().trim();
  const normalizedSubj = normalizeSubject(newEmail.subject || '');
  
  // Hitung berapa kali pengirim ini sudah melamar
  const previousSubmissions = existingApplicants.filter(
    app => (app.senderEmail || '').toLowerCase().trim() === senderEmail
  );

  // Cek apakah ada pengiriman sebelumnya dengan subject yang sama
  const duplicateSubject = previousSubmissions.find(app => {
    return normalizeSubject(app.subject) === normalizedSubj;
  });

  let isDuplicate = false;
  let status = 'Diterima'; // 'Diterima' | 'Duplikat (Terfilter AI)'
  let aiReason = '';

  if (duplicateSubject) {
    isDuplicate = true;
    status = 'Duplikat (Terfilter AI)';
    aiReason = `AI mendeteksi duplikasi pengiriman. Pengirim (${senderEmail}) sebelumnya telah mengirim lamaran dengan subject yang sama pada tanggal ${duplicateSubject.receivedDateFormatted || duplicateSubject.receivedDate}.`;
  } else if (previousSubmissions.length >= 1) {
    // Pengirim sama tapi subject berbeda -> Diizinkan masuk
    status = 'Diterima';
    aiReason = `Lamaran multi-posisi valid. Pengirim melamar dengan posisi/subject baru (${newEmail.subject}). Riwayat sebelumnya: ${previousSubmissions.map(p => p.subject).join(', ')}.`;
  } else {
    status = 'Diterima';
    aiReason = 'Lamaran baru terverifikasi unik oleh AI.';
  }

  // Analisis konten tambahan oleh AI (ekstraksi peran, skill, dan estimasi skor kecocokan)
  const contentText = `${newEmail.subject} ${newEmail.bodyText || ''}`.toLowerCase();
  const detectedSkills = [];
  const skillKeywords = [
    'javascript', 'nodejs', 'react', 'vue', 'html', 'css', 'php', 'laravel', 
    'python', 'sql', 'mysql', 'ui/ux', 'figma', 'canva', 'copywriting', 
    'digital marketing', 'seo', 'customer service', 'administration', 'hr', 'finance'
  ];

  skillKeywords.forEach(keyword => {
    if (contentText.includes(keyword)) {
      detectedSkills.push(keyword.toUpperCase());
    }
  });

  // Ekstraksi posisi lamaran dari subject
  const position = extractPosition(newEmail.subject || '');

  // Hitung AI Match Score sederhana (60 - 98)
  const baseScore = isDuplicate ? 35 : 70;
  const matchScore = Math.min(98, baseScore + (detectedSkills.length * 6));

  return {
    isDuplicate,
    status,
    aiReason,
    detectedSkills: detectedSkills.length > 0 ? detectedSkills : ['GENERAL CV'],
    position,
    aiScore: matchScore,
    processedAt: new Date().toISOString()
  };
}

module.exports = {
  normalizeSubject,
  processApplicantWithAI
};
