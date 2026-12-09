/**
 * AI Filter & HRD Qualification Matching Module
 * Aturan Bisnis:
 * 1. Email/CV dari pengirim yang sama tetap bisa masuk lebih dari 1x jika Subject Email berbeda.
 * 2. Jika pengirim yang sama mengirim email dengan Subject yang sama persis (atau variasi normalisasi yang sama),
 *    maka email tersebut difilter oleh AI sebagai DUPLIKAT.
 * 3. Analisis kualifikasi pelamar berdasarkan Subject, Body Email, dan teks CV (jika tersedia)
 *    lalu mencocokkannya dengan 42 standar kebutuhan HRD (server/qualifications.js).
 */

const {
  EDUCATION_RANKS,
  HRD_QUALIFICATIONS,
  getQualificationByPosition
} = require('./qualifications');

// Urutan penting: frasa lebih spesifik diletakkan sebelum yang lebih umum
const POSITION_PATTERNS = [
  [/customer\s*service|\bcs\b/i, 'Customer service'],
  [/front\s*office|\bfo\b|front\s*desk/i, 'Front Office'],
  [/resepsionis|receptionist/i, 'Resepsionis'],
  [/warehouse\s*helper|helper\s*warehouse|helper\s*gudang/i, 'Warehouse Helper'],
  [/warehouse\s*staff|staff\s*warehouse|staff\s*gudang|staf\s*gudang/i, 'Warehouse staff'],
  [/\bhelper\b/i, 'Helper'],
  [/driver\s*direksi|driver\s*direktur|sopir\s*direksi|supir\s*direksi/i, 'Driver Direksi'],
  [/driver\s*expedisi|driver\s*ekspedisi|sopir\s*ekspedisi|supir\s*ekspedisi/i, 'Driver Expedisi'],
  [/driver\s*logistik|sopir\s*logistik|supir\s*logistik/i, 'Driver Logistik'],
  [/security\s*(wanita|perempuan)|satpam\s*(wanita|perempuan)|\bsecwan\b/i, 'Security Wanita'],
  [/\bdanru\b|komandan\s*regu|chief\s*security/i, 'Danru'],
  [/security\s*guard|\bsecurity\b|\bsatpam\b/i, 'Security Guard'],
  [/shift\s*leader|koordinator\s*operasional/i, 'Shift Leader'],
  [/\btkbm\b|tenaga\s*kerja\s*bongkar\s*muat|bongkar\s*muat/i, 'TKBM'],
  [/admin\s*operasional|operasional\s*admin/i, 'Admin Operasional'],
  [/admin\s*return|admin\s*retur/i, 'Admin Return'],
  [/staff\s*admin|staf\s*admin|staff\s*administrasi|\badmin(istrasi)?\b/i, 'Staff Admin'],
  [/qc\s*line|quality\s*control\s*line/i, 'QC Line'],
  [/qc\s*incoming|quality\s*control\s*incoming|incoming\s*quality\s*control/i, 'QC Incoming'],
  [/beauty\s*advisor|\bba\b/i, 'Beauty Advisor'],
  [/cutting\s*(&|dan)?\s*packing/i, 'Cutting Packing'],
  [/office\s*boy|office\s*girl|cleaning\s*service|\bob\b|janitor/i, 'Office Boy / Cleaning Service'],
  [/crew\s*store|store\s*crew|pramuniaga/i, 'Crew Store'],
  [/manager\s*store|store\s*manager|kepala\s*toko/i, 'Manager Store'],
  [/\bkurir\b|courier/i, 'Kurir'],
  [/\bdso\b|distribution\s*sales\s*officer/i, 'DSO'],
  [/\bbaking\b|baker|pastry/i, 'Baking'],
  [/sanitasi|sanitation/i, 'Sanitasi'],
  [/operator\s*produks?i/i, 'Operator Produksi'],
  [/operator\s*laundry|\blaundry\b/i, 'Operator Laundry'],
  [/operator\s*reach\s*truck|reach\s*truck/i, 'Operator Reach Truck'],
  [/gardener|petugas\s*taman|tukang\s*taman/i, 'Gardener'],
  [/hathery|hatchery|penetasan\s*telur/i, 'Hathery'],
  [/business\s*development|\bbd\b/i, 'Business Development'],
  [/sales\s*merchandiser|\bsmd\b|merchandiser/i, 'Sales Merchandiser'],
  [/\bsales\b/i, 'Sales'],
  [/\bhrga\b|hr\s*&\s*ga|hr\s*ga/i, 'HRGA'],
  [/\bhrd\b|human\s*resources?/i, 'HRD'],
  [/general\s*affairs?|\bga\b/i, 'General Affairs'],
  [/check\s*gudang|cek\s*gudang|checker\s*gudang|\bchecker\b/i, 'Check Gudang'],
  [/dw\s*engineering|maintenance\s*engineering|\bengineering\b/i, 'DW Engineering'],
  [/\bkitchen\b|cook\s*helper/i, 'Kitchen']
];

