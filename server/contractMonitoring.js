const DEFAULT_EXPIRING_DAYS = 14;
const JAKARTA_TZ = 'Asia/Jakarta';

/**
 * Parse configurable window (default 14 hari).
 */
function getExpiringWindowDays(overrideDays) {
  const candidate = overrideDays !== undefined && overrideDays !== null && overrideDays !== ''
    ? Number(overrideDays)
    : Number(process.env.CONTRACT_EXPIRING_DAYS);
  if (Number.isInteger(candidate) && candidate >= 0 && candidate <= 365) {
    return candidate;
  }
  return DEFAULT_EXPIRING_DAYS;
}

/**
 * Ambil tanggal hari ini di timezone Asia/Jakarta dalam format YYYY-MM-DD.
 */
function getJakartaTodayYmd(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: JAKARTA_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(now);
  const map = {};
  for (const p of parts) map[p.type] = p.value;
  return `${map.year}-${map.month}-${map.day}`;
}

/**
 * Validasi & normalisasi tanggal YYYY-MM-DD.
 * Mengembalikan null untuk nilai kosong, tanggal tidak valid, atau 1970-01-01 (epoch 0).
 */
function parseValidYmd(value) {
  if (!value) return null;
  const raw = String(value).trim();
  if (!raw) return null;

  let match = /^(\d{4})-(\d{2})-(\d{2})(?:[T\s].*)?$/.exec(raw);
  if (!match) {
    // Support DD/MM/YYYY if ever present
    const dmy = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw);
    if (!dmy) return null;
    match = [raw, dmy[3], dmy[2], dmy[1]];
  }

  const year = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const day = parseInt(match[3], 10);

  if (year < 1900 || month < 1 || month > 12 || day < 1 || day > 31) return null;

  const dt = new Date(Date.UTC(year, month - 1, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() + 1 !== month ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }

  const ymd = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  if (ymd === '1970-01-01') return null;
  return ymd;
}

