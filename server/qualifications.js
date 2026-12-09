/**
 * Standar Kualifikasi Resmi HRD (42 Posisi Rekrutmen)
 * Digunakan oleh AI Filter (server/aiFilter.js) untuk mencocokkan profil pelamar
 * (Subject, Body Email, dan isi CV) dengan kebutuhan HRD PT Shelter Indonesia.
 */

const EDUCATION_RANKS = {
  SMP: 1,
  SMA: 2,
  SMK: 2,
  D3: 3,
  S1: 4,
  S2: 5
};

/**
 * Helper pembuat kriteria pencocokan kualifikasi.
 * @param {string} id
 * @param {string} label
 * @param {'mandatory'|'preferred'|'skill'|'soft_skill'|'availability'} type
 * @param {number} weight
 * @param {Array<string|RegExp>} keywords
 */
function crit(id, label, type, weight, keywords) {
  return { id, label, type, weight, keywords };
}

// Kumpulan keyword umum yang sering dipakai lintas posisi
const KW_COMM = ['komunikasi', 'komunikatif', 'communication', 'interpersonal', 'ramah', 'sopan', 'responsif'];
const KW_DISCIPLINE = ['disiplin', 'jujur', 'teliti', 'bertanggung jawab', 'tanggung jawab', 'cekatan', 'rapi', 'tegas'];
const KW_TEAM = ['individu', 'mandiri', 'tim', 'team', 'teamwork', 'bekerja sama', 'kolaborasi'];
const KW_SHIFT = ['shift', 'sistem shift', 'bersedia shift', 'siap shift'];
const KW_WEEKEND = ['weekend', 'akhir pekan', 'hari libur', 'sabtu minggu'];
const KW_SEHAT = ['sehat jasmani', 'sehat rohani', 'jasmani dan rohani', 'sehat fisik', 'kondisi fisik sehat', 'surat keterangan sehat'];
const KW_MS_OFFICE = ['microsoft office', 'ms office', 'ms. office', 'excel', 'word', 'spreadsheet'];
const KW_EXCEL_WORD = ['excel', 'ms excel', 'microsoft excel', 'word', 'ms word', 'microsoft word', 'microsoft office', 'ms office'];
const KW_GROOMING = ['berpenampilan rapi', 'penampilan rapi', 'menarik', 'well-groomed', 'well groomed', 'profesional', 'rapih'];
const KW_SOP = ['sop', 'standar operasional', 'prosedur operasional', 'prosedur perusahaan', 'instruksi kerja'];
const KW_JOIN_SOON = ['secepatnya', 'segera', 'immediately', 'siap bergabung', 'ready to join'];

/**
 * Definisi lengkap 42 posisi sesuai dokumen kualifikasi HRD.
 */