function matchPositionPattern(text = '') {
  const matched = POSITION_PATTERNS.find(([regex]) => regex.test(text));
  return matched ? matched[1] : null;
}

function extractPosition(subjectClean = '', bodyText = '', cvText = '') {
  const fromSubject = matchPositionPattern(subjectClean);
  if (fromSubject) return fromSubject;

  // Cek kalimat niat melamar di body email sebelum fallback ke subject
  const bodyFocus = String(bodyText || '').match(/(?:melamar|posisi|lamaran|lowongan|jabatan|apply(?:ing)?\s+for)\s*[:-]?\s*([^\n.,;]{3,60})/i);
  if (bodyFocus) {
    const fromFocus = matchPositionPattern(bodyFocus[1]);
    if (fromFocus) return fromFocus;
  }

  const fromBody = matchPositionPattern(bodyText);
  if (fromBody) return fromBody;

  const fromCv = matchPositionPattern(String(cvText || '').slice(0, 600));
  if (fromCv) return fromCv;

  const cleaned = String(subjectClean || '')
    .replace(/^(re:|fwd:|bls:|\s+)+/gi, '')
    .replace(/lamaran\s*(pekerjaan|kerja)?\s*[:-]?/i, '')
    .replace(/application\s*[:-]?/i, '')
    .trim();
  return cleaned || 'Umum / Talent Pool';
}

function normalizeSubject(subject = '') {
  return String(subject || '')
    .toLowerCase()
    .replace(/^(re:|fwd:|bls:|\s+)+/gi, '')
    .trim();
}

function matchesKeyword(lowerText, rawText, kw) {
  if (kw instanceof RegExp) {
    return kw.test(rawText);
  }
  const needle = String(kw).toLowerCase();
  if (needle.length <= 3) {
    const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(rawText);
  }
  return lowerText.includes(needle);
}

/**
 * Ekstrak profil ringkas pelamar dari gabungan Subject, Body Email, dan teks CV.
 */