function ymdToUtcMs(ymd) {
  const [y, m, d] = ymd.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function addDaysYmd(ymd, days) {
  const dt = new Date(ymdToUtcMs(ymd) + days * 86400000);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function diffDaysYmd(targetYmd, baseYmd) {
  return Math.round((ymdToUtcMs(targetYmd) - ymdToUtcMs(baseYmd)) / 86400000);
}

/**
 * Cek apakah karyawan memiliki kontrak lanjutan yang masih berlaku melewati batas window.
 */
function hasActiveFollowupContract(emp, cutoffYmd) {
  const candidates = [
    emp.kontrakLanjutanBerakhir,
    emp.nextContractEnd,
    emp.followupContractEnd
  ];
  for (const c of candidates) {
    const valid = parseValidYmd(c);
    if (valid && valid > cutoffYmd) return true;
  }
  return false;
}

/**
 * Klasifikasikan satu karyawan terhadap kebutuhan perpanjangan PKWT.
 * Aturan tunggal yang dipakai oleh dashboard cards, Level 1, dan Level 2.
 */
function classifyEmployeeContract(emp, options = {}) {
  const windowDays = getExpiringWindowDays(options.windowDays);
  const todayYmd = parseValidYmd(options.todayYmd) || getJakartaTodayYmd(options.now || new Date());
  const cutoffYmd = addDaysYmd(todayYmd, windowDays);

  const status = String(emp && emp.statusKontrak || '').trim();
  if (!emp || status === 'Cut Off' || emp.isActive === false) {
    return { category: null, reason: 'inactive', todayYmd, windowDays, cutoffYmd };
  }

  const endDate = parseValidYmd(emp.kontrakBerakhir);
  if (!endDate) {
    return { category: null, reason: 'no_end_date', todayYmd, windowDays, cutoffYmd };
  }

  if (hasActiveFollowupContract(emp, cutoffYmd)) {
    return { category: null, reason: 'has_followup', todayYmd, windowDays, cutoffYmd };
  }

  const diffDays = diffDaysYmd(endDate, todayYmd);
  if (diffDays < 0) {
    return {
      category: 'expired',
      endDate,
      daysDiff: Math.abs(diffDays),
      signedDiff: diffDays,
      todayYmd,
      windowDays,
      cutoffYmd
    };
  }
  if (diffDays <= windowDays) {
    return {
      category: 'expiring',
      endDate,
      daysDiff: diffDays,
      signedDiff: diffDays,
      todayYmd,
      windowDays,
      cutoffYmd
    };
  }

  return { category: null, reason: 'beyond_window', endDate, daysDiff: diffDays, todayYmd, windowDays, cutoffYmd };
}

function makeSiteKey(emp) {
  const bu = String(emp.bisnisUnit || '-').trim() || '-';
  const site = String(emp.siteBisnis || '-').trim() || '-';
  const branch = String(emp.branch || '-').trim() || '-';
  return `${bu.toLowerCase()}|||${site.toLowerCase()}|||${branch.toLowerCase()}`;
}

/**
 * Agregasi satu kali (group by site) untuk 3 kartu dashboard & tabel Level 1.
 */
function buildContractSummary(employees = [], options = {}) {
  const windowDays = getExpiringWindowDays(options.windowDays);
  const todayYmd = parseValidYmd(options.todayYmd) || getJakartaTodayYmd(options.now || new Date());
  const siteMap = new Map();

  for (const emp of employees) {
    const cls = classifyEmployeeContract(emp, { todayYmd, windowDays });
    if (!cls.category) continue;

    const bu = String(emp.bisnisUnit || '-').trim() || '-';
    const site = String(emp.siteBisnis || '-').trim() || '-';
    const branch = String(emp.branch || '-').trim() || '-';
    const key = makeSiteKey({ bisnisUnit: bu, siteBisnis: site, branch });

    if (!siteMap.has(key)) {
      siteMap.set(key, {
        siteKey: key,
        bisnisUnit: bu,
        siteBisnis: site,
        branch,
        expiredCount: 0,
        expiringCount: 0,
        totalCount: 0
      });
    }

    const row = siteMap.get(key);
    if (cls.category === 'expired') row.expiredCount += 1;
    else if (cls.category === 'expiring') row.expiringCount += 1;
    row.totalCount = row.expiredCount + row.expiringCount;
  }

  // Hanya site dengan minimal 1 karyawan Habis atau Akan Habis, urut Habis terbanyak
  const sites = [...siteMap.values()]
    .filter(s => s.totalCount > 0)
    .sort((a, b) => {
      if (b.expiredCount !== a.expiredCount) return b.expiredCount - a.expiredCount;
      if (b.expiringCount !== a.expiringCount) return b.expiringCount - a.expiringCount;
      return a.siteBisnis.localeCompare(b.siteBisnis, 'id', { sensitivity: 'base' });
    });

  const expiredCount = sites.reduce((sum, s) => sum + s.expiredCount, 0);
  const expiringCount = sites.reduce((sum, s) => sum + s.expiringCount, 0);
  const totalNeedRenewal = expiredCount + expiringCount;
  const businessUnits = [...new Set(sites.map(s => s.bisnisUnit).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'id', { sensitivity: 'base' }));

  return {
    todayYmd,
    expiringWindowDays: windowDays,
    cards: {
      expiredCount,
      expiringCount,
      totalNeedRenewal
    },
    businessUnits,
    sites
  };
}

/**
 * Detail karyawan Level 2 untuk satu site dengan logika klasifikasi yang sama.
 */
function buildSiteContractDetail(employees = [], query = {}, options = {}) {
  const windowDays = getExpiringWindowDays(options.windowDays);
  const todayYmd = parseValidYmd(options.todayYmd) || getJakartaTodayYmd(options.now || new Date());

  const targetSite = String(query.siteBisnis || '').trim().toLowerCase();
  const targetBu = query.bisnisUnit !== undefined ? String(query.bisnisUnit).trim().toLowerCase() : null;
  const targetBranch = query.branch !== undefined ? String(query.branch).trim().toLowerCase() : null;
  const statusFilter = String(query.status || 'all').trim().toLowerCase();

  let siteMeta = null;
  const matchedAll = [];

  for (const emp of employees) {
    const bu = (String(emp.bisnisUnit || '-').trim() || '-').toLowerCase();
    const site = (String(emp.siteBisnis || '-').trim() || '-').toLowerCase();
    const branch = (String(emp.branch || '-').trim() || '-').toLowerCase();

    if (targetSite && site !== targetSite) continue;
    if (targetBu !== null && targetBu !== '' && bu !== targetBu) continue;
    if (targetBranch !== null && targetBranch !== '' && branch !== targetBranch) continue;

    const cls = classifyEmployeeContract(emp, { todayYmd, windowDays });
    if (!cls.category) continue;

    if (!siteMeta) {
      siteMeta = {
        bisnisUnit: String(emp.bisnisUnit || '-').trim() || '-',
        siteBisnis: String(emp.siteBisnis || '-').trim() || '-',
        branch: String(emp.branch || '-').trim() || '-',
        pks: emp.sitePks || emp.pks || '-',
        quotation: emp.siteQuotation || emp.quotation || '-',
        periode: emp.sitePeriode || '-',
        siteStatus: emp.siteStatus || 'Aktif'
      };
    }

    matchedAll.push({
      ...emp,
      doj: parseValidYmd(emp.doj || emp.kontrakMulai) || null,
      statusPtkp: String(emp.statusPtkp || '').trim() || '-',
      tandaTangan: emp.tandaTangan || (emp.docs && emp.docs.signature && emp.docs.signature.path) || '',
      contractMonitor: {
        category: cls.category,
        endDate: cls.endDate,
        daysDiff: cls.daysDiff,
        signedDiff: cls.signedDiff
      }
    });
  }

  const expiredCount = matchedAll.filter(e => e.contractMonitor.category === 'expired').length;
  const expiringCount = matchedAll.filter(e => e.contractMonitor.category === 'expiring').length;

  const filtered = matchedAll.filter(e => {
    if (statusFilter === 'expired') return e.contractMonitor.category === 'expired';
    if (statusFilter === 'expiring') return e.contractMonitor.category === 'expiring';
    return true;
  });

  // Urutkan yang sudah lewat terlama di atas, lalu yang paling mendekati jatuh tempo
  filtered.sort((a, b) => a.contractMonitor.signedDiff - b.contractMonitor.signedDiff);

  return {
    todayYmd,
    expiringWindowDays: windowDays,
    site: siteMeta || {
      bisnisUnit: query.bisnisUnit || '-',
      siteBisnis: query.siteBisnis || '-',
      branch: query.branch || '-',
      pks: '-',
      quotation: '-',
      periode: '-',
      siteStatus: '-'
    },
    counts: {
      expiredCount,
      expiringCount,
      totalNeedRenewal: expiredCount + expiringCount
    },
    employees: filtered
  };
}

module.exports = {
  DEFAULT_EXPIRING_DAYS,
  getExpiringWindowDays,
  getJakartaTodayYmd,
  parseValidYmd,
  addDaysYmd,
  diffDaysYmd,
  classifyEmployeeContract,
  buildContractSummary,
  buildSiteContractDetail
};