const HRD_QUALIFICATIONS = [
  {
    position: 'Customer service',
    aliases: ['customer service', 'cs', 'pelayanan pelanggan', 'layanan pelanggan'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'any',
    age: null,
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['customer service', 'hospitality', 'call center', 'pelayanan pelanggan', 'cs'] },
    criteria: [
      crit('cs_grooming', 'Penampilan rapi & profesional (well-groomed)', 'soft_skill', 6, KW_GROOMING),
      crit('cs_comm', 'Komunikasi baik, ramah, sopan & responsif', 'skill', 14, [...KW_COMM, 'pelayanan', 'empati']),
      crit('cs_service', 'Mampu melayani informasi & menangani keluhan pelanggan', 'skill', 20, ['keluhan', 'komplain', 'complaint', 'pelanggan', 'customer', 'informasi', 'service excellence', 'handling']),
      crit('cs_team', 'Mampu bekerja individu maupun dalam tim', 'soft_skill', 6, KW_TEAM),
      crit('cs_attitude', 'Disiplin, jujur, teliti & orientasi kepuasan pelanggan', 'soft_skill', 10, [...KW_DISCIPLINE, 'kepuasan pelanggan', 'customer satisfaction']),
      crit('cs_exp', 'Pengalaman Customer Service / Hospitality (nilai tambah; fresh graduate diterima)', 'preferred', 10, ['customer service', 'hospitality', 'resepsionis', 'front office', 'fresh graduate'])
    ],
    rawRequirements: [
      'Pendidikan minimal SMA/SMK sederajat.',
      'Laki-laki atau perempuan.',
      'Memiliki penampilan rapi dan profesional (well-groomed).',
      'Memiliki kemampuan komunikasi yang baik, ramah, sopan, dan responsif.',
      'Mampu memberikan pelayanan dan informasi kepada pelanggan.',
      'Mampu menangani pertanyaan maupun keluhan pelanggan dengan baik.',
      'Mampu bekerja secara individu maupun dalam tim.',
      'Disiplin, jujur, teliti, bertanggung jawab, dan berorientasi pada kepuasan pelanggan.',
      'Pengalaman di bidang Customer Service atau Hospitality menjadi nilai tambah.',
      'Fresh graduate dipersilakan melamar.'
    ]
  },
  {
    position: 'Front Office',
    aliases: ['front office', 'fo', 'front desk'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/sederajat', preferredMajors: [] },
    gender: 'P',
    age: null,
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['front office', 'hospitality', 'resepsionis', 'front desk', 'hotel'] },
    criteria: [
      crit('fo_grooming', 'Penampilan rapi & profesional (well-groomed)', 'soft_skill', 8, KW_GROOMING),
      crit('fo_comm', 'Komunikasi & interpersonal baik, ramah, sopan, responsif', 'skill', 16, KW_COMM),
      crit('fo_service', 'Memberikan informasi & menangani kebutuhan pelanggan secara profesional', 'skill', 20, ['informasi', 'pelanggan', 'tamu', 'guest', 'front office', 'front desk', 'hospitality', 'pelayanan']),
      crit('fo_attitude', 'Disiplin, teliti, jujur & bertanggung jawab', 'soft_skill', 10, KW_DISCIPLINE),
      crit('fo_exp', 'Diutamakan pengalaman Front Office / Hospitality', 'preferred', 12, ['front office', 'hospitality', 'resepsionis', 'hotel', 'guest relation'])
    ],
    rawRequirements: [
      'Pendidikan minimal SMA/sederajat.',
      'Perempuan.',
      'Memiliki penampilan rapi dan profesional (well-groomed).',
      'Memiliki kemampuan komunikasi dan interpersonal yang baik.',
      'Ramah, sopan, dan responsif dalam melayani pelanggan.',
      'Mampu memberikan informasi dan menerima serta menangani kebutuhan pelanggan.',
      'Mampu bekerja secara profesional.',
      'Disiplin, teliti, jujur, dan bertanggung jawab.',
      'Diutamakan memiliki pengalaman di bidang Front Office atau Hospitality.'
    ]
  },
  {
    position: 'Resepsionis',
    aliases: ['resepsionis', 'receptionist', 'front desk'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'P',
    age: { min: null, max: 30 },
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['resepsionis', 'receptionist', 'front office'] },
    criteria: [
      crit('res_grooming', 'Penampilan rapi & profesional (well-groomed)', 'soft_skill', 6, KW_GROOMING),
      crit('res_comm', 'Komunikasi, interpersonal baik, ramah & sopan', 'skill', 12, KW_COMM),
      crit('res_guest', 'Menerima & mengarahkan tamu/pelanggan sesuai kebutuhan', 'skill', 16, ['tamu', 'guest', 'mengarahkan', 'pelayanan', 'resepsionis', 'receptionist', 'telepon', 'penerimaan tamu']),
      crit('res_office', 'Mampu mengoperasikan komputer & Microsoft Office', 'mandatory', 14, ['komputer', ...KW_MS_OFFICE]),
      crit('res_admin', 'Kemampuan administrasi & pencatatan data sederhana', 'skill', 12, ['administrasi', 'pencatatan', 'data', 'buku tamu', 'registrasi', 'arsip']),
      crit('res_attitude', 'Teliti, disiplin, jujur & bertanggung jawab', 'soft_skill', 8, KW_DISCIPLINE),
      crit('res_exp', 'Diutamakan pengalaman sebagai Resepsionis / Front Office', 'preferred', 10, ['resepsionis', 'receptionist', 'front office'])
    ],
    rawRequirements: [
      'Perempuan, usia maksimal 30 tahun.',
      'Pendidikan minimal SMA/SMK sederajat.',
      'Memiliki penampilan rapi dan profesional (well-groomed).',
      'Memiliki kemampuan komunikasi dan interpersonal yang baik.',
      'Ramah, sopan, dan mampu memberikan pelayanan kepada tamu maupun pelanggan.',
      'Mampu menerima dan mengarahkan tamu sesuai kebutuhan.',
      'Mampu mengoperasikan komputer dan Microsoft Office.',
      'Memiliki kemampuan administrasi dan pencatatan data sederhana.',
      'Teliti, disiplin, jujur, dan bertanggung jawab.',
      'Diutamakan memiliki pengalaman sebagai Resepsionis atau Front Office.'
    ]
  },
  {
    position: 'Helper',
    aliases: ['helper', 'helper ekspedisi', 'ekspedisi helper'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'P',
    age: null,
    experience: { minYears: 1, required: true, freshGraduateAllowed: false, keywords: ['helper', 'helper ekspedisi', 'warehouse helper', 'gudang', 'ekspedisi', 'packing'] },
    criteria: [
      crit('hlp_exp', 'Pengalaman di bidang Helper (Helper Ekspedisi / Warehouse Helper)', 'mandatory', 22, ['helper', 'ekspedisi', 'warehouse', 'gudang', 'packing', 'sortir', 'loading']),
      crit('hlp_health', 'Sehat jasmani dan rohani', 'mandatory', 8, KW_SEHAT),
      crit('hlp_shift', 'Bersedia bekerja dengan sistem shift', 'availability', 10, KW_SHIFT),
      crit('hlp_skill', 'Cekatan, teliti, komunikatif & mengikuti SOP', 'skill', 14, ['cekatan', 'teliti', 'komunikatif', ...KW_SOP]),
      crit('hlp_attitude', 'Disiplin, jujur, bertanggung jawab, kerja individu/tim', 'soft_skill', 10, [...KW_DISCIPLINE, ...KW_TEAM])
    ],
    rawRequirements: [
      'Pendidikan minimal SMA/SMK sederajat.',
      'Perempuan.',
      'Memiliki pengalaman di bidang Helper, khususnya Helper Ekspedisi atau Warehouse Helper.',
      'Sehat jasmani dan rohani.',
      'Bersedia bekerja dengan sistem shift.',
      'Mampu bekerja secara cekatan, teliti, dan komunikatif.',
      'Memiliki sikap disiplin, jujur, bertanggung jawab, mampu bekerja secara individu maupun dalam tim.',
      'Dapat mengikuti prosedur operasional perusahaan dengan baik.'
    ]
  },
  {
    position: 'Warehouse staff',
    aliases: ['warehouse staff', 'staff warehouse', 'staff gudang', 'staf gudang', 'admin gudang'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'any',
    age: null,
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['warehouse', 'gudang', 'pergudangan', 'logistik', 'inventory'] },
    criteria: [
      crit('ws_flow', 'Memahami penerimaan, penyimpanan, pencatatan & pengeluaran barang', 'skill', 18, ['penerimaan', 'penyimpanan', 'pengeluaran', 'inbound', 'outbound', 'fifo', 'fefo', 'gudang', 'warehouse', 'pergudangan']),
      crit('ws_check', 'Mampu mengecek jumlah & kondisi barang', 'skill', 12, ['pengecekan', 'jumlah barang', 'kondisi barang', 'stock opname', 'opname', 'cek barang']),
      crit('ws_sku', 'Mampu membaca kode barang, SKU, label & dokumen pergudangan', 'skill', 16, ['sku', 'kode barang', 'label', 'barcode', 'surat jalan', 'delivery order', 'pick list', 'dokumen gudang']),
      crit('ws_excel', 'Mampu mengoperasikan Microsoft Excel & pencatatan stok', 'mandatory', 14, ['excel', 'ms excel', 'microsoft excel', 'stok', 'inventory', 'pencatatan stok']),
      crit('ws_shift', 'Bersedia bekerja sistem shift', 'availability', 8, KW_SHIFT),
      crit('ws_attitude', 'Teliti, cekatan, disiplin, bertanggung jawab, individu/tim', 'soft_skill', 8, [...KW_DISCIPLINE, ...KW_TEAM]),
      crit('ws_exp', 'Diutamakan pengalaman di bidang pergudangan (warehouse)', 'preferred', 10, ['warehouse', 'gudang', 'pergudangan', 'logistik'])
    ],
    rawRequirements: [
      'Laki-laki atau perempuan.',
      'Pendidikan minimal SMA/SMK sederajat.',
      'Diutamakan memiliki pengalaman di bidang pergudangan (warehouse).',
      'Memahami proses penerimaan, penyimpanan, pencatatan, dan pengeluaran barang.',
      'Mampu melakukan pengecekan jumlah dan kondisi barang.',
      'Mampu membaca kode barang, SKU, label, dan dokumen pergudangan.',
      'Mampu mengoperasikan Microsoft Excel dan melakukan pencatatan stok barang.',
      'Teliti, cekatan, disiplin, dan bertanggung jawab.',
      'Bersedia bekerja dengan sistem shift.',
      'Mampu bekerja secara individu maupun dalam tim.'
    ]
  },
  {
    position: 'Driver Direksi',
    aliases: ['driver direksi', 'driver direktur', 'supir direksi', 'sopir direksi', 'driver pribadi'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'L',
    age: { min: null, max: 45 },
    experience: { minYears: 2, required: true, freshGraduateAllowed: false, keywords: ['driver pribadi', 'driver direksi', 'driver direktur', 'sopir pribadi', 'sopir direksi', 'driver'] },
    criteria: [
      crit('dd_sima', 'Memiliki SIM A aktif', 'mandatory', 20, [/\bsim\s*a\b/i, 'sim a aktif']),
      crit('dd_exp', 'Pengalaman sebagai driver pribadi / driver direksi minimal 2 tahun', 'mandatory', 18, ['driver pribadi', 'driver direksi', 'driver direktur', 'sopir pribadi', 'sopir direksi', 'driver']),
      crit('dd_route', 'Memahami rute jalan & wilayah Jabodetabek', 'skill', 14, ['jabodetabek', 'jakarta', 'bogor', 'depok', 'tangerang', 'bekasi', 'rute', 'navigasi', 'google maps', 'waze']),
      crit('dd_drive', 'Berkendara baik, aman, memahami perawatan dasar & kebersihan kendaraan', 'skill', 12, ['perawatan kendaraan', 'kebersihan kendaraan', 'matic', 'manual', 'safety driving', 'berkendara']),
      crit('dd_ethics', 'Disiplin, jujur, sopan, menjaga kerahasiaan perusahaan', 'soft_skill', 10, [...KW_DISCIPLINE, 'sopan', 'etika', 'kerahasiaan', 'rahasia']),
      crit('dd_flex', 'Bersedia bekerja dengan waktu yang fleksibel', 'availability', 8, ['fleksibel', 'flexible', 'overtime', 'lembur'])
    ],
    rawRequirements: [
      'Laki-laki, usia maksimal 45 tahun.',
      'Pendidikan minimal SMA/SMK sederajat.',
      'Memiliki SIM A aktif.',
      'Memiliki pengalaman sebagai driver pribadi atau driver direksi minimal 2 tahun.',
      'Memahami rute jalan dan wilayah Jabodetabek.',
      'Memiliki kemampuan berkendara yang baik, aman, dan bertanggung jawab.',
      'Memahami perawatan dasar kendaraan dan menjaga kebersihan kendaraan.',
      'Disiplin, jujur, sopan, dan memiliki etika kerja yang baik.',
      'Memiliki komunikasi yang baik serta mampu menjaga kerahasiaan perusahaan.',
      'Bersedia bekerja dengan waktu yang fleksibel.'
    ]
  },
  {
    position: 'Driver Expedisi',
    aliases: ['driver expedisi', 'driver ekspedisi', 'sopir ekspedisi', 'supir ekspedisi'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'L',
    age: null,
    experience: { minYears: 1, required: true, freshGraduateAllowed: false, keywords: ['driver ekspedisi', 'driver expedisi', 'driver logistik', 'driver pengiriman', 'driver'] },
    criteria: [
      crit('de_simb1', 'Memiliki SIM B1 / B1 Umum aktif', 'mandatory', 22, [/\bsim\s*b1(\s*umum)?\b/i, /\bb1\s*umum\b/i]),
      crit('de_exp', 'Pengalaman Driver Ekspedisi / Logistik minimal 1 tahun', 'mandatory', 16, ['driver ekspedisi', 'driver expedisi', 'driver logistik', 'ekspedisi', 'logistik', 'pengiriman']),
      crit('de_route', 'Memahami rute pengiriman & operasional kendaraan aman', 'skill', 12, ['rute', 'pengiriman', 'kendaraan operasional', 'box', 'engkel', 'cdd', 'cde', 'truk']),
      crit('de_load', 'Memahami proses pengiriman, loading & unloading barang', 'skill', 12, ['loading', 'unloading', 'bongkar muat', 'pengiriman']),
      crit('de_doc', 'Memastikan kesesuaian barang dengan Surat Jalan / Delivery Order (DO)', 'skill', 14, ['surat jalan', 'delivery order', /\bdo\b/i, 'kesesuaian barang']),
      crit('de_phys', 'Fisik sehat, mobilitas tinggi, disiplin, jujur & tepat waktu', 'soft_skill', 8, [...KW_SEHAT, 'mobilitas tinggi', ...KW_DISCIPLINE, 'tepat waktu'])
    ],
    rawRequirements: [
      'Laki-laki.',
      'Pendidikan minimal SMA/SMK sederajat.',
      'Memiliki SIM B1/B1 Umum yang masih aktif sesuai jenis kendaraan operasional.',
      'Memiliki pengalaman sebagai Driver Ekspedisi atau Logistik minimal 1 tahun.',
      'Memahami rute pengiriman dan wilayah operasional.',
      'Mampu mengoperasikan kendaraan operasional dengan aman dan bertanggung jawab.',
      'Memahami proses pengiriman, loading, dan unloading barang.',
      'Mampu memastikan kesesuaian barang dengan Surat Jalan atau Delivery Order (DO).',
      'Memiliki kondisi fisik yang sehat dan mampu bekerja dengan mobilitas tinggi.',
      'Disiplin, jujur, bertanggung jawab, dan tepat waktu.'
    ]
  },
  {
    position: 'Driver Logistik',
    aliases: ['driver logistik', 'sopir logistik', 'supir logistik'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'L',
    age: null,
    experience: { minYears: 1, required: true, freshGraduateAllowed: false, keywords: ['driver', 'driver logistik', 'driver ekspedisi', 'sopir', 'pengiriman'] },
    criteria: [
      crit('dl_simb1', 'Memiliki SIM B1 aktif', 'mandatory', 22, [/\bsim\s*b1\b/i]),
      crit('dl_exp', 'Memiliki pengalaman sebagai Driver', 'mandatory', 16, ['driver', 'sopir', 'supir', 'logistik', 'pengiriman']),
      crit('dl_route', 'Memahami rute & area pengiriman/pengambilan barang', 'skill', 12, ['rute', 'pengiriman', 'pengambilan', 'area', 'kendaraan operasional']),
      crit('dl_load', 'Memahami proses loading dan unloading barang', 'skill', 12, ['loading', 'unloading', 'bongkar muat']),
      crit('dl_doc', 'Memeriksa kesesuaian barang dengan Surat Jalan / Delivery Order (DO)', 'skill', 14, ['surat jalan', 'delivery order', /\bdo\b/i]),
      crit('dl_maint', 'Menjaga kebersihan & pengecekan kondisi kendaraan', 'skill', 8, ['kebersihan kendaraan', 'pengecekan kendaraan', 'perawatan kendaraan']),
      crit('dl_attitude', 'Bertanggung jawab, disiplin, jujur & tepat waktu', 'soft_skill', 8, [...KW_DISCIPLINE, 'tepat waktu'])
    ],
    rawRequirements: [
      'Laki-laki.',
      'Pendidikan minimal SMA/SMK sederajat.',
      'Memiliki pengalaman sebagai Driver.',
      'Memiliki SIM B1 yang masih aktif.',
      'Memahami rute dan area pengiriman/pengambilan barang.',
      'Mampu mengoperasikan kendaraan operasional dengan aman.',
      'Memahami proses loading dan unloading barang.',
      'Mampu memeriksa kesesuaian barang dengan Surat Jalan/Delivery Order (DO).',
      'Bertanggung jawab, disiplin, jujur, dan tepat waktu.',
      'Mampu menjaga kebersihan serta melakukan pengecekan kondisi kendaraan.'
    ]
  },
  {
    position: 'Security Guard',
    aliases: ['security guard', 'security', 'satpam', 'petugas keamanan'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'L',
    age: { min: null, max: 40 },
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['security', 'satpam', 'pengamanan', 'patroli'] },
    criteria: [
      crit('sg_gada', 'Memiliki sertifikat Gada Pratama', 'mandatory', 22, ['gada pratama', 'gadapratama', 'sertifikat satpam']),
      crit('sg_kta', 'Memiliki KTA (Kartu Tanda Anggota Satpam) masih berlaku', 'mandatory', 20, [/\bkta\b/i, 'kartu tanda anggota', 'kta satpam']),
      crit('sg_sec', 'Kemampuan pengamanan, patroli rutin & pemeriksaan identitas/kendaraan', 'skill', 20, ['pengamanan', 'penjagaan', 'patroli', 'identitas', 'tamu', 'keluar masuk', 'kendaraan', 'prosedur keamanan', 'pos']),
      crit('sg_attitude', 'Disiplin, tegas, jujur, bertanggung jawab & teliti', 'soft_skill', 10, KW_DISCIPLINE)
    ],
    rawRequirements: [
      'Laki-laki, usia maksimal 40 tahun.',
      'Pendidikan minimal SMA/SMK sederajat.',
      'Memiliki sertifikat Gada Pratama.',
      'Memiliki KTA (Kartu Tanda Anggota Satpam) yang masih berlaku.',
      'Memiliki kemampuan dalam bidang pengamanan dan penjagaan lingkungan perusahaan.',
      'Mampu melakukan patroli rutin.',
      'Mampu melakukan pemeriksaan identitas karyawan dan tamu.',
      'Mampu melakukan pengawasan keluar masuk kendaraan dan barang.',
      'Disiplin, tegas, jujur, bertanggung jawab, dan teliti.',
      'Mampu menjalankan prosedur keamanan perusahaan dengan baik.'
    ]
  },
  {
    position: 'Danru',
    aliases: ['danru', 'komandan regu', 'chief security', 'leader security'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'L',
    age: { min: null, max: 45 },
    experience: { minYears: 2, required: true, freshGraduateAllowed: false, keywords: ['danru', 'komandan regu', 'security', 'satpam'] },
    criteria: [
      crit('dr_gada', 'Memiliki sertifikat Gada Pratama masih berlaku', 'mandatory', 18, ['gada pratama', 'gadapratama', 'gada madya']),
      crit('dr_kta', 'Memiliki KTA Satpam masih berlaku', 'mandatory', 16, [/\bkta\b/i, 'kartu tanda anggota']),
      crit('dr_exp', 'Pengalaman sebagai Security minimal 2 tahun (diutamakan pernah Danru)', 'mandatory', 18, ['danru', 'komandan regu', 'security', 'satpam']),
      crit('dr_lead', 'Memimpin, mengarahkan, mengoordinasikan & menyusun jadwal anggota', 'skill', 14, ['memimpin', 'leadership', 'mengoordinasikan', 'jadwal kerja', 'pembagian tugas', 'regu']),
      crit('dr_sop', 'Prosedur pengamanan, patroli, keadaan darurat & laporan keamanan', 'skill', 14, ['patroli', 'keadaan darurat', 'emergency', 'laporan kegiatan', 'kejadian keamanan', 'pengamanan']),
      crit('dr_attitude', 'Tegas, disiplin, bertanggung jawab & komunikasi baik', 'soft_skill', 6, [...KW_DISCIPLINE, ...KW_COMM])
    ],
    rawRequirements: [
      'Laki-laki, usia maksimal 45 tahun.',
      'Pendidikan minimal SMA/SMK sederajat.',
      'Memiliki sertifikat Gada Pratama yang masih berlaku.',
      'Memiliki KTA (Kartu Tanda Anggota Satpam) yang masih berlaku.',
      'Memiliki pengalaman sebagai Security minimal 2 tahun, diutamakan pernah menjadi Danru.',
      'Memiliki kemampuan memimpin, mengarahkan, dan mengoordinasikan anggota Security.',
      'Mampu menyusun jadwal kerja dan pembagian tugas anggota regu.',
      'Memahami prosedur pengamanan, patroli, serta penanganan keadaan darurat.',
      'Tegas, disiplin, bertanggung jawab, dan memiliki kemampuan komunikasi yang baik.',
      'Mampu membuat laporan kegiatan dan kejadian keamanan.'
    ]
  },
  {
    position: 'Shift Leader',
    aliases: ['shift leader', 'team leader', 'koordinator operasional', 'leader operasional'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'any',
    age: null,
    experience: { minYears: 1, required: true, freshGraduateAllowed: false, keywords: ['shift leader', 'leader', 'koordinator operasional', 'team leader', 'supervisor'] },
    criteria: [
      crit('sl_exp', 'Pengalaman Leader / Koordinator Operasional minimal 1 tahun', 'mandatory', 20, ['shift leader', 'leader', 'koordinator operasional', 'team leader', 'supervisor']),
      crit('sl_lead', 'Memimpin, mengarahkan, mengawasi & mengatur jadwal kerja tim shift', 'skill', 18, ['memimpin', 'leadership', 'mengarahkan', 'mengawasi', 'pembagian tugas', 'jadwal kerja']),
      crit('sl_ops', 'Memahami proses operasional sesuai SOP & monitoring target/produktivitas', 'skill', 18, [...KW_SOP, 'operasional', 'monitoring', 'target', 'produktivitas', 'kpi']),
      crit('sl_comm', 'Komunikasi, koordinasi & problem solving baik', 'skill', 10, [...KW_COMM, 'koordinasi', 'problem solving']),
      crit('sl_shift', 'Bersedia kerja sistem shift & akhir pekan (weekend)', 'availability', 10, [...KW_SHIFT, ...KW_WEEKEND]),
      crit('sl_attitude', 'Disiplin, tegas, teliti & bertanggung jawab', 'soft_skill', 8, KW_DISCIPLINE)
    ],
    rawRequirements: [
      'Laki-laki atau perempuan.',
      'Pendidikan minimal SMA/SMK sederajat.',
      'Memiliki pengalaman sebagai Leader atau Koordinator Operasional minimal 1 tahun.',
      'Memiliki kemampuan memimpin, mengarahkan, dan mengawasi anggota tim.',
      'Mampu mengatur pembagian tugas dan jadwal kerja karyawan dalam satu shift.',
      'Memahami proses operasional serta mampu memastikan pekerjaan berjalan sesuai SOP.',
      'Mampu melakukan monitoring pencapaian target dan produktivitas kerja.',
      'Memiliki kemampuan komunikasi, koordinasi, dan problem solving yang baik.',
      'Disiplin, tegas, teliti, dan bertanggung jawab.',
      'Bersedia bekerja dengan sistem shift dan pada akhir pekan (weekend).'
    ]
  },
  {
    position: 'TKBM',
    aliases: ['tkbm', 'tenaga kerja bongkar muat', 'bongkar muat', 'porter gudang'],
    education: { minLevel: 'SMP', minRank: EDUCATION_RANKS.SMP, label: 'Minimal SMP/sederajat', preferredMajors: [] },
    gender: 'L',
    age: null,
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['bongkar muat', 'tkbm', 'loading', 'unloading', 'gudang'] },
    criteria: [
      crit('tk_phys', 'Kondisi fisik sehat dan kuat', 'mandatory', 16, [...KW_SEHAT, 'fisik kuat', 'tenaga']),
      crit('tk_task', 'Mampu pemindahan, pengangkatan, penyusunan & penataan barang dengan aman', 'skill', 22, ['bongkar muat', 'loading', 'unloading', 'pemindahan', 'pengangkatan', 'penyusunan', 'penataan barang', 'tkbm']),
      crit('tk_k3', 'Memahami dasar-dasar K3 (Keselamatan & Kesehatan Kerja)', 'skill', 14, [/\bk3\b/i, 'keselamatan kerja', 'kesehatan kerja', 'safety']),
      crit('tk_target', 'Bersedia bekerja dengan target & mengikuti instruksi kerja', 'availability', 10, ['target', 'instruksi kerja', ...KW_TEAM]),
      crit('tk_attitude', 'Disiplin, jujur, bertanggung jawab, cekatan & etos kerja baik', 'soft_skill', 10, [...KW_DISCIPLINE, 'etos kerja']),
      crit('tk_exp', 'Pengalaman di bidang bongkar muat barang (nilai tambah)', 'preferred', 10, ['bongkar muat', 'tkbm', 'kuli panggul', 'gudang', 'ekspedisi'])
    ],
    rawRequirements: [
      'Laki-laki.',
      'Pendidikan minimal SMP/sederajat.',
      'Memiliki kondisi fisik yang sehat dan kuat.',
      'Memiliki pengalaman di bidang bongkar muat barang menjadi nilai tambah.',
      'Mampu melakukan kegiatan pemindahan, pengangkatan, penyusunan, dan penataan barang.',
      'Mampu bekerja secara cekatan dan memperhatikan keamanan barang selama proses bongkar muat.',
      'Memahami dasar-dasar keselamatan dan kesehatan kerja (K3).',
      'Mampu bekerja secara individu maupun dalam tim.',
      'Disiplin, jujur, bertanggung jawab, dan memiliki etos kerja yang baik.',
      'Bersedia bekerja dengan target dan mengikuti instruksi kerja.'
    ]
  },
  {
    position: 'Admin Operasional',
    aliases: ['admin operasional', 'operasional admin', 'admin ops'],
    education: { minLevel: 'D3', minRank: EDUCATION_RANKS.D3, label: 'Minimal D3 semua jurusan', preferredMajors: [] },
    gender: 'any',
    age: { min: null, max: 30 },
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['admin operasional', 'administrasi', 'operasional'] },
    criteria: [
      crit('ao_office', 'Menguasai Microsoft Office (terutama Excel & Word)', 'mandatory', 20, KW_EXCEL_WORD),
      crit('ao_admin', 'Kemampuan administrasi & pengelolaan data yang baik', 'skill', 20, ['administrasi', 'pengelolaan data', 'data entry', 'rekap', 'laporan', 'operasional', 'vlookup', 'pivot']),
      crit('ao_comm', 'Komunikasi & koordinasi baik, kerja individu/tim', 'skill', 12, [...KW_COMM, 'koordinasi', ...KW_TEAM]),
      crit('ao_attitude', 'Teliti, disiplin, cekatan & bertanggung jawab', 'soft_skill', 10, KW_DISCIPLINE),
      crit('ao_exp', 'Diutamakan pengalaman administrasi / operasional', 'preferred', 12, ['administrasi', 'admin', 'operasional'])
    ],
    rawRequirements: [
      'Usia maksimal 30 tahun.',
      'Laki-laki atau perempuan.',
      'Pendidikan minimal D3 semua jurusan.',
      'Mampu mengoperasikan Microsoft Office, terutama Excel dan Word.',
      'Memiliki kemampuan administrasi dan pengelolaan data yang baik.',
      'Memiliki kemampuan komunikasi dan koordinasi yang baik.',
      'Teliti, disiplin, cekatan, dan bertanggung jawab.',
      'Mampu bekerja secara individu maupun dalam tim.',
      'Diutamakan memiliki pengalaman di bidang administrasi atau operasional.'
    ]
  },
  {
    position: 'Staff Admin',
    aliases: ['staff admin', 'staf admin', 'staff administrasi', 'admin'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'any',
    age: null,
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['administrasi', 'staff admin', 'admin'] },
    criteria: [
      crit('sa_office', 'Menguasai Microsoft Office (terutama Excel & Word)', 'mandatory', 20, KW_EXCEL_WORD),
      crit('sa_archive', 'Kemampuan pengarsipan & pengelolaan data', 'skill', 20, ['pengarsipan', 'arsip', 'filing', 'administrasi', 'pengelolaan data', 'surat', 'rekap', 'data entry']),
      crit('sa_comm', 'Komunikasi, koordinasi baik & kerja individu/tim', 'skill', 12, [...KW_COMM, 'koordinasi', ...KW_TEAM]),
      crit('sa_target', 'Mampu bekerja sesuai target & tepat waktu', 'availability', 10, ['target', 'tepat waktu', 'deadline']),
      crit('sa_attitude', 'Teliti, rapi, disiplin & bertanggung jawab', 'soft_skill', 10, KW_DISCIPLINE),
      crit('sa_exp', 'Diutamakan pengalaman di bidang administrasi', 'preferred', 12, ['administrasi', 'staff admin', 'admin'])
    ],
    rawRequirements: [
      'Pendidikan minimal SMA/SMK sederajat.',
      'Laki-laki atau perempuan.',
      'Diutamakan memiliki pengalaman di bidang administrasi.',
      'Mampu mengoperasikan Microsoft Office, terutama Excel dan Word.',
      'Memiliki kemampuan pengarsipan dan pengelolaan data.',
      'Teliti, rapi, disiplin, dan bertanggung jawab.',
      'Memiliki kemampuan komunikasi dan koordinasi yang baik.',
      'Mampu bekerja secara individu maupun dalam tim.',
      'Mampu bekerja sesuai target dan menyelesaikan tugas tepat waktu.'
    ]
  },
  {
    position: 'QC Line',
    aliases: ['qc line', 'quality control line', 'qc produksi'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMK/D3 jurusan Teknik atau terkait', preferredMajors: ['teknik', 'engineering', 'industri', 'mesin', 'elektro', 'kimia'] },
    gender: 'any',
    age: { min: null, max: 30 },
    experience: { minYears: 1, required: true, freshGraduateAllowed: false, keywords: ['quality control', /\bqc\b/i, 'inspeksi', 'qa/qc'] },
    criteria: [
      crit('ql_exp', 'Memiliki pengalaman di bidang Quality Control (QC)', 'mandatory', 22, ['quality control', /\bqc\b/i, 'qc line', 'quality assurance', 'inspeksi']),
      crit('ql_inspect', 'Memahami pemeriksaan kualitas & identifikasi ketidaksesuaian produk', 'skill', 22, ['pemeriksaan kualitas', 'pengendalian kualitas', 'ketidaksesuaian', 'defect', 'reject', 'ng', 'inspeksi', 'kalibrasi']),
      crit('ql_sop', 'Mampu bekerja sesuai Standar Operasional Prosedur (SOP)', 'skill', 12, KW_SOP),
      crit('ql_attitude', 'Teliti, cekatan, aktif & komunikatif', 'soft_skill', 10, [...KW_DISCIPLINE, 'aktif', 'komunikatif'])
    ],
    rawRequirements: [
      'Laki-laki atau perempuan, usia maksimal 30 tahun.',
      'Pendidikan minimal SMK/D3 jurusan Teknik atau bidang terkait.',
      'Memiliki pengalaman di bidang Quality Control (QC).',
      'Memahami proses pemeriksaan dan pengendalian kualitas produk.',
      'Mampu melakukan pengecekan serta mengidentifikasi ketidaksesuaian produk.',
      'Teliti, cekatan, aktif, dan komunikatif.',
      'Mampu bekerja sesuai standar operasional prosedur (SOP).'
    ]
  },
  {
    position: 'QC Incoming',
    aliases: ['qc incoming', 'incoming quality control', 'iqc', 'quality control incoming'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMK/D3 jurusan Teknik, Kimia, atau terkait', preferredMajors: ['teknik', 'kimia', 'analis kimia', 'industri', 'engineering'] },
    gender: 'any',
    age: null,
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['incoming quality control', 'qc incoming', 'quality control', /\bqc\b/i] },
    criteria: [
      crit('qi_inspect', 'Memahami pemeriksaan kualitas barang/material masuk & kesesuaian standar', 'skill', 22, ['incoming', 'material masuk', 'spesifikasi', 'standar perusahaan', 'coa', 'sampling', 'quality control', /\bqc\b/i]),
      crit('qi_doc', 'Mampu melakukan pencatatan & dokumentasi hasil pemeriksaan', 'skill', 14, ['pencatatan', 'dokumentasi', 'laporan pemeriksaan', 'checksheet', 'form qc']),
      crit('qi_shift', 'Bersedia sistem shift & bergabung secepatnya', 'availability', 12, [...KW_SHIFT, ...KW_JOIN_SOON]),
      crit('qi_attitude', 'Teliti, cekatan, komunikatif, jujur & bertanggung jawab', 'soft_skill', 10, [...KW_DISCIPLINE, 'komunikatif']),
      crit('qi_exp', 'Diutamakan pengalaman QC khususnya Incoming Quality Control', 'preferred', 12, ['incoming', 'quality control', /\bqc\b/i, /\biqc\b/i])
    ],
    rawRequirements: [
      'Laki-laki atau perempuan.',
      'Pendidikan minimal SMK/D3 jurusan Teknik, Kimia, atau bidang terkait.',
      'Diutamakan memiliki pengalaman di bidang Quality Control (QC), khususnya Incoming Quality Control.',
      'Memahami proses pemeriksaan dan pengecekan kualitas barang atau material yang masuk.',
      'Mampu melakukan pemeriksaan kesesuaian barang berdasarkan spesifikasi dan standar perusahaan.',
      'Teliti, cekatan, komunikatif, jujur, dan bertanggung jawab.',
      'Mampu melakukan pencatatan dan dokumentasi hasil pemeriksaan.',
      'Bersedia bekerja dengan sistem shift.',
      'Bersedia bergabung secepatnya.'
    ]
  },
  {
    position: 'Beauty Advisor',
    aliases: ['beauty advisor', 'ba', 'spg kecantikan', 'beauty consultant'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'P',
    age: { min: null, max: 30 },
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['beauty advisor', 'spg', 'sales promotion', 'kosmetik', 'skincare'] },
    criteria: [
      crit('ba_grooming', 'Penampilan rapi, menarik & profesional', 'soft_skill', 8, KW_GROOMING),
      crit('ba_product', 'Memahami dasar produk kecantikan, skincare & kosmetik', 'skill', 20, ['kecantikan', 'skincare', 'skin care', 'kosmetik', 'makeup', 'beauty', 'produk kecantikan']),
      crit('ba_sell', 'Komunikasi, edukasi produk, pelayanan & selling skill berorientasi target', 'skill', 20, ['selling', 'penjualan', 'edukasi produk', 'rekomendasi', 'target penjualan', 'kepuasan pelanggan', ...KW_COMM]),
      crit('ba_attitude', 'Ramah, percaya diri, aktif & bertanggung jawab', 'soft_skill', 8, ['ramah', 'percaya diri', 'aktif', 'bertanggung jawab']),
      crit('ba_exp', 'Diutamakan pengalaman Beauty Advisor, SPG, atau Sales Promotion', 'preferred', 12, ['beauty advisor', 'spg', 'sales promotion', 'promotor', 'retail'])
    ],
    rawRequirements: [
      'Perempuan, usia maksimal 30 tahun.',
      'Pendidikan minimal SMA/SMK sederajat.',
      'Memiliki penampilan rapi, menarik, dan profesional.',
      'Memiliki kemampuan komunikasi dan interpersonal yang baik.',
      'Memahami dasar-dasar produk kecantikan, skincare, dan kosmetik.',
      'Mampu memberikan informasi, rekomendasi, serta edukasi produk kepada pelanggan.',
      'Memiliki kemampuan pelayanan pelanggan dan penjualan (selling skill).',
      'Berorientasi pada target penjualan dan kepuasan pelanggan.',
      'Ramah, percaya diri, aktif, dan bertanggung jawab.',
      'Diutamakan memiliki pengalaman sebagai Beauty Advisor, SPG, atau Sales Promotion.'
    ]
  },
  {
    position: 'Cutting Packing',
    aliases: ['cutting packing', 'cutting & packing', 'operator cutting', 'packing pvc'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'L',
    age: { min: 18, max: 30 },
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['cutting', 'packing', 'pvc', 'produksi'] },
    criteria: [
      crit('cp_health', 'Sehat jasmani dan rohani', 'mandatory', 8, KW_SEHAT),
      crit('cp_area', 'Bersedia ditempatkan di area produksi & bekerja sesuai target/instruksi', 'availability', 12, ['area produksi', 'produksi', 'target', 'instruksi kerja']),
      crit('cp_tool', 'Mampu mengoperasikan peralatan cutting & melakukan pengemasan produk', 'skill', 22, ['cutting', 'pemotongan', 'packing', 'pengemasan', 'mesin potong', 'alat cutting']),
      crit('cp_exp', 'Diutamakan pengalaman cutting & packing khususnya material PVC', 'preferred', 14, ['pvc', 'cutting', 'packing', 'pengemasan']),
      crit('cp_attitude', 'Teliti, cekatan, disiplin & bertanggung jawab', 'soft_skill', 8, KW_DISCIPLINE)
    ],
    rawRequirements: [
      'Pendidikan minimal SMA/SMK sederajat.',
      'Pria, usia 18–30 tahun.',
      'Sehat jasmani dan rohani.',
      'Bersedia ditempatkan di area produksi.',
      'Diutamakan memiliki pengalaman di bagian cutting dan packing, khususnya material PVC.',
      'Mampu mengoperasikan peralatan cutting dan melakukan pengemasan produk.',
      'Teliti, cekatan, disiplin, dan bertanggung jawab.',
      'Mampu bekerja sesuai target dan instruksi kerja.'
    ]
  },
  {
    position: 'Office Boy / Cleaning Service',
    aliases: ['office boy', 'office girl', 'cleaning service', 'ob', 'og', 'janitor', 'housekeeping'],
    education: { minLevel: 'SMP', minRank: EDUCATION_RANKS.SMP, label: 'Minimal SMP/SMA sederajat', preferredMajors: [] },
    gender: 'any',
    age: { min: null, max: 40 },
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['cleaning service', 'office boy', 'housekeeping', 'kebersihan'] },
    criteria: [
      crit('ob_health', 'Sehat jasmani dan rohani', 'mandatory', 8, KW_SEHAT),
      crit('ob_clean', 'Memahami dasar kebersihan, peralatan cleaning & menjaga kerapian area', 'skill', 24, ['kebersihan', 'cleaning', 'peralatan cleaning', 'kerapian', 'mengepel', 'menyapu', 'sanitasi', 'housekeeping', 'office boy']),
      crit('ob_shift', 'Bersedia bekerja dengan sistem shift', 'availability', 10, KW_SHIFT),
      crit('ob_attitude', 'Rajin, cekatan, teliti, disiplin, kerja individu/tim', 'soft_skill', 10, ['rajin', ...KW_DISCIPLINE, ...KW_TEAM]),
      crit('ob_exp', 'Diutamakan memiliki pengalaman sebagai Cleaning Service', 'preferred', 12, ['cleaning service', 'office boy', 'office girl', 'housekeeping'])
    ],
    rawRequirements: [
      'Pendidikan minimal SMP/SMA sederajat.',
      'Laki-laki atau perempuan.',
      'Usia maksimal 40 tahun.',
      'Sehat jasmani dan rohani.',
      'Memahami dasar-dasar kebersihan dan penggunaan peralatan cleaning service.',
      'Mampu menjaga kebersihan dan kerapian area kerja.',
      'Rajin, cekatan, teliti, disiplin, dan bertanggung jawab.',
      'Mampu bekerja secara individu maupun dalam tim.',
      'Bersedia bekerja dengan sistem shift.',
      'Diutamakan memiliki pengalaman sebagai Cleaning Service.'
    ]
  },
  {
    position: 'Crew Store',
    aliases: ['crew store', 'store crew', 'pramuniaga', 'kasir toko'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'any',
    age: { min: null, max: 30 },
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['crew store', 'store crew', 'kasir', 'pramuniaga', 'retail'] },
    criteria: [
      crit('st_grooming', 'Penampilan rapi, bersih & sopan', 'soft_skill', 6, [...KW_GROOMING, 'bersih', 'sopan']),
      crit('st_service', 'Komunikasi, pelayanan pelanggan & dasar operasional toko', 'skill', 16, [...KW_COMM, 'pelayanan pelanggan', 'operasional toko', 'retail', 'pramuniaga']),
      crit('st_display', 'Penataan, pengecekan & pengisian stok barang (display & restocking)', 'skill', 18, ['display', 'restocking', 'stok barang', 'penataan', 'rak', 'fifo', 'expired']),
      crit('st_pos', 'Mampu mengoperasikan mesin kasir (POS) menjadi nilai tambah', 'preferred', 12, ['kasir', /\bpos\b/i, 'point of sale', 'edc', 'transaksi']),
      crit('st_shift', 'Bersedia sistem shift termasuk akhir pekan & hari libur', 'availability', 10, [...KW_SHIFT, ...KW_WEEKEND]),
      crit('st_attitude', 'Jujur, teliti, disiplin, cekatan & bertanggung jawab', 'soft_skill', 10, KW_DISCIPLINE)
    ],
    rawRequirements: [
      'Laki-laki atau perempuan.',
      'Pendidikan minimal SMA/SMK sederajat.',
      'Usia maksimal 30 tahun.',
      'Memiliki penampilan rapi, bersih, dan sopan.',
      'Memiliki kemampuan komunikasi dan pelayanan pelanggan yang baik.',
      'Mampu melakukan penataan, pengecekan, dan pengisian stok barang (display dan restocking).',
      'Mampu mengoperasikan mesin kasir (POS) menjadi nilai tambah.',
      'Memahami dasar-dasar pelayanan dan operasional toko.',
      'Jujur, teliti, disiplin, cekatan, dan bertanggung jawab.',
      'Bersedia bekerja dengan sistem shift, termasuk akhir pekan dan hari libur.'
    ]
  },
  {
    position: 'Manager Store',
    aliases: ['manager store', 'store manager', 'kepala toko', 'supervisor retail'],
    education: { minLevel: 'D3', minRank: EDUCATION_RANKS.D3, label: 'Minimal D3/S1 semua jurusan', preferredMajors: [] },
    gender: 'any',
    age: { min: null, max: 40 },
    experience: { minYears: 2, required: true, freshGraduateAllowed: false, keywords: ['store manager', 'manager store', 'supervisor retail', 'kepala toko', 'retail'] },
    criteria: [
      crit('ms_exp', 'Pengalaman Store Manager / Supervisor Retail minimal 2 tahun', 'mandatory', 22, ['store manager', 'manager store', 'supervisor retail', 'kepala toko', 'area coordinator']),
      crit('ms_lead', 'Memimpin, mengelola operasional toko, jadwal kerja & evaluasi kinerja', 'skill', 18, ['memimpin', 'leadership', 'operasional toko', 'jadwal kerja', 'pembagian tugas', 'evaluasi kinerja']),
      crit('ms_inv', 'Memahami pengelolaan stok barang, inventaris & administrasi penjualan', 'skill', 14, ['stok barang', 'inventaris', 'inventory', 'administrasi penjualan', 'stock opname']),
      crit('ms_kpi', 'Monitoring target penjualan, analisis & problem solving', 'skill', 14, ['target penjualan', 'monitoring', 'omzet', 'sales target', 'analisis', 'problem solving']),
      crit('ms_attitude', 'Berorientasi target, disiplin, tegas & komunikatif', 'soft_skill', 8, [...KW_DISCIPLINE, ...KW_COMM, 'orientasi target'])
    ],
    rawRequirements: [
      'Laki-laki atau perempuan.',
      'Pendidikan minimal D3/S1 semua jurusan.',
      'Usia maksimal 40 tahun.',
      'Memiliki pengalaman sebagai Store Manager atau Supervisor Retail minimal 2 tahun.',
      'Memiliki kemampuan memimpin, mengelola, dan mengawasi seluruh aktivitas operasional toko.',
      'Mampu mengatur jadwal kerja, pembagian tugas, dan evaluasi kinerja karyawan.',
      'Memahami pengelolaan stok barang, inventaris, dan administrasi penjualan.',
      'Mampu melakukan monitoring target penjualan dan pencapaian operasional toko.',
      'Memiliki kemampuan komunikasi, analisis, dan problem solving yang baik.',
      'Berorientasi pada target, disiplin, tegas, dan bertanggung jawab.'
    ]
  },
  {
    position: 'Kurir',
    aliases: ['kurir', 'courier', 'delivery rider', 'messenger'],
    education: { minLevel: 'SMP', minRank: EDUCATION_RANKS.SMP, label: 'Minimal SMP/sederajat', preferredMajors: [] },
    gender: 'any',
    age: { min: null, max: 40 },
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['kurir', 'courier', 'pengiriman', 'delivery'] },
    criteria: [
      crit('kr_simc', 'Diutamakan memiliki SIM C yang masih aktif', 'preferred', 16, [/\bsim\s*c\b/i, 'motor']),
      crit('kr_route', 'Memahami rute jalan dan area pengiriman', 'skill', 20, ['rute', 'area pengiriman', 'pengiriman', 'antar paket', 'maps', 'kurir', 'courier', 'delivery']),
      crit('kr_health', 'Sehat jasmani dan rohani', 'mandatory', 10, KW_SEHAT),
      crit('kr_target', 'Bersedia bekerja dengan target & mengikuti jadwal pengiriman', 'availability', 12, ['target', 'jadwal pengiriman']),
      crit('kr_attitude', 'Jujur, disiplin, bertanggung jawab & komunikasi baik', 'soft_skill', 12, [...KW_DISCIPLINE, ...KW_COMM])
    ],
    rawRequirements: [
      'Pendidikan minimal SMP/sederajat.',
      'Diutamakan memiliki SIM C yang masih aktif.',
      'Laki-laki atau perempuan.',
      'Usia maksimal 40 tahun.',
      'Memahami rute jalan dan area pengiriman.',
      'Sehat jasmani dan rohani.',
      'Jujur, disiplin, bertanggung jawab, dan memiliki komunikasi yang baik.',
      'Bersedia bekerja dengan target dan mengikuti jadwal pengiriman.'
    ]
  },
  {
    position: 'DSO',
    aliases: ['dso', 'distribution sales officer', 'sales canvas', 'direct sales', 'sales fmcg'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'any',
    age: { min: null, max: 35 },
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['direct sales', 'fmcg', 'sales', 'canvassing', 'outlet'] },
    criteria: [
      crit('dso_vehicle', 'Memiliki kendaraan pribadi & SIM C aktif', 'mandatory', 18, ['kendaraan pribadi', 'motor pribadi', /\bsim\s*c\b/i]),
      crit('dso_visit', 'Kunjungan langsung ke outlet/toko, akuisisi pelanggan & jaga relasi', 'skill', 18, ['outlet', 'toko', 'kunjungan', 'canvassing', 'pelanggan baru', 'noo', 'akuisisi']),
      crit('dso_dist', 'Memahami pemesanan, penjualan, distribusi, laporan & target penjualan', 'skill', 16, ['pemesanan', 'penjualan', 'distribusi', 'target penjualan', 'laporan kunjungan', 'taking order']),
      crit('dso_comm', 'Kemampuan komunikasi, negosiasi & interpersonal baik', 'skill', 10, [...KW_COMM, 'negosiasi']),
      crit('dso_exp', 'Pengalaman Sales khususnya Direct Sales / FMCG (nilai tambah)', 'preferred', 10, ['direct sales', 'fmcg', 'sales', 'canvassing']),
      crit('dso_attitude', 'Aktif, disiplin, jujur, orientasi target & bertanggung jawab', 'soft_skill', 6, [...KW_DISCIPLINE, 'aktif', 'target'])
    ],
    rawRequirements: [
      'Laki-laki atau perempuan.',
      'Usia maksimal 35 tahun.',
      'Pendidikan minimal SMA/SMK sederajat.',
      'Memiliki pengalaman di bidang Sales, khususnya Direct Sales atau penjualan FMCG, menjadi nilai tambah.',
      'Memiliki kemampuan komunikasi, negosiasi, dan interpersonal yang baik.',
      'Mampu melakukan kunjungan langsung ke outlet atau toko untuk menawarkan dan memasarkan produk.',
      'Mampu mencari pelanggan baru serta membangun dan menjaga hubungan baik dengan pemilik outlet.',
      'Memahami proses pemesanan, penjualan, dan distribusi produk.',
      'Mampu mencapai target penjualan serta membuat laporan hasil kunjungan dan aktivitas penjualan.',
      'Memiliki kendaraan pribadi dan SIM C aktif.',
      'Aktif, disiplin, jujur, berorientasi pada target, dan bertanggung jawab.'
    ]
  },
  {
    position: 'Baking',
    aliases: ['baking', 'baker', 'pastry', 'bakery'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat (diutamakan Tata Boga)', preferredMajors: ['tata boga', 'kuliner', 'pastry', 'bakery'] },
    gender: 'any',
    age: null,
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['bakery', 'pastry', 'baking', 'roti', 'kue'] },
    criteria: [
      crit('bk_skill', 'Memahami dasar pembuatan roti/kue, bahan baku & peralatan baking', 'skill', 22, ['roti', 'kue', 'bakery', 'pastry', 'baking', 'oven', 'mixer', 'adonan', 'bahan baku', 'resep']),
      crit('bk_safety', 'Memahami standar kebersihan, keamanan pangan (food safety) & SOP', 'skill', 16, ['food safety', 'keamanan pangan', 'higiene', 'kebersihan', 'standar produksi', ...KW_SOP]),
      crit('bk_shift', 'Bersedia kerja sistem shift & akhir pekan (weekend)', 'availability', 10, [...KW_SHIFT, ...KW_WEEKEND]),
      crit('bk_attitude', 'Teliti, cekatan, disiplin, bertanggung jawab, individu/tim', 'soft_skill', 8, [...KW_DISCIPLINE, ...KW_TEAM]),
      crit('bk_exp', 'Diutamakan jurusan Tata Boga / pengalaman Bakery atau Pastry', 'preferred', 14, ['tata boga', 'bakery', 'pastry', 'baker'])
    ],
    rawRequirements: [
      'Laki-laki atau perempuan.',
      'Pendidikan minimal SMA/SMK sederajat, diutamakan jurusan Tata Boga.',
      'Diutamakan memiliki pengalaman di bidang Bakery atau Pastry.',
      'Memahami dasar-dasar pembuatan roti, kue, dan produk bakery.',
      'Mampu menyiapkan bahan baku serta mengoperasikan peralatan baking.',
      'Memahami standar kebersihan dan keamanan pangan (food safety).',
      'Mampu mengikuti resep, standar produksi, dan instruksi kerja.',
      'Teliti, cekatan, disiplin, dan bertanggung jawab.',
      'Bersedia bekerja dengan sistem shift dan pada akhir pekan (weekend).',
      'Mampu bekerja secara individu maupun dalam tim.'
    ]
  },
  {
    position: 'Warehouse Helper',
    aliases: ['warehouse helper', 'helper gudang', 'helper warehouse'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'P',
    age: null,
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['warehouse helper', 'warehouse', 'gudang', 'helper'] },
    criteria: [
      crit('wh_health', 'Sehat jasmani dan rohani', 'mandatory', 10, KW_SEHAT),
      crit('wh_shift', 'Bersedia bekerja dengan sistem shift', 'availability', 12, KW_SHIFT),
      crit('wh_skill', 'Cekatan, teliti, disiplin, komunikatif & ikuti instruksi kerja', 'skill', 16, ['cekatan', 'teliti', 'disiplin', 'komunikatif', 'instruksi kerja', 'gudang', 'packing', 'sortir']),
      crit('wh_team', 'Bertanggung jawab & mampu bekerja individu maupun dalam tim', 'soft_skill', 10, [...KW_DISCIPLINE, ...KW_TEAM]),
      crit('wh_exp', 'Diutamakan memiliki pengalaman sebagai Warehouse Helper', 'preferred', 16, ['warehouse helper', 'helper', 'gudang', 'warehouse'])
    ],
    rawRequirements: [
      'Perempuan.',
      'Pendidikan minimal SMA/SMK sederajat.',
      'Diutamakan memiliki pengalaman sebagai Warehouse Helper.',
      'Sehat jasmani dan rohani.',
      'Bersedia bekerja dengan sistem shift.',
      'Cekatan, teliti, disiplin, dan komunikatif.',
      'Mampu bekerja secara individu maupun dalam tim.',
      'Bertanggung jawab dan mampu mengikuti instruksi kerja.'
    ]
  },
  {
    position: 'Sanitasi',
    aliases: ['sanitasi', 'sanitation', 'higiene', 'kebersihan produksi'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'any',
    age: null,
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['sanitasi', 'sanitation', 'higiene', 'food safety', 'cleaning'] },
    criteria: [
      crit('sn_health', 'Sehat jasmani dan rohani', 'mandatory', 10, KW_SEHAT),
      crit('sn_skill', 'Memahami dasar kebersihan, sanitasi, higiene & bahan pembersih sesuai prosedur', 'skill', 24, ['sanitasi', 'sanitation', 'higiene', 'hygiene', 'kebersihan', 'bahan pembersih', 'chemical', 'disinfektan', 'area produksi']),
      crit('sn_food', 'Memahami prosedur kebersihan & keamanan pangan (nilai tambah)', 'preferred', 12, ['keamanan pangan', 'food safety', 'gmp', 'haccp', 'ssop']),
      crit('sn_shift', 'Bersedia bekerja dengan sistem shift', 'availability', 10, KW_SHIFT),
      crit('sn_attitude', 'Teliti, cekatan, disiplin & bertanggung jawab', 'soft_skill', 10, KW_DISCIPLINE)
    ],
    rawRequirements: [
      'Laki-laki atau perempuan.',
      'Pendidikan minimal SMA/SMK sederajat.',
      'Sehat jasmani dan rohani.',
      'Memahami dasar-dasar kebersihan, sanitasi, dan higiene lingkungan kerja.',
      'Memahami penggunaan peralatan serta bahan pembersih sesuai prosedur.',
      'Mampu melakukan pembersihan dan sanitasi area produksi maupun fasilitas kerja.',
      'Memahami prosedur kebersihan dan keamanan pangan menjadi nilai tambah.',
      'Mampu menjaga kebersihan peralatan, lingkungan, dan area kerja sesuai standar perusahaan.',
      'Teliti, cekatan, disiplin, dan bertanggung jawab.',
      'Bersedia bekerja dengan sistem shift.'
    ]
  },
  {
    position: 'Operator Produksi',
    aliases: ['operator produksi', 'op produksi', 'produksi'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'any',
    age: { min: null, max: 35 },
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['operator produksi', 'produksi', 'manufaktur', 'pabrik'] },
    criteria: [
      crit('op_health', 'Sehat jasmani dan rohani', 'mandatory', 10, KW_SEHAT),
      crit('op_shift', 'Bersedia sistem shift, masuk akhir pekan & bergabung secepatnya', 'availability', 18, [...KW_SHIFT, ...KW_WEEKEND, ...KW_JOIN_SOON]),
      crit('op_prod', 'Memahami lingkungan kerja produksi / mesin / perakitan', 'skill', 14, ['produksi', 'operator', 'mesin', 'assembling', 'packing', 'manufaktur', 'pabrik']),
      crit('op_attitude', 'Teliti, disiplin, cekatan, bertanggung jawab & kerja tim', 'soft_skill', 12, [...KW_DISCIPLINE, ...KW_TEAM]),
      crit('op_exp', 'Diutamakan memiliki pengalaman sebagai Operator Produksi', 'preferred', 14, ['operator produksi', 'produksi', 'pabrik', 'manufaktur'])
    ],
    rawRequirements: [
      'Laki-laki atau perempuan.',
      'Pendidikan minimal SMA/SMK sederajat.',
      'Usia maksimal 35 tahun.',
      'Diutamakan memiliki pengalaman sebagai Operator Produksi.',
      'Sehat jasmani dan rohani.',
      'Bersedia bekerja dengan sistem shift dan masuk pada akhir pekan (weekend).',
      'Bersedia bergabung secepatnya.',
      'Teliti, disiplin, cekatan, dan bertanggung jawab.',
      'Mampu bekerja secara individu maupun dalam tim.'
    ]
  },
  {
    position: 'Gardener',
    aliases: ['gardener', 'petugas taman', 'tukang taman', 'landscaping'],
    education: { minLevel: 'SMP', minRank: EDUCATION_RANKS.SMP, label: 'Minimal SMP/SMA sederajat', preferredMajors: [] },
    gender: 'L',
    age: null,
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['gardener', 'petugas taman', 'tukang taman', 'tanaman', 'pertamanan'] },
    criteria: [
      crit('gd_health', 'Sehat jasmani dan rohani', 'mandatory', 10, KW_SEHAT),
      crit('gd_skill', 'Perawatan tanaman: penyiraman, pemangkasan, pemupukan, penyiangan & alat taman', 'skill', 26, ['tanaman', 'taman', 'penyiraman', 'pemangkasan', 'pemupukan', 'penyiangan', 'rumput', 'mesin potong rumput', 'gardener', 'landscaping']),
      crit('gd_attitude', 'Rajin, cekatan, disiplin, bertanggung jawab & kerja individu/tim', 'soft_skill', 10, ['rajin', ...KW_DISCIPLINE, ...KW_TEAM]),
      crit('gd_exp', 'Diutamakan pengalaman sebagai Gardener atau petugas taman', 'preferred', 14, ['gardener', 'petugas taman', 'tukang taman', 'landscape'])
    ],
    rawRequirements: [
      'Laki-laki.',
      'Pendidikan minimal SMP/SMA sederajat.',
      'Sehat jasmani dan rohani.',
      'Diutamakan memiliki pengalaman sebagai Gardener atau petugas taman.',
      'Memahami dasar-dasar perawatan tanaman dan pemeliharaan taman.',
      'Mampu melakukan penyiraman, pemangkasan, pemupukan, serta penyiangan tanaman.',
      'Mampu mengoperasikan peralatan perawatan taman.',
      'Mampu menjaga kebersihan dan kerapian area taman serta lingkungan kerja.',
      'Rajin, cekatan, disiplin, dan bertanggung jawab.',
      'Mampu bekerja secara individu maupun dalam tim.'
    ]
  },
  {
    position: 'Hathery',
    aliases: ['hathery', 'hatchery', 'penetasan telur', 'operator hatchery'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat (diutamakan Peternakan/Perikanan)', preferredMajors: ['peternakan', 'perikanan', 'agribisnis', 'biologi'] },
    gender: 'any',
    age: null,
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['hatchery', 'hathery', 'penetasan', 'peternakan', 'perikanan', 'unggas'] },
    criteria: [
      crit('ht_health', 'Sehat jasmani dan rohani', 'mandatory', 8, KW_SEHAT),
      crit('ht_skill', 'Proses penetasan, pemeliharaan telur/bibit, pantau suhu/kelembapan mesin penetas', 'skill', 22, ['hatchery', 'hathery', 'penetasan', 'telur', 'bibit', 'doc', 'inkubator', 'mesin penetas', 'suhu', 'kelembapan', 'peternakan', 'perikanan']),
      crit('ht_report', 'Pencatatan & pelaporan operasional', 'skill', 10, ['pencatatan', 'pelaporan', 'monitoring', 'laporan operasional']),
      crit('ht_bio', 'Memahami standar kebersihan & biosecurity (nilai tambah)', 'preferred', 10, ['biosecurity', 'sanitasi', 'sterilisasi', 'kebersihan']),
      crit('ht_shift', 'Bersedia bekerja dengan sistem shift', 'availability', 8, KW_SHIFT),
      crit('ht_exp', 'Diutamakan jurusan Peternakan/Perikanan atau pengalaman Hatchery', 'preferred', 14, ['peternakan', 'perikanan', 'hatchery', 'penetasan'])
    ],
    rawRequirements: [
      'Laki-laki atau perempuan.',
      'Pendidikan minimal SMA/SMK sederajat, diutamakan jurusan Peternakan, Perikanan, atau bidang terkait.',
      'Sehat jasmani dan rohani.',
      'Diutamakan memiliki pengalaman di bidang Hatchery atau penetasan telur.',
      'Memahami dasar-dasar proses penetasan, pemeliharaan, dan penanganan telur atau bibit.',
      'Mampu melakukan pemantauan suhu, kelembapan, serta kondisi mesin penetas.',
      'Mampu melakukan pencatatan dan pelaporan hasil kegiatan operasional.',
      'Memahami standar kebersihan dan biosecurity area kerja menjadi nilai tambah.',
      'Teliti, cekatan, disiplin, dan bertanggung jawab.',
      'Bersedia bekerja dengan sistem shift.'
    ]
  },
  {
    position: 'Business Development',
    aliases: ['business development', 'bd', 'bisnis development', 'b2b sales'],
    education: { minLevel: 'S1', minRank: EDUCATION_RANKS.S1, label: 'Minimal S1 semua jurusan', preferredMajors: [] },
    gender: 'any',
    age: { min: null, max: 40 },
    experience: { minYears: 1, required: true, freshGraduateAllowed: false, keywords: ['business development', 'marketing', 'b2b', 'partnership', 'sales'] },
    criteria: [
      crit('bd_exp', 'Pengalaman minimal 1 tahun di bidang Marketing / Business Development', 'mandatory', 20, ['business development', 'marketing', 'b2b', 'partnership', 'sales executive', 'account executive']),
      crit('bd_comm', 'Komunikasi, presentasi & negosiasi yang baik', 'skill', 14, [...KW_COMM, 'presentasi', 'negosiasi', 'pitching']),
      crit('bd_prospect', 'Prospecting, identifikasi klien potensial & jaga relasi klien', 'skill', 16, ['prospecting', 'prospek', 'klien', 'client', 'b2b', 'akuisisi', 'partnership', 'kerja sama', 'lead']),
      crit('bd_report', 'Orientasi target, problem solving & laporan perkembangan prospek', 'skill', 12, ['target', 'problem solving', 'laporan', 'pipeline', 'crm', ...KW_TEAM])
    ],
    rawRequirements: [
      'Pendidikan minimal S1 semua jurusan.',
      'Usia maksimal 40 tahun.',
      'Memiliki pengalaman minimal 1 tahun di bidang marketing atau business development.',
      'Memiliki kemampuan komunikasi, presentasi, dan negosiasi yang baik.',
      'Mampu melakukan prospecting dan mengidentifikasi calon klien potensial.',
      'Mampu membangun serta menjaga hubungan baik dengan klien.',
      'Berorientasi pada target dan memiliki kemampuan problem solving.',
      'Mampu membuat laporan perkembangan prospek dan kerja sama bisnis.',
      'Memiliki kemampuan bekerja secara mandiri maupun dalam tim.'
    ]
  },
  {
    position: 'Sales',
    aliases: ['sales', 'sales executive', 'sales representative', 'marketing sales'],
    education: { minLevel: 'D3', minRank: EDUCATION_RANKS.D3, label: 'Minimal D3 semua jurusan', preferredMajors: [] },
    gender: 'any',
    age: { min: null, max: 30 },
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['sales', 'pemasaran', 'marketing', 'penjualan'] },
    criteria: [
      crit('sl2_comm', 'Kemampuan komunikasi dan negosiasi yang baik', 'skill', 16, [...KW_COMM, 'negosiasi']),
      crit('sl2_target', 'Berorientasi pada target dan pencapaian penjualan', 'skill', 18, ['target penjualan', 'pencapaian', 'penjualan', 'sales', 'closing', 'omzet']),
      crit('sl2_rel', 'Mampu membangun & menjaga hubungan baik dengan pelanggan', 'skill', 14, ['pelanggan', 'klien', 'customer', 'relationship', 'follow up']),
      crit('sl2_attitude', 'Disiplin, percaya diri & bertanggung jawab', 'soft_skill', 10, ['disiplin', 'percaya diri', 'bertanggung jawab']),
      crit('sl2_exp', 'Diutamakan memiliki pengalaman di bidang sales atau pemasaran', 'preferred', 14, ['sales', 'pemasaran', 'marketing', 'account executive'])
    ],
    rawRequirements: [
      'Laki-laki atau perempuan.',
      'Usia maksimal 30 tahun.',
      'Pendidikan minimal D3 semua jurusan.',
      'Memiliki kemampuan komunikasi dan negosiasi yang baik.',
      'Berorientasi pada target dan pencapaian penjualan.',
      'Memiliki kemampuan membangun dan menjaga hubungan baik dengan pelanggan.',
      'Disiplin, percaya diri, dan bertanggung jawab.',
      'Diutamakan memiliki pengalaman di bidang sales atau pemasaran.'
    ]
  },
  {
    position: 'HRD',
    aliases: ['hrd', 'human resource', 'human resources', 'hr staff', 'staff hr'],
    education: { minLevel: 'D3', minRank: EDUCATION_RANKS.D3, label: 'Minimal D3 semua jurusan', preferredMajors: ['psikologi', 'manajemen sdm', 'sdm', 'hukum'] },
    gender: 'any',
    age: { min: null, max: 30 },
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['hr', 'hrd', 'human resource', 'rekrutmen', 'payroll', 'personalia'] },
    criteria: [
      crit('hrd_admin', 'Memahami administrasi & pengelolaan data karyawan', 'skill', 20, ['administrasi', 'data karyawan', 'absensi', 'payroll', 'rekrutmen', 'recruitment', 'bpjs', 'kontrak', 'personalia', 'hris']),
      crit('hrd_office', 'Mengoperasikan Microsoft Office (terutama Excel & Word)', 'mandatory', 16, KW_EXCEL_WORD),
      crit('hrd_comm', 'Kemampuan komunikasi & interpersonal yang baik', 'skill', 12, [...KW_COMM, ...KW_TEAM]),
      crit('hrd_attitude', 'Teliti, disiplin, terorganisir & bertanggung jawab', 'soft_skill', 10, [...KW_DISCIPLINE, 'terorganisir']),
      crit('hrd_exp', 'Diutamakan memiliki pengalaman di bidang HR / Human Resources', 'preferred', 14, ['human resource', /\bhrd?\b/i, 'personalia', 'talent acquisition'])
    ],
    rawRequirements: [
      'Laki-laki atau perempuan.',
      'Usia maksimal 30 tahun.',
      'Pendidikan minimal D3 semua jurusan.',
      'Memiliki kemampuan komunikasi dan interpersonal yang baik.',
      'Memahami administrasi dan pengelolaan data karyawan.',
      'Mampu mengoperasikan Microsoft Office, terutama Excel dan Word.',
      'Teliti, disiplin, terorganisir, dan bertanggung jawab.',
      'Mampu bekerja secara individu maupun dalam tim.',
      'Diutamakan memiliki pengalaman di bidang HR atau Human Resources.'
    ]
  },
  {
    position: 'HRGA',
    aliases: ['hrga', 'hr & ga', 'hr ga', 'human resources & general affairs'],
    education: { minLevel: 'D3', minRank: EDUCATION_RANKS.D3, label: 'Minimal D3/S1 Psikologi, Manajemen SDM, Hukum, atau terkait', preferredMajors: ['psikologi', 'manajemen sdm', 'sdm', 'hukum', 'manajemen'] },
    gender: 'any',
    age: { min: null, max: 35 },
    experience: { minYears: 1, required: true, freshGraduateAllowed: false, keywords: ['hrga', 'hr & ga', 'hr ga', 'hrd', 'general affairs'] },
    criteria: [
      crit('hg_exp', 'Pengalaman di bidang HRGA minimal 1 tahun', 'mandatory', 18, ['hrga', 'hr & ga', 'hr ga', 'hrd', 'general affairs', 'personalia']),
      crit('hg_hr', 'Administrasi HR: data karyawan, absensi, kontrak kerja & pengarsipan', 'skill', 16, ['data karyawan', 'absensi', 'kontrak kerja', 'pkwt', 'pengarsipan', 'bpjs', 'payroll', 'uu ketenagakerjaan']),
      crit('hg_ga', 'Proses General Affairs: pengelolaan aset, fasilitas & operasional', 'skill', 16, ['general affairs', 'aset', 'fasilitas', 'inventaris', 'operasional', 'vendor', 'pengadaan']),
      crit('hg_office', 'Mengoperasikan Microsoft Office (terutama Excel & Word)', 'mandatory', 12, KW_EXCEL_WORD),
      crit('hg_comm', 'Komunikasi, koordinasi, problem solving, terorganisir & kerja tim', 'soft_skill', 10, [...KW_COMM, 'koordinasi', 'problem solving', 'terorganisir', ...KW_TEAM])
    ],
    rawRequirements: [
      'Laki-laki atau perempuan.',
      'Usia maksimal 35 tahun.',
      'Pendidikan minimal D3/S1 Psikologi, Manajemen SDM, Hukum, atau bidang terkait.',
      'Memiliki pengalaman di bidang HRGA minimal 1 tahun.',
      'Memahami proses administrasi HR, termasuk data karyawan, absensi, kontrak kerja, dan pengarsipan dokumen.',
      'Memahami proses General Affairs, termasuk pengelolaan aset, fasilitas, dan kebutuhan operasional perusahaan.',
      'Mampu mengoperasikan Microsoft Office, terutama Excel dan Word.',
      'Memiliki kemampuan komunikasi, koordinasi, dan problem solving yang baik.',
      'Teliti, disiplin, terorganisir, dan bertanggung jawab.',
      'Mampu bekerja secara individu maupun dalam tim.'
    ]
  },
  {
    position: 'General Affairs',
    aliases: ['general affairs', 'general affair', 'ga', 'staff ga'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat (diutamakan D3 semua jurusan)', preferredMajors: [] },
    gender: 'any',
    age: null,
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['general affairs', 'general affair', /\bga\b/i, 'aset', 'inventaris', 'fasilitas'] },
    criteria: [
      crit('ga_asset', 'Pengelolaan fasilitas, inventaris & aset perusahaan', 'skill', 18, ['fasilitas', 'inventaris', 'aset', 'asset management', 'perlengkapan kantor']),
      crit('ga_proc', 'Pengecekan, pemeliharaan fasilitas, pengadaan & pendataan operasional', 'skill', 16, ['pemeliharaan', 'maintenance', 'pengadaan', 'purchasing', 'pendataan', 'atk', 'operasional']),
      crit('ga_office', 'Mengoperasikan Microsoft Office (terutama Excel & Word)', 'mandatory', 14, KW_EXCEL_WORD),
      crit('ga_vendor', 'Komunikasi & koordinasi dengan vendor maupun pihak internal', 'skill', 12, ['vendor', 'supplier', 'koordinasi', ...KW_COMM, ...KW_TEAM]),
      crit('ga_exp', 'Diutamakan pengalaman General Affairs minimal 1 tahun', 'preferred', 14, ['general affairs', 'general affair', /\bga\b/i]),
      crit('ga_attitude', 'Teliti, cekatan, disiplin & bertanggung jawab', 'soft_skill', 8, KW_DISCIPLINE)
    ],
    rawRequirements: [
      'Laki-laki atau perempuan.',
      'Pendidikan minimal SMA/SMK sederajat, diutamakan D3 semua jurusan.',
      'Diutamakan memiliki pengalaman di bidang General Affairs minimal 1 tahun.',
      'Memahami pengelolaan fasilitas, inventaris, dan aset perusahaan.',
      'Mampu melakukan pengecekan serta pemeliharaan fasilitas dan perlengkapan kantor.',
      'Mampu melakukan pengadaan dan pendataan kebutuhan operasional perusahaan.',
      'Mampu mengoperasikan Microsoft Office, terutama Excel dan Word.',
      'Memiliki kemampuan komunikasi dan koordinasi dengan vendor maupun pihak internal.',
      'Teliti, cekatan, disiplin, dan bertanggung jawab.',
      'Mampu bekerja secara individu maupun dalam tim.'
    ]
  },
  {
    position: 'Check Gudang',
    aliases: ['check gudang', 'cek gudang', 'checker gudang', 'checker'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'any',
    age: null,
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['checker', 'check gudang', 'pergudangan', 'pemeriksaan barang'] },
    criteria: [
      crit('cg_flow', 'Memahami pengecekan barang masuk & keluar (jumlah, jenis, kondisi, kualitas)', 'skill', 20, ['barang masuk', 'barang keluar', 'inbound', 'outbound', 'pengecekan', 'checker', 'jumlah', 'kualitas barang']),
      crit('cg_doc', 'Mencocokkan barang dengan Surat Jalan, Delivery Order (DO) & Pick List', 'skill', 18, ['surat jalan', 'delivery order', /\bdo\b/i, 'pick list', 'picking', 'packing list', 'sj']),
      crit('cg_report', 'Pencatatan & pelaporan hasil pengecekan barang', 'skill', 12, ['pencatatan', 'pelaporan', 'stock opname', 'selisih']),
      crit('cg_shift', 'Kerja target, ikuti SOP & bersedia sistem shift', 'availability', 12, [...KW_SHIFT, ...KW_SOP, 'target']),
      crit('cg_exp', 'Diutamakan pengalaman pergudangan / pemeriksaan barang', 'preferred', 12, ['checker', 'gudang', 'pergudangan', 'warehouse']),
      crit('cg_attitude', 'Teliti, cekatan, jujur, disiplin & bertanggung jawab', 'soft_skill', 8, KW_DISCIPLINE)
    ],
    rawRequirements: [
      'Laki-laki atau perempuan.',
      'Pendidikan minimal SMA/SMK sederajat.',
      'Diutamakan memiliki pengalaman di bidang pergudangan atau pemeriksaan barang.',
      'Memahami proses pengecekan barang masuk dan barang keluar.',
      'Mampu melakukan pemeriksaan kesesuaian jumlah, jenis, kondisi, dan kualitas barang.',
      'Mampu mencocokkan barang dengan dokumen seperti Surat Jalan, Delivery Order (DO), dan Pick List.',
      'Mampu melakukan pencatatan serta pelaporan hasil pengecekan barang.',
      'Teliti, cekatan, jujur, disiplin, dan bertanggung jawab.',
      'Mampu bekerja dengan target dan mengikuti prosedur operasional perusahaan.',
      'Bersedia bekerja dengan sistem shift.'
    ]
  },
  {
    position: 'Admin Return',
    aliases: ['admin return', 'admin retur', 'retur barang', 'return gudang'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'any',
    age: null,
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['admin return', 'retur', 'return', 'administrasi gudang'] },
    criteria: [
      crit('ar_return', 'Memahami administrasi pengembalian barang (return), pendataan & cocokkan fisik', 'skill', 22, ['retur', 'return', 'pengembalian barang', 'barang fisik', 'dokumen retur', 'nota retur', 'rma']),
      crit('ar_office', 'Mengoperasikan Microsoft Office (terutama Excel & Word)', 'mandatory', 16, KW_EXCEL_WORD),
      crit('ar_admin', 'Administrasi, pengarsipan & pengelolaan data baik', 'skill', 14, ['administrasi', 'pengarsipan', 'arsip', 'pengelolaan data', 'rekap']),
      crit('ar_exp', 'Diutamakan pengalaman administrasi gudang / administrasi retur', 'preferred', 14, ['admin gudang', 'administrasi gudang', 'admin return', 'retur']),
      crit('ar_attitude', 'Teliti, jujur, disiplin, bertanggung jawab & kerja individu/tim', 'soft_skill', 10, [...KW_DISCIPLINE, ...KW_TEAM])
    ],
    rawRequirements: [
      'Laki-laki atau perempuan.',
      'Pendidikan minimal SMA/SMK sederajat.',
      'Diutamakan memiliki pengalaman di bidang administrasi gudang atau administrasi retur barang.',
      'Memahami proses administrasi pengembalian barang (return).',
      'Mampu melakukan pencatatan dan pendataan barang retur berdasarkan jenis, jumlah, dan kondisi barang.',
      'Mampu melakukan pengecekan dokumen retur serta mencocokkan data dengan barang fisik.',
      'Mampu mengoperasikan Microsoft Office, terutama Excel dan Word.',
      'Memiliki kemampuan administrasi, pengarsipan, dan pengelolaan data yang baik.',
      'Teliti, jujur, disiplin, dan bertanggung jawab.',
      'Mampu bekerja secara individu maupun dalam tim.'
    ]
  },
  {
    position: 'Operator Laundry',
    aliases: ['operator laundry', 'laundry', 'staff laundry', 'petugas laundry'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'any',
    age: null,
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['laundry', 'linen', 'setrika', 'cuci'] },
    criteria: [
      crit('ol_health', 'Sehat jasmani dan rohani', 'mandatory', 8, KW_SEHAT),
      crit('ol_skill', 'Proses cuci, pengeringan, setrika, lipat, mesin laundry, deterjen & sortir linen', 'skill', 26, ['laundry', 'pencucian', 'pengeringan', 'penyetrikaan', 'setrika', 'pelipatan', 'linen', 'mesin cuci', 'deterjen', 'sortir']),
      crit('ol_shift', 'Bersedia bekerja dengan sistem shift', 'availability', 10, KW_SHIFT),
      crit('ol_attitude', 'Teliti, cekatan, disiplin & bertanggung jawab', 'soft_skill', 10, KW_DISCIPLINE),
      crit('ol_exp', 'Diutamakan pengalaman sebagai Operator Laundry', 'preferred', 14, ['operator laundry', 'laundry', 'linen'])
    ],
    rawRequirements: [
      'Laki-laki atau perempuan.',
      'Pendidikan minimal SMA/SMK sederajat.',
      'Sehat jasmani dan rohani.',
      'Diutamakan memiliki pengalaman sebagai Operator Laundry.',
      'Memahami proses pencucian, pengeringan, penyetrikaan, dan pelipatan pakaian atau linen.',
      'Mampu mengoperasikan mesin cuci, mesin pengering, dan peralatan laundry lainnya.',
      'Memahami penggunaan deterjen dan bahan pembersih sesuai prosedur.',
      'Mampu melakukan pemisahan serta penanganan pakaian atau linen berdasarkan jenis dan warna.',
      'Teliti, cekatan, disiplin, dan bertanggung jawab.',
      'Bersedia bekerja dengan sistem shift.'
    ]
  },
  {
    position: 'Operator Reach Truck',
    aliases: ['operator reach truck', 'reach truck', 'operator forklift', 'forklift'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'L',
    age: null,
    experience: { minYears: 1, required: true, freshGraduateAllowed: false, keywords: ['reach truck', 'forklift', 'material handling', 'warehouse'] },
    criteria: [
      crit('rt_sio', 'Memiliki SIO (Surat Izin Operator) masih berlaku sesuai jenis alat', 'mandatory', 22, [/\bsio\b/i, 'surat izin operator', 'lisensi operator']),
      crit('rt_exp', 'Pengalaman sebagai Operator Reach Truck minimal 1 tahun', 'mandatory', 18, ['reach truck', 'reachtruck', 'forklift']),
      crit('rt_op', 'Mengoperasikan Reach Truck, pemeriksaan alat & tata letak gudang', 'skill', 16, ['reach truck', 'pemindahan', 'pengangkatan', 'racking', 'pallet', 'tata letak gudang', 'material handling']),
      crit('rt_k3', 'Memahami prosedur K3 pengoperasian alat berat/material handling', 'skill', 12, [/\bk3\b/i, 'safety', 'keselamatan kerja', 'alat berat', 'material handling']),
      crit('rt_shift', 'Bersedia bekerja dengan sistem shift', 'availability', 8, KW_SHIFT),
      crit('rt_attitude', 'Teliti, cekatan, disiplin & bertanggung jawab', 'soft_skill', 6, KW_DISCIPLINE)
    ],
    rawRequirements: [
      'Laki-laki.',
      'Pendidikan minimal SMA/SMK sederajat.',
      'Memiliki SIO (Surat Izin Operator) yang masih berlaku dan sesuai jenis alat yang dioperasikan.',
      'Memiliki pengalaman sebagai Operator Reach Truck minimal 1 tahun.',
      'Mampu mengoperasikan Reach Truck untuk kegiatan pemindahan, pengangkatan, dan penataan barang di gudang.',
      'Memahami prosedur keselamatan dan kesehatan kerja (K3) dalam pengoperasian alat berat/material handling.',
      'Mampu melakukan pemeriksaan kondisi alat sebelum dan sesudah digunakan.',
      'Memahami tata letak gudang serta prosedur penyimpanan barang.',
      'Teliti, cekatan, disiplin, dan bertanggung jawab.',
      'Bersedia bekerja dengan sistem shift.'
    ]
  },
  {
    position: 'DW Engineering',
    aliases: ['dw engineering', 'engineering', 'teknisi gedung', 'maintenance engineering'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMK/D3 jurusan Teknik atau bidang terkait', preferredMajors: ['teknik', 'elektro', 'listrik', 'mesin', 'pendingin', 'sipil', 'engineering'] },
    gender: 'any',
    age: null,
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['engineering', 'maintenance', 'teknisi', 'hvac', 'mep'] },
    criteria: [
      crit('dw_mep', 'Menguasai dasar kelistrikan, AC, plumbing & mesin', 'skill', 24, ['listrik', 'kelistrikan', 'ac', 'hvac', 'plumbing', 'pipa', 'mesin', 'genset', 'mep', 'panel']),
      crit('dw_maint', 'Maintenance fasilitas gedung/hotel, troubleshooting & perbaikan peralatan', 'skill', 18, ['maintenance', 'perawatan gedung', 'troubleshooting', 'perbaikan', 'instalasi', 'teknisi']),
      crit('dw_health', 'Sehat jasmani dan rohani', 'mandatory', 8, KW_SEHAT),
      crit('dw_exp', 'Diutamakan pengalaman di bidang engineering / maintenance', 'preferred', 14, ['engineering', 'maintenance', 'teknisi', 'hotel', 'building maintenance']),
      crit('dw_attitude', 'Teliti, cekatan, disiplin & bertanggung jawab', 'soft_skill', 8, KW_DISCIPLINE)
    ],
    rawRequirements: [
      'Pendidikan minimal SMK/D3 jurusan Teknik atau bidang terkait.',
      'Memahami dasar-dasar maintenance dan perawatan fasilitas gedung atau hotel.',
      'Menguasai dasar kelistrikan, AC, plumbing, dan mesin.',
      'Mampu melakukan troubleshooting serta perbaikan peralatan dan fasilitas.',
      'Memiliki kemampuan teknis dan pemahaman penggunaan peralatan kerja.',
      'Teliti, cekatan, disiplin, dan bertanggung jawab.',
      'Sehat jasmani dan rohani.',
      'Diutamakan memiliki pengalaman di bidang engineering atau maintenance.'
    ]
  },
  {
    position: 'Kitchen',
    aliases: ['kitchen', 'cook', 'cook helper', 'commis', 'dapur', 'chef'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat (diutamakan Tata Boga)', preferredMajors: ['tata boga', 'kuliner', 'perhotelan'] },
    gender: 'any',
    age: null,
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['kitchen', 'cook', 'food & beverage', 'f&b', 'dapur', 'chef'] },
    criteria: [
      crit('kt_prep', 'Food preparation, pengolahan & penyajian makanan serta alat dapur', 'skill', 20, ['food preparation', 'food prep', 'memasak', 'pengolahan makanan', 'penyajian', 'kitchen', 'dapur', 'cook', 'peralatan dapur']),
      crit('kt_safety', 'Memahami standar kebersihan dapur, higiene, keamanan pangan (food safety) & K3', 'skill', 16, ['food safety', 'keamanan pangan', 'higiene', 'hygiene', 'kebersihan dapur', 'sanitasi', /\bk3\b/i]),
      crit('kt_shift', 'Bersedia shift, akhir pekan & bekerja di bawah tekanan', 'availability', 12, [...KW_SHIFT, ...KW_WEEKEND, 'di bawah tekanan', 'under pressure']),
      crit('kt_exp', 'Diutamakan jurusan Tata Boga / pengalaman Kitchen atau F&B', 'preferred', 14, ['tata boga', 'kitchen', 'food & beverage', 'f&b', 'restoran', 'katering']),
      crit('kt_attitude', 'Cekatan, disiplin & teliti', 'soft_skill', 8, KW_DISCIPLINE)
    ],
    rawRequirements: [
      'Laki-laki atau perempuan.',
      'Pendidikan minimal SMA/SMK sederajat, diutamakan jurusan Tata Boga.',
      'Diutamakan memiliki pengalaman di bidang Kitchen atau Food & Beverage.',
      'Memahami dasar-dasar persiapan bahan makanan (food preparation).',
      'Mampu membantu proses pengolahan dan penyajian makanan sesuai standar perusahaan.',
      'Memahami penggunaan peralatan dapur dan prosedur keselamatan kerja.',
      'Memahami standar kebersihan dapur, higiene, dan keamanan pangan (food safety).',
      'Mampu menjaga kebersihan serta kerapian area dapur dan peralatan kerja.',
      'Cekatan, disiplin, teliti, dan mampu bekerja di bawah tekanan.',
      'Bersedia bekerja dengan sistem shift dan pada akhir pekan (weekend).'
    ]
  },
  {
    position: 'Sales Merchandiser',
    aliases: ['sales merchandiser', 'merchandiser', 'smd', 'md', 'spg'],
    education: { minLevel: 'SMA', minRank: EDUCATION_RANKS.SMA, label: 'Minimal SMA/SMK sederajat', preferredMajors: [] },
    gender: 'any',
    age: null,
    experience: { minYears: 0, required: false, freshGraduateAllowed: true, keywords: ['sales merchandiser', 'merchandiser', 'spg', 'spb', 'retail'] },
    criteria: [
      crit('sm_vehicle', 'Memiliki kendaraan pribadi & SIM C aktif', 'mandatory', 20, ['kendaraan pribadi', 'motor pribadi', /\bsim\s*c\b/i]),
      crit('sm_phone', 'Memiliki smartphone dengan RAM minimal 3 GB', 'mandatory', 12, ['smartphone', 'android', 'ram 3', 'ram 4', 'ram 6', 'ram 8', 'hp']),
      crit('sm_skill', 'Komunikasi, negosiasi, orientasi target & merchandising/display', 'skill', 18, [...KW_COMM, 'negosiasi', 'target', 'orientasi hasil', 'merchandiser', 'display', 'planogram', 'toko']),
      crit('sm_exp', 'Diutamakan pengalaman sebagai Sales Merchandiser atau SPG', 'preferred', 14, ['sales merchandiser', 'merchandiser', 'spg', 'spb', 'smd']),
      crit('sm_attitude', 'Berpenampilan rapi, disiplin & bertanggung jawab', 'soft_skill', 8, [...KW_GROOMING, ...KW_DISCIPLINE])
    ],
    rawRequirements: [
      'Pendidikan minimal SMA/SMK sederajat.',
      'Memiliki kendaraan pribadi.',
      'Memiliki SIM C aktif.',
      'Memiliki smartphone dengan RAM minimal 3 GB.',
      'Diutamakan memiliki pengalaman sebagai Sales Merchandiser atau SPG.',
      'Memiliki kemampuan komunikasi dan negosiasi yang baik.',
      'Berpenampilan rapi, disiplin, dan bertanggung jawab.',
      'Mampu bekerja dengan target dan memiliki orientasi pada hasil.'
    ]
  },
  {
    position: 'Security Wanita',
    aliases: ['security wanita', 'satpam wanita', 'secwan', 'lady security', 'security perempuan'],
    education: null,
    gender: 'P',
    age: { min: null, max: 35 },
    experience: { minYears: 1, required: true, freshGraduateAllowed: false, keywords: ['security', 'satpam', 'secwan', 'pengamanan'] },
    criteria: [
      crit('sw_exp', 'Pengalaman sebagai Security minimal 1 tahun', 'mandatory', 18, ['security', 'satpam', 'secwan', 'pengamanan']),
      crit('sw_gada', 'Memiliki sertifikat Gada Pratama', 'mandatory', 18, ['gada pratama', 'gadapratama']),
      crit('sw_kta', 'Memiliki KTA (Kartu Tanda Anggota Satpam)', 'mandatory', 16, [/\bkta\b/i, 'kartu tanda anggota']),
      crit('sw_docs', 'Memiliki KTP dan SIM C', 'mandatory', 10, [/\bktp\b/i, /\bsim\s*c\b/i]),
      crit('sw_tools', 'Menguasai alat komunikasi HT dan CCTV', 'skill', 14, [/\bht\b/i, 'handy talky', /\bcctv\b/i, 'komunikasi', 'pengamanan', 'prosedur']),
      crit('sw_attitude', 'Disiplin, tegas, teliti, jujur & bertanggung jawab', 'soft_skill', 8, KW_DISCIPLINE)
    ],
    rawRequirements: [
      'Perempuan, usia maksimal 35 tahun.',
      'Memiliki pengalaman sebagai Security minimal 1 tahun.',
      'Memiliki sertifikat Gada Pratama.',
      'Memiliki KTA (Kartu Tanda Anggota Satpam).',
      'Menguasai penggunaan alat komunikasi HT dan CCTV.',
      'Memiliki KTP dan SIM C.',
      'Disiplin, tegas, teliti, jujur, dan bertanggung jawab.',
      'Mampu menjalankan tugas pengamanan sesuai prosedur perusahaan.'
    ]
  }
];

const QUALIFICATION_MAP = new Map(
  HRD_QUALIFICATIONS.map(q => [q.position.toLowerCase(), q])
);

function getQualificationByPosition(positionName) {
  if (!positionName) return null;
  const key = String(positionName).trim().toLowerCase();
  if (QUALIFICATION_MAP.has(key)) return QUALIFICATION_MAP.get(key);
  return HRD_QUALIFICATIONS.find(q =>
    q.aliases.some(alias => alias.toLowerCase() === key)
  ) || null;
}

module.exports = {
  EDUCATION_RANKS,
  HRD_QUALIFICATIONS,
  getQualificationByPosition
};