function extractApplicantProfile(rawText = '') {
  const text = String(rawText || '');
  const lower = text.toLowerCase();

  // 1. Pendidikan tertinggi
  let educationLevel = null;
  let educationRank = 0;
  const eduChecks = [
    { level: 'S2', rank: EDUCATION_RANKS.S2, re: /\b(s2|magister|master|m\.kom|m\.m|m\.sc|m\.psi)\b/i },
    { level: 'S1', rank: EDUCATION_RANKS.S1, re: /\b(s1|sarjana|d4|bachelor|s\.kom|s\.e|s\.psi|s\.h|s\.t|s\.pt|s\.pi|s\.pd|strata\s*1)\b/i },
    { level: 'D3', rank: EDUCATION_RANKS.D3, re: /\b(d3|d-3|diploma\s*(?:iii|3)?|a\.md|ahli\s*madya)\b/i },
    { level: 'SMK', rank: EDUCATION_RANKS.SMK, re: /\b(smk|stm|smea|smkk)\b/i },
    { level: 'SMA', rank: EDUCATION_RANKS.SMA, re: /\b(sma|slta|madrasah\s*aliyah|\bma\b|paket\s*c)\b/i },
    { level: 'SMP', rank: EDUCATION_RANKS.SMP, re: /\b(smp|sltp|mts|paket\s*b)\b/i }
  ];
  for (const item of eduChecks) {
    if (item.re.test(text)) {
      educationLevel = item.level;
      educationRank = item.rank;
      break;
    }
  }

  // Jurusan yang terdeteksi
  const majorKeywords = [
    'tata boga', 'kuliner', 'teknik', 'kimia', 'elektro', 'listrik', 'mesin', 'industri',
    'peternakan', 'perikanan', 'agribisnis', 'psikologi', 'manajemen sdm', 'sdm', 'hukum',
    'informatika', 'akuntansi', 'manajemen', 'perhotelan'
  ];
  const detectedMajors = majorKeywords.filter(m => lower.includes(m));

  // 2. Usia (hindari tertukar dengan lama pengalaman)
  let age = null;
  const ageMatch = text.match(/(?:usia|umur|age)\s*[:=-]?\s*(\d{2})\s*(?:tahun|thn|th|years?)?/i)
    || text.match(/\b(\d{2})\s*(?:tahun|thn)\b(?![^\n]{0,20}pengalaman)/i);
  if (ageMatch) {
    const parsedAge = parseInt(ageMatch[1], 10);
    const idx = ageMatch.index || 0;
    const prefix = lower.slice(Math.max(0, idx - 35), idx);
    if (!/pengalaman|berpengalaman|bekerja|selama|minimal|maksimal/.test(prefix) && parsedAge >= 17 && parsedAge <= 65) {
      age = parsedAge;
    }
  }
  if (age === null) {
    const birthMatch = text.match(/(?:lahir|ttl|birth)[^\n]{0,30}\b(19[6-9]\d|200\d)\b/i);
    if (birthMatch) {
      const birthYear = parseInt(birthMatch[1], 10);
      const calc = new Date().getFullYear() - birthYear;
      if (calc >= 17 && calc <= 65) age = calc;
    }
  }

  // 3. Jenis Kelamin (hanya jika dinyatakan eksplisit sebagai profil diri)
  let gender = null;
  const genderLabelMatch = text.match(/(?:jenis\s*kelamin|gender|kelamin)\s*[:=-]?\s*(laki-?laki|pria|perempuan|wanita)/i);
  if (genderLabelMatch) {
    gender = /laki|pria/i.test(genderLabelMatch[1]) ? 'L' : 'P';
  } else if (/\b(saya\s+(?:seorang\s+)?(?:laki-?laki|pria)|putra\b)/i.test(text)) {
    gender = 'L';
  } else if (/\b(saya\s+(?:seorang\s+)?(?:perempuan|wanita)|putri\b)/i.test(text)) {
    gender = 'P';
  }

  // 4. Pengalaman kerja (tahun) & fresh graduate
  let experienceYears = 0;
  const expRegex = /(?:pengalaman(?:\s+kerja)?|berpengalaman|experience|kerja)\s*(?:selama|kurang\s+lebih|sekitar|minimal|lebih\s+dari)?\s*(\d+(?:[.,]\d+)?)\s*(?:\+\s*)?(?:tahun|thn|years?)/gi;
  let expM;
  while ((expM = expRegex.exec(text)) !== null) {
    const yrs = parseFloat(expM[1].replace(',', '.'));
    if (!Number.isNaN(yrs) && yrs > experienceYears && yrs <= 40) {
      experienceYears = yrs;
    }
  }
  const isFreshGraduate = /\b(fresh\s*graduate|lulusan\s*baru|baru\s*lulus)\b/i.test(text);
  const hasExplicitNoExp = /\b(belum\s*(?:memiliki|punya)\s*pengalaman|tanpa\s*pengalaman)\b/i.test(text);

  return {
    educationLevel,
    educationRank,
    detectedMajors,
    age,
    gender,
    experienceYears,
    isFreshGraduate,
    hasExplicitNoExp
  };
}

/**
 * Evaluasi kecocokan profil pelamar terhadap spesifikasi posisi HRD tertentu.
 */
function evaluatePositionFit(profile, qual, rawText) {
  const lower = String(rawText || '').toLowerCase();
  const matchedCriteria = [];
  const unverifiedCriteria = [];
  const mismatchedCriteria = [];
  const matchedTags = [];

  let earnedPoints = 0;
  let maxPoints = 0;

  // 1. Pendidikan
  if (qual.education) {
    maxPoints += 16;
    if (profile.educationRank > 0) {
      if (profile.educationRank >= qual.education.minRank) {
        earnedPoints += 16;
        const majorMatch = qual.education.preferredMajors.length > 0 &&
          qual.education.preferredMajors.some(m => profile.detectedMajors.includes(m) || lower.includes(m));
        matchedCriteria.push(
          majorMatch
            ? `Pendidikan & jurusan sesuai (${profile.educationLevel})`
            : `Pendidikan memenuhi syarat (${profile.educationLevel} ≥ ${qual.education.minLevel})`
        );
        matchedTags.push(profile.educationLevel);
        if (majorMatch) earnedPoints += 4;
      } else {
        mismatchedCriteria.push(`Pendidikan ${profile.educationLevel} di bawah syarat minimal (${qual.education.minLevel})`);
      }
    } else {
      unverifiedCriteria.push(`Pendidikan (${qual.education.label}) belum tercantum`);
    }
  }

  // 2. Jenis Kelamin
  if (qual.gender && qual.gender !== 'any') {
    maxPoints += 8;
    const genderText = qual.gender === 'L' ? 'Laki-laki' : 'Perempuan';
    if (profile.gender) {
      if (profile.gender === qual.gender) {
        earnedPoints += 8;
        matchedCriteria.push(`Jenis kelamin sesuai (${genderText})`);
      } else {
        mismatchedCriteria.push(`Posisi ini khusus ${genderText}`);
      }
    } else {
      unverifiedCriteria.push(`Jenis kelamin (${genderText}) perlu diverifikasi`);
    }
  }

  // 3. Usia
  if (qual.age) {
    maxPoints += 10;
    const ageLabel = qual.age.min
      ? `${qual.age.min}–${qual.age.max} tahun`
      : `maksimal ${qual.age.max} tahun`;
    if (profile.age !== null) {
      const okMin = qual.age.min === null || profile.age >= qual.age.min;
      const okMax = qual.age.max === null || profile.age <= qual.age.max;
      if (okMin && okMax) {
        earnedPoints += 10;
        matchedCriteria.push(`Usia sesuai (${profile.age} tahun, syarat ${ageLabel})`);
      } else {
        mismatchedCriteria.push(`Usia ${profile.age} tahun di luar batas syarat (${ageLabel})`);
      }
    } else {
      unverifiedCriteria.push(`Usia (${ageLabel}) belum tercantum`);
    }
  }

  // 4. Kriteria Kualifikasi Posisi (skill, lisensi/sertifikat, pengalaman, shift, soft skill)
  let hasExpEvidence = false;
  if (qual.experience) {
    const expKwHit = qual.experience.keywords.some(k => matchesKeyword(lower, rawText, k));
    hasExpEvidence = profile.experienceYears > 0 || (expKwHit && /pengalaman|berpengalaman|pernah\s+bekerja|bekerja\s+sebagai/i.test(rawText));
  }

  for (const c of qual.criteria) {
    maxPoints += c.weight;
    let isHit = c.keywords.some(kw => matchesKeyword(lower, rawText, kw));

    // Khusus kriteria pengalaman wajib: cek juga lama pengalaman jika ada
    if (c.id.endsWith('_exp') && qual.experience && qual.experience.required) {
      if (profile.experienceYears >= qual.experience.minYears && (isHit || profile.experienceYears > 0)) {
        isHit = true;
      } else if ((profile.isFreshGraduate || profile.hasExplicitNoExp) && qual.experience.minYears >= 1) {
        isHit = false;
        mismatchedCriteria.push(`${c.label} (terdeteksi belum berpengalaman / fresh graduate)`);
        continue;
      } else if (!hasExpEvidence) {
        isHit = false;
      }
    }

    if (isHit) {
      earnedPoints += c.weight;
      matchedCriteria.push(c.label);
      if (c.type === 'mandatory' || c.type === 'skill' || c.type === 'preferred') {
        const shortTag = c.label.split(':')[0].split('(')[0].trim();
        if (shortTag.length <= 28) {
          matchedTags.push(shortTag.toUpperCase());
        } else {
          const hitKw = c.keywords.find(k => typeof k === 'string' && matchesKeyword(lower, rawText, k));
          if (hitKw) matchedTags.push(hitKw.toUpperCase());
        }
      }
    } else if (c.type === 'mandatory') {
      unverifiedCriteria.push(`${c.label} (wajib)`);
    } else if (c.type === 'skill' || c.type === 'availability') {
      unverifiedCriteria.push(c.label);
    }
  }

  const rawRatio = maxPoints > 0 ? earnedPoints / maxPoints : 0.5;
  let score = Math.round(38 + rawRatio * 60);

  if (mismatchedCriteria.length > 0) {
    score = Math.min(54, Math.max(25, score - mismatchedCriteria.length * 14));
  } else if (matchedCriteria.length === 0) {
    score = 45;
  }

  score = Math.max(25, Math.min(98, score));

  return {
    position: qual.position,
    score,
    matchedCriteria,
    unverifiedCriteria,
    mismatchedCriteria,
    matchedTags: [...new Set(matchedTags)].slice(0, 6)
  };
}

/**
 * Cari posisi HRD yang paling cocok dari seluruh 42 kualifikasi HRD.
 */
function findTopRecommendedPositions(profile, rawText, excludePosition = null, limit = 3) {
  const ranked = HRD_QUALIFICATIONS
    .filter(q => !excludePosition || q.position.toLowerCase() !== excludePosition.toLowerCase())
    .map(q => evaluatePositionFit(profile, q, rawText))
    .filter(r => r.matchedCriteria.length >= 2 && r.mismatchedCriteria.length === 0 && r.score >= 55)
    .sort((a, b) => b.score - a.score);

  return ranked.slice(0, limit).map(r => ({
    position: r.position,
    score: r.score,
    matchedCount: r.matchedCriteria.length
  }));
}

/**
 * Ekstrak tag keahlian umum sebagai fallback jika posisi di luar 42 posisi resmi.
 */
function extractFallbackSkills(rawText) {
  const lower = String(rawText || '').toLowerCase();
  const fallbackKeywords = [
    'javascript', 'nodejs', 'react', 'vue', 'html', 'css', 'php', 'laravel',
    'python', 'sql', 'mysql', 'ui/ux', 'figma', 'canva', 'copywriting',
    'digital marketing', 'seo', 'microsoft office', 'excel', 'word',
    'komunikasi', 'administrasi', 'customer service', 'sales', 'gudang', 'qc', 'k3'
  ];
  const found = [];
  for (const kw of fallbackKeywords) {
    if (lower.includes(kw)) found.push(kw.toUpperCase());
  }
  return found;
}

/**
 * Analisis lengkap kualifikasi pelamar terhadap kebutuhan HRD.
 * @param {Object} newEmail - { from, subject, bodyText, cvText }
 * @param {Array} existingApplicants - Daftar pelamar tersimpan
 * @returns {Object} Hasil filter & pencocokan kualifikasi HRD
 */
function processApplicantWithAI(newEmail, existingApplicants = []) {
  const senderEmail = (newEmail.from || '').toLowerCase().trim();
  const normalizedSubj = normalizeSubject(newEmail.subject || '');

  const previousSubmissions = existingApplicants.filter(
    app => (app.senderEmail || '').toLowerCase().trim() === senderEmail
  );

  const duplicateSubject = previousSubmissions.find(app => {
    return normalizeSubject(app.subject) === normalizedSubj;
  });

  let isDuplicate = false;
  let status = 'Diterima';
  let duplicateNote = '';

  if (duplicateSubject) {
    isDuplicate = true;
    status = 'Duplikat (Terfilter AI)';
    duplicateNote = `AI mendeteksi duplikasi pengiriman. Pengirim (${senderEmail}) sebelumnya telah mengirim lamaran dengan subject yang sama pada tanggal ${duplicateSubject.receivedDateFormatted || duplicateSubject.receivedDate}.`;
  } else if (previousSubmissions.length >= 1) {
    status = 'Diterima';
    duplicateNote = `Lamaran multi-posisi valid (subject baru dari ${senderEmail}).`;
  } else {
    status = 'Diterima';
    duplicateNote = 'Lamaran baru terverifikasi unik oleh AI.';
  }

  const subject = newEmail.subject || '';
  const bodyText = newEmail.bodyText || '';
  const cvText = newEmail.cvText || '';
  const combinedText = [subject, bodyText, cvText].filter(Boolean).join('\n');

  const position = extractPosition(subject, bodyText, cvText);
  const officialQual = getQualificationByPosition(position);
  const profile = extractApplicantProfile(combinedText);

  let matchScore = 60;
  let detectedSkills = [];
  let aiReason = duplicateNote;
  let qualificationMatch = null;

  if (officialQual) {
    const evalResult = evaluatePositionFit(profile, officialQual, combinedText);
    const recommendations = findTopRecommendedPositions(profile, combinedText, officialQual.position, 3);

    matchScore = isDuplicate ? Math.min(35, evalResult.score) : evalResult.score;
    detectedSkills = evalResult.matchedTags.length > 0
      ? evalResult.matchedTags
      : ['PERLU CEK CV'];

    qualificationMatch = {
      isOfficialPosition: true,
      targetPosition: officialQual.position,
      matchScore: evalResult.score,
      matchedCount: evalResult.matchedCriteria.length,
      unverifiedCount: evalResult.unverifiedCriteria.length,
      mismatchCount: evalResult.mismatchedCriteria.length,
      matchedCriteria: evalResult.matchedCriteria,
      unverifiedCriteria: evalResult.unverifiedCriteria,
      mismatchedCriteria: evalResult.mismatchedCriteria,
      recommendedPositions: recommendations,
      cvTextExtracted: Boolean(cvText && cvText.trim().length > 15),
      applicantProfile: {
        educationLevel: profile.educationLevel,
        age: profile.age,
        gender: profile.gender,
        experienceYears: profile.experienceYears,
        isFreshGraduate: profile.isFreshGraduate
      }
    };

    if (isDuplicate) {
      aiReason = duplicateNote;
    } else {
      const parts = [];
      if (evalResult.mismatchedCriteria.length > 0) {
        parts.push(`⚠️ Tidak sesuai syarat HRD: ${evalResult.mismatchedCriteria.slice(0, 2).join('; ')}.`);
      }
      if (evalResult.matchedCriteria.length > 0) {
        parts.push(`Cocok ${evalResult.matchedCriteria.length} kriteria ${officialQual.position} (${evalResult.matchedCriteria.slice(0, 2).join(', ')}).`);
      } else {
        parts.push(`Info kualifikasi ${officialQual.position} pada email/CV masih minim.`);
      }
      if (evalResult.unverifiedCriteria.length > 0) {
        parts.push(`Perlu cek: ${evalResult.unverifiedCriteria.slice(0, 2).join(', ')}.`);
      }
      if (previousSubmissions.length >= 1) {
        parts.unshift('Lamaran multi-posisi valid.');
      }
      aiReason = parts.join(' ');
    }
  } else {
    const fallbackSkills = extractFallbackSkills(combinedText);
    const recommendations = findTopRecommendedPositions(profile, combinedText, null, 3);
    const baseScore = isDuplicate ? 35 : 58;
    matchScore = isDuplicate ? 35 : Math.min(92, baseScore + fallbackSkills.length * 6);
    detectedSkills = fallbackSkills.length > 0 ? fallbackSkills.slice(0, 6) : ['GENERAL CV'];

    qualificationMatch = {
      isOfficialPosition: false,
      targetPosition: position,
      matchScore,
      matchedCount: fallbackSkills.length,
      unverifiedCount: 0,
      mismatchCount: 0,
      matchedCriteria: fallbackSkills.map(s => `Keahlian terdeteksi: ${s}`),
      unverifiedCriteria: ['Posisi tidak ada dalam 42 standar posisi resmi HRD'],
      mismatchedCriteria: [],
      recommendedPositions: recommendations,
      cvTextExtracted: Boolean(cvText && cvText.trim().length > 15),
      applicantProfile: {
        educationLevel: profile.educationLevel,
        age: profile.age,
        gender: profile.gender,
        experienceYears: profile.experienceYears,
        isFreshGraduate: profile.isFreshGraduate
      }
    };

    if (!isDuplicate) {
      const recText = recommendations.length > 0
        ? ` Rekomendasi posisi HRD terdekat: ${recommendations.map(r => `${r.position} (${r.score}%)`).join(', ')}.`
        : '';
      aiReason = `${duplicateNote} Posisi "${position}" di luar 42 daftar standar HRD.${recText}`;
    }
  }

  return {
    isDuplicate,
    status,
    aiReason,
    detectedSkills,
    position,
    aiScore: matchScore,
    qualificationMatch,
    processedAt: new Date().toISOString()
  };
}

module.exports = {
  normalizeSubject,
  extractPosition,
  extractApplicantProfile,
  evaluatePositionFit,
  processApplicantWithAI
};
