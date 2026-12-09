// State Management
let allApplicants = [];
let currentFilterStatus = 'all'; // 'all' | 'valid' | 'duplicate'
let currentSearchQuery = '';
let currentPositionFilter = 'all';
let currentStageFilter = 'all'; // 'all' | 'Baru' | 'Screening' | 'Interview' | 'Diterima' | 'Ditolak'
let applicantToDelete = null;
let pendingStageConfirm = null; // { applicantId, oldStage, newStage, type, rejectedAtStage, rejectionNote }
let pendingRejection = null; // { applicantId, oldStage }

const DEFAULT_POSITIONS = [
  'Admin Operasional',
  'Admin Return',
  'Baking',
  'Beauty Advisor',
  'Business Development',
  'Check Gudang',
  'Crew Store',
  'Customer service',
  'Cutting Packing',
  'Danru',
  'Driver Direksi',
  'Driver Expedisi',
  'Driver Logistik',
  'DSO',
  'DW Engineering',
  'Front Office',
  'Gardener',
  'General Affairs',
  'Hathery',
  'Helper',
  'HRD',
  'HRGA',
  'Kitchen',
  'Kurir',
  'Manager Store',
  'Office Boy / Cleaning Service',
  'Operator Laundry',
  'Operator Produksi',
  'Operator Reach Truck',
  'QC Incoming',
  'QC Line',
  'Resepsionis',
  'Sales',
  'Sales Merchandiser',
  'Sanitasi',
  'Security Guard',
  'Security Wanita',
  'Shift Leader',
  'Staff Admin',
  'TKBM',
  'Warehouse Helper',
  'Warehouse staff'
];
let availablePositions = [...DEFAULT_POSITIONS];

// On Page Load
document.addEventListener('DOMContentLoaded', () => {
  updatePositionDropdown(availablePositions);
  fetchApplicants();
  checkConfig();

  document.addEventListener('click', (e) => {
    const dropdown = document.getElementById('positionDropdown');
    if (dropdown && !dropdown.contains(e.target)) {
      closePositionDropdown();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closePositionDropdown();
    }
  });
});

// Toast notification helper
function showToast(message, isSuccess = true) {
  const toast = document.getElementById('toast');
  const toastMsg = document.getElementById('toastMsg');
  const toastIcon = document.getElementById('toastIcon');
  const toastBox = document.getElementById('toastBox');

  toastMsg.textContent = message;
  if (isSuccess) {
    toastIcon.className = 'fa-solid fa-circle-check text-sky-400 text-base';
    toastBox.className = 'bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 text-xs border border-sky-500/30';
  } else {
    toastIcon.className = 'fa-solid fa-circle-exclamation text-rose-400 text-base';
    toastBox.className = 'bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl flex items-center gap-3 text-xs border border-rose-500/30';
  }

  toast.classList.remove('translate-y-20', 'opacity-0');
  toast.classList.add('translate-y-0', 'opacity-100');

  setTimeout(() => {
    toast.classList.remove('translate-y-0', 'opacity-100');
    toast.classList.add('translate-y-20', 'opacity-0');
  }, 4000);
}

// Check backend configuration
async function checkConfig() {
  try {
    const res = await fetch('/api/config');
    const data = await res.json();
    if (data.targetEmail) {
      document.getElementById('integratedEmailText').textContent = data.targetEmail;
    }
  } catch (err) {
    console.error('Error fetching config:', err);
  }
}

// Fetch applicants from API
async function fetchApplicants() {
  try {
    const res = await fetch('/api/applicants');
    const result = await res.json();

    if (result.success) {
      allApplicants = result.data || [];
      availablePositions = Array.isArray(result.positions) && result.positions.length
        ? result.positions
        : [...DEFAULT_POSITIONS];
      updateStats(result.stats);
      updatePositionDropdown(availablePositions);
      renderTable();
    }
  } catch (err) {
    console.error('Failed to fetch applicants:', err);
    document.getElementById('applicantTableBody').innerHTML = `
      <tr>
        <td colspan="6" class="py-12 text-center text-rose-500">
          <i class="fa-solid fa-triangle-exclamation text-2xl mb-2"></i>
          <p class="font-medium">Gagal memuat data dari server.</p>
          <button onclick="fetchApplicants()" class="mt-2 text-xs text-slate-700 underline font-semibold">Coba lagi</button>
        </td>
      </tr>
    `;
  }
}

// Update Metric Cards
function updateStats(stats) {
  if (!stats) return;
  document.getElementById('statTotal').textContent = stats.total || 0;
  document.getElementById('statAccepted').textContent = stats.accepted || 0;
  document.getElementById('statDuplicate').textContent = stats.duplicateFiltered || 0;
  document.getElementById('statPositions').textContent = stats.positionsCount || 0;
}

// Helper terjemahan i18n
function tr(key, fallback) {
  return (window.HSI_I18N && window.HSI_I18N.t(key, fallback)) || fallback || key;
}

// Populate Position dropdown (custom scrollable listbox)
function updatePositionDropdown(positions = availablePositions) {
  const menu = document.getElementById('positionDropdownMenu');
  const label = document.getElementById('positionDropdownLabel');
  if (!menu || !label) return;

  const rawList = Array.isArray(positions) && positions.length ? positions : DEFAULT_POSITIONS;
  const list = [...rawList].sort((a, b) => a.localeCompare(b, 'id', { sensitivity: 'base' }));
  if (!list.includes(currentPositionFilter)) {
    currentPositionFilter = 'all';
  }

  const allLabel = tr('rec.allPositions', 'Semua Posisi');
  label.textContent = currentPositionFilter === 'all' ? allLabel : currentPositionFilter;

  const items = [{ value: 'all', text: allLabel }, ...list.map(pos => ({ value: pos, text: pos }))];
  menu.innerHTML = '';

  items.forEach(item => {
    const isActive = item.value === currentPositionFilter;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    btn.className = `pos-option w-full text-left px-3 py-2 text-xs flex items-center justify-between gap-2 transition-colors ${isActive ? 'pos-option-active' : ''}`;
    btn.innerHTML = `<span class="truncate">${escapeHtml(item.text)}</span>${isActive ? '<i class="fa-solid fa-check text-[10px] shrink-0"></i>' : ''}`;
    btn.addEventListener('click', () => selectPositionOption(item.value));
    menu.appendChild(btn);
  });
}

function togglePositionDropdown() {
  const menu = document.getElementById('positionDropdownMenu');
  if (!menu) return;
  if (menu.classList.contains('hidden')) {
    openPositionDropdown();
  } else {
    closePositionDropdown();
  }
}

function openPositionDropdown() {
  const menu = document.getElementById('positionDropdownMenu');
  const btn = document.getElementById('positionDropdownBtn');
  const chevron = document.getElementById('positionDropdownChevron');
  if (!menu || !btn) return;
  menu.classList.remove('hidden');
  btn.setAttribute('aria-expanded', 'true');
  if (chevron) chevron.classList.add('rotate-180');
  const active = menu.querySelector('.pos-option-active');
  if (active) active.scrollIntoView({ block: 'nearest' });
}

function closePositionDropdown() {
  const menu = document.getElementById('positionDropdownMenu');
  const btn = document.getElementById('positionDropdownBtn');
  const chevron = document.getElementById('positionDropdownChevron');
  if (!menu || !btn) return;
  menu.classList.add('hidden');
  btn.setAttribute('aria-expanded', 'false');
  if (chevron) chevron.classList.remove('rotate-180');
}

function selectPositionOption(pos) {
  currentPositionFilter = pos;
  updatePositionDropdown(availablePositions);
  closePositionDropdown();
  handlePositionFilter(pos);
}

// CSS style classes for stage dropdown
function getStageClass(stage) {
  switch (stage) {
    case 'Baru':
      return 'bg-blue-50 text-blue-700 border-blue-300';
    case 'Screening':
      return 'bg-amber-50 text-amber-800 border-amber-300';
    case 'Psikotes':
      return 'bg-cyan-50 text-cyan-800 border-cyan-300';
    case 'Interview':
      return 'bg-purple-50 text-purple-700 border-purple-300';
    case 'Diterima':
      return 'bg-emerald-50 text-emerald-800 border-emerald-300';
    case 'Ditolak':
      return 'bg-rose-50 text-rose-700 border-rose-300';
    default:
      return 'bg-slate-50 text-slate-700 border-slate-300';
  }
}

// Filter logic & Table Rendering
function renderTable() {
  const tbody = document.getElementById('applicantTableBody');
  const countText = document.getElementById('showingCountText');

  const filtered = allApplicants.filter(item => {
    // Filter status AI
    if (currentFilterStatus === 'valid' && item.isDuplicate) return false;
    if (currentFilterStatus === 'duplicate' && !item.isDuplicate) return false;

    // Filter tahap seleksi
    if (currentStageFilter !== 'all' && (item.stage || 'Baru') !== currentStageFilter) return false;

    // Filter posisi
    if (
      currentPositionFilter !== 'all' &&
      (item.position || '').trim().toLowerCase() !== currentPositionFilter.trim().toLowerCase()
    ) return false;

    // Filter pencarian
    if (currentSearchQuery.trim() !== '') {
      const q = currentSearchQuery.toLowerCase();
      const matchName = (item.senderName || '').toLowerCase().includes(q);
      const matchEmail = (item.senderEmail || '').toLowerCase().includes(q);
      const matchSubject = (item.subject || '').toLowerCase().includes(q);
      const matchPos = (item.position || '').toLowerCase().includes(q);
      if (!matchName && !matchEmail && !matchSubject && !matchPos) return false;
    }

    return true;
  });

  const isEn = window.HSI_I18N && window.HSI_I18N.getLang() === 'en';
  countText.textContent = isEn
    ? `Showing ${filtered.length} of ${allApplicants.length} applicants`
    : `Menampilkan ${filtered.length} dari ${allApplicants.length} pelamar`;

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="py-12 text-center text-slate-400">
          <i class="fa-solid fa-inbox text-3xl mb-2 text-slate-300"></i>
          <p class="font-medium text-slate-600">${isEn ? 'No applications match your filter.' : 'Tidak ada lamaran yang cocok dengan filter.'}</p>
          <p class="text-[11px] text-slate-400 mt-1">${isEn ? 'Try changing your search keywords or resetting filters.' : 'Coba ubah kata kunci pencarian atau reset filter.'}</p>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = filtered.map(app => {
    const isDup = app.isDuplicate;
    const stage = app.stage || 'Baru';
    const cvViews = app.cvViewCount || 0;

    // Badge status AI
    const statusBadge = isDup 
      ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-300 whitespace-nowrap">
           <i class="fa-solid fa-filter-circle-xmark text-amber-600"></i> Duplikat (Terfilter AI)
         </span>`
      : `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-sky-100 text-blue-900 border border-sky-300 whitespace-nowrap">
           <i class="fa-solid fa-circle-check text-[#0066CC]"></i> Lolos AI / Diterima
         </span>`;

    // Persentase Kecocokan Kualifikasi AI (Ditaruh di luar body email)
    const score = app.aiScore || (isDup ? 35 : 75);
    const scoreTheme = isDup || score < 50 
      ? { bar: 'bg-rose-500', text: 'text-rose-700', bg: 'bg-rose-50/60', border: 'border-rose-200' }
      : score < 80 
        ? { bar: 'bg-amber-500', text: 'text-amber-800', bg: 'bg-amber-50/60', border: 'border-amber-200' }
        : score < 90
          ? { bar: 'bg-[#009DF0]', text: 'text-sky-800', bg: 'bg-sky-50/60', border: 'border-sky-200' }
          : { bar: 'bg-[#0066CC]', text: 'text-[#041E63]', bg: 'bg-blue-50/70', border: 'border-blue-200' };

    const qm = app.qualificationMatch || null;
    const mismatchCount = qm ? (qm.mismatchCount || 0) : 0;
    const matchedCount = qm ? (qm.matchedCount || 0) : 0;

    const aiPercentageCard = `
      <button type="button" onclick="openAiDetailModal('${app.id}')" title="Klik untuk melihat detail pencocokan kualifikasi HRD" class="w-full text-left mt-2 p-2.5 rounded-xl ${scoreTheme.bg} border ${scoreTheme.border} hover:ring-2 hover:ring-sky-300/60 transition-all cursor-pointer">
        <div class="flex items-center justify-between gap-2 text-[11px] mb-1.5">
          <span class="font-bold text-slate-700 flex items-center gap-1.5 whitespace-nowrap">
            <i class="fa-solid fa-brain text-[#0066CC]"></i> Kecocokan AI
          </span>
          <span class="inline-flex items-center gap-1.5 whitespace-nowrap">
            ${mismatchCount > 0
              ? `<span class="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-bold">${mismatchCount} tidak sesuai</span>`
              : (matchedCount > 0 ? `<span class="px-1.5 py-0.5 rounded bg-white/80 text-slate-600 text-[9px] font-semibold">${matchedCount} cocok</span>` : '')}
            <span class="font-extrabold ${scoreTheme.text} text-xs">${score}%</span>
          </span>
        </div>
        <div class="w-full bg-slate-200/80 rounded-full h-1.5 overflow-hidden">
          <div class="h-1.5 rounded-full ${scoreTheme.bar} transition-all duration-300" style="width: ${score}%"></div>
        </div>
      </button>
    `;

    // Skills tags
    const skillsHtml = (app.detectedSkills || []).slice(0, 3).map(skill => 
      `<span class="px-1.5 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-medium rounded border border-slate-200 whitespace-nowrap">${skill}</span>`
    ).join('');

    return `
      <tr class="table-row-hover transition-colors">
        <!-- Kolom 1: Kandidat -->
        <td class="py-4 px-4 align-top min-w-[185px]">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-full ${isDup ? 'bg-amber-100 text-amber-700' : 'bg-sky-100 text-[#0066CC]'} flex items-center justify-center font-bold text-xs uppercase shrink-0">
              ${(app.senderName || 'P').charAt(0)}
            </div>
            <div class="min-w-0">
              <div class="font-bold text-slate-900 truncate">${escapeHtml(app.senderName || 'Pelamar')}</div>
              <div class="text-[11px] text-slate-500 font-mono mt-0.5 truncate max-w-[175px]" title="${escapeHtml(app.senderEmail || '')}">${escapeHtml(app.senderEmail || '')}</div>
            </div>
          </div>
        </td>

        <!-- Kolom 2: Subject Email & Posisi -->
        <td class="py-4 px-4 align-top min-w-[175px] max-w-[235px]">
          <div class="font-semibold text-slate-800 leading-snug line-clamp-2" title="${escapeHtml(app.subject || '')}">
            ${escapeHtml(app.subject || '(Tanpa Subject)')}
          </div>
          <div class="mt-1.5 flex items-center gap-2">
            <span class="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0066CC] bg-sky-50 px-2 py-0.5 rounded-md border border-sky-200 whitespace-nowrap">
              <i class="fa-solid fa-tag text-[10px] text-[#009DF0]"></i> ${escapeHtml(app.position || 'General')}
            </span>
          </div>
        </td>

        <!-- Kolom 3: Tanggal Kirim Email -->
        <td class="py-4 px-4 align-top whitespace-nowrap">
          <div class="flex items-center gap-1.5 font-medium text-slate-700">
            <i class="fa-regular fa-clock text-slate-400"></i>
            <span>${app.receivedDateFormatted || app.receivedDate || '-'}</span>
          </div>
          <div class="text-[10px] text-slate-400 mt-0.5">Waktu Kirim Email</div>
        </td>

        <!-- Kolom 4: Status & Analisis AI (Dilengkapi Persentase Kecocokan AI) -->
        <td class="py-4 px-4 align-top min-w-[235px] max-w-[275px]">
          <div class="space-y-1.5">
            <div>${statusBadge}</div>
            ${aiPercentageCard}
            <p class="text-[11px] ${isDup ? 'text-amber-700' : 'text-slate-500'} leading-snug line-clamp-2 mt-1" title="${escapeHtml(app.aiReason || '')}">
              ${escapeHtml(app.aiReason || '')}
            </p>
            <div class="flex flex-wrap gap-1">${skillsHtml}</div>
          </div>
        </td>

        <!-- Kolom 5: Tahap Seleksi (Dropdown: Baru, Screening, Psikotes, Interview, Diterima, Ditolak) -->
        <td class="py-4 px-4 align-top text-center min-w-[135px]">
          <select 
            onchange="handleStageSelect('${app.id}', this.value)" 
            class="w-full max-w-[130px] text-[11px] font-bold rounded-lg px-2.5 py-1.5 border transition-all cursor-pointer shadow-sm outline-none focus:ring-2 focus:ring-sky-500 ${getStageClass(stage)}"
            title="Ubah Tahap Seleksi"
          >
            <option value="Baru" ${stage === 'Baru' ? 'selected' : ''}>Baru</option>
            <option value="Screening" ${stage === 'Screening' ? 'selected' : ''}>Screening</option>
            <option value="Psikotes" ${stage === 'Psikotes' ? 'selected' : ''}>Psikotes</option>
            <option value="Interview" ${stage === 'Interview' ? 'selected' : ''}>Interview</option>
            <option value="Diterima" ${stage === 'Diterima' ? 'selected' : ''}>Diterima</option>
            <option value="Ditolak" ${stage === 'Ditolak' ? 'selected' : ''}>Ditolak</option>
          </select>
          ${stage === 'Ditolak' ? `
            <div class="mt-1.5 text-left max-w-[155px] mx-auto">
              ${(app.rejectedAtStage || app.rejectionNote) ? `
                <button type="button" onclick="openRejectionNoteModal('${app.id}')" title="${escapeHtml(app.rejectionNote || 'Edit catatan penolakan')}" class="w-full text-left p-1.5 rounded-lg bg-rose-50/80 hover:bg-rose-100/80 border border-rose-200 transition-colors">
                  ${app.rejectedAtStage ? `<div class="text-[10px] font-bold text-rose-800 truncate">Proses s/d: ${escapeHtml(app.rejectedAtStage)}</div>` : ''}
                  ${app.rejectionNote ? `<div class="text-[10px] text-rose-700 line-clamp-2 leading-snug mt-0.5">${escapeHtml(app.rejectionNote)}</div>` : ''}
                </button>
              ` : `
                <button type="button" onclick="openRejectionNoteModal('${app.id}')" class="text-[10px] font-semibold text-rose-600 hover:text-rose-800 hover:underline">
                  <i class="fa-solid fa-plus mr-0.5"></i>Isi catatan penolakan
                </button>
              `}
            </div>
          ` : ''}
        </td>

        <!-- Kolom 6: Aksi (Icon only) -->
        <td class="py-4 px-4 align-top text-center whitespace-nowrap">
          <div class="inline-flex items-center justify-center gap-1.5">
            <!-- Button Konfirmasi & Template Pesan -->
            <button 
              onclick="openStageConfirmModal('${app.id}')" 
              title="${escapeHtml(tr('rec.btnConfirm', 'Konfirmasi'))}"
              aria-label="${escapeHtml(tr('rec.btnConfirm', 'Konfirmasi'))}"
              class="inline-flex items-center justify-center w-8 h-8 rounded-lg text-sm bg-sky-50 hover:bg-sky-100 text-[#0066CC] border border-sky-200 transition-colors shadow-sm"
            >
              <i class="fa-solid fa-comment-dots"></i>
            </button>

            <!-- Button Lihat Body Email -->
            <button 
              onclick="viewBodyEmail('${app.id}')" 
              title="${escapeHtml(tr('rec.btnBody', 'Body Email'))}"
              aria-label="${escapeHtml(tr('rec.btnBody', 'Body Email'))}"
              class="inline-flex items-center justify-center w-8 h-8 rounded-lg text-sm bg-slate-100 hover:bg-slate-200 text-[#0066CC] border border-slate-200 transition-colors shadow-sm"
            >
              <i class="fa-solid fa-envelope-open"></i>
            </button>

            <!-- Button Buka CV dengan Counter Views -->
            <button 
              onclick="viewCv('${app.id}')" 
              title="${escapeHtml(tr('rec.btnCv', 'Buka CV'))} (${cvViews}x)"
              aria-label="${escapeHtml(tr('rec.btnCv', 'Buka CV'))} (${cvViews}x)"
              class="relative inline-flex items-center justify-center w-8 h-8 rounded-lg text-sm bg-blue-50 hover:bg-blue-100 text-[#041E63] border border-blue-200 transition-colors shadow-sm"
            >
              <i class="fa-solid fa-file-pdf text-[#0066CC]"></i>
              <span id="cvCountBadge-${app.id}" class="absolute -top-1.5 -right-1.5 min-w-[18px] h-4 px-1 inline-flex items-center justify-center rounded-full text-[9px] font-bold bg-[#0066CC] text-white border border-white shadow-sm leading-none" title="${cvViews}x">
                ${cvViews}x
              </span>
            </button>

            <!-- Button Hapus Pelamar -->
            <button 
              onclick="confirmDeleteApplicant('${app.id}', '${escapeHtml(app.senderName || 'Pelamar')}')" 
              title="${escapeHtml(tr('rec.btnDel', 'Hapus'))}"
              aria-label="${escapeHtml(tr('rec.btnDel', 'Hapus'))}"
              class="inline-flex items-center justify-center w-8 h-8 rounded-lg text-sm bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition-colors shadow-sm"
            >
              <i class="fa-solid fa-trash-can"></i>
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

// Action: View Body Email Modal
function viewBodyEmail(applicantId) {
  const app = allApplicants.find(a => a.id === applicantId);
  if (!app) return;

  document.getElementById('modalEmailFrom').textContent = `${app.senderName} <${app.senderEmail}>`;
  document.getElementById('modalEmailSubject').textContent = app.subject || '(Tanpa Subject)';
  document.getElementById('modalEmailDate').textContent = `Diterima pada: ${app.receivedDateFormatted || app.receivedDate}`;
  document.getElementById('modalEmailBody').textContent = app.bodyText || '(Tidak ada isi pesan email)';

  const aiTag = document.getElementById('modalEmailAiTag');
  if (app.isDuplicate) {
    aiTag.innerHTML = `
      <span class="text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-lg">
        <i class="fa-solid fa-triangle-exclamation mr-1"></i> AI Filter: Duplikat Subject Terdeteksi
      </span>
    `;
  } else {
    aiTag.innerHTML = `
      <span class="text-[#0066CC] bg-sky-50 border border-sky-200 px-3 py-1 rounded-lg">
        <i class="fa-solid fa-circle-check mr-1"></i> AI Filter: Lamaran Valid (Skor Kecocokan: ${app.aiScore || 85}%)
      </span>
    `;
  }

  openModal('emailModal');
}

// Action: View CV Modal
async function viewCv(applicantId) {
  const app = allApplicants.find(a => a.id === applicantId);
  if (!app) return;

  // Increment local counter
  app.cvViewCount = (app.cvViewCount || 0) + 1;

  // Update badge di tabel secara real-time
  const badge = document.getElementById(`cvCountBadge-${applicantId}`);
  if (badge) {
    badge.textContent = `${app.cvViewCount}x`;
    badge.title = `CV ini sudah dibuka ${app.cvViewCount} kali`;
  }

  // Kirim update counter ke server di background
  fetch(`/api/applicants/${applicantId}/view-cv`, { method: 'POST' })
    .catch(err => console.error('Failed to update CV view count:', err));

  const cvUrl = app.cvFilePath || `/uploads/cvs/preview.html?name=${encodeURIComponent(app.senderName)}&email=${encodeURIComponent(app.senderEmail)}&subject=${encodeURIComponent(app.subject)}`;
  
  document.getElementById('modalCvTitle').textContent = `CV: ${app.senderName}`;
  document.getElementById('modalCvSubtitle').textContent = `Posisi: ${app.position || app.subject} • Dibuka: ${app.cvViewCount}x • File: ${app.cvFileName || 'Dokumen CV'}`;
  
  document.getElementById('modalCvIframe').src = cvUrl;
  document.getElementById('modalCvDownloadLink').href = cvUrl;
  document.getElementById('modalCvNewTabLink').href = cvUrl;

  openModal('cvModal');
}

// Filter helpers
function handleSearch(val) {
  currentSearchQuery = val;
  renderTable();
}

function handlePositionFilter(pos) {
  currentPositionFilter = pos;
  renderTable();
}

function handleStageFilter(stage) {
  currentStageFilter = stage;
  renderTable();
}

function setFilterStatus(status) {
  currentFilterStatus = status;

  // Update tabs active state
  const btnAll = document.getElementById('btnFilterAll');
  const btnValid = document.getElementById('btnFilterValid');
  const btnDup = document.getElementById('btnFilterDup');

  const activeClasses = 'bg-[#0066CC] text-white font-semibold';
  const inactiveClasses = 'text-slate-600 hover:text-slate-900';

  btnAll.className = `px-3 py-1.5 rounded-md transition-all ${status === 'all' ? activeClasses : inactiveClasses}`;
  btnValid.className = `px-3 py-1.5 rounded-md transition-all ${status === 'valid' ? activeClasses : inactiveClasses}`;
  btnDup.className = `px-3 py-1.5 rounded-md transition-all ${status === 'duplicate' ? activeClasses : inactiveClasses}`;

  renderTable();
}

// Helpers konfirmasi tahap & template pesan pelamar
function extractPhoneNumber(text) {
  const m = String(text || '').match(/(?:\+?62|0)8[\d\s.-]{7,16}/);
  return m ? m[0].replace(/[^\d+]/g, '') : '';
}

function formatWaNumber(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return '62' + digits.slice(1);
  if (digits.startsWith('8')) return '62' + digits;
  return digits;
}

function defaultTemplateTypeForStage(stage) {
  if (stage === 'Ditolak') return 'penolakan';
  if (['Screening', 'Psikotes', 'Interview', 'Diterima'].includes(stage)) return 'lolos';
  return 'konfirmasi';
}

function buildConfirmationTemplate(type, app, targetStage, rejMeta = null, msgLang = null) {
  const lang = msgLang || (window.HSI_I18N ? window.HSI_I18N.getLang() : 'id');
  const name = app?.senderName || (lang === 'en' ? 'Candidate' : 'Kandidat');
  const position = app?.position || (lang === 'en' ? 'the applied position' : 'posisi yang dilamar');
  const stage = targetStage || app?.stage || 'Baru';
  const reached = (rejMeta && rejMeta.rejectedAtStage) || app?.rejectedAtStage || '';
  const note = (rejMeta && rejMeta.rejectionNote) || app?.rejectionNote || '';

  if (lang === 'en') {
    if (type === 'penolakan') {
      const introLine = reached && reached !== 'Baru (Belum Diproses)'
        ? `Thank you for your interest and participation up to the *${reached}* stage for the *${position}* position at *Shelter Indonesia Gemilang*.`
        : `Thank you for your interest in applying for the *${position}* position at *Shelter Indonesia Gemilang*.`;
      const noteLine = note
        ? `Evaluation note from our team: ${note}`
        : `After reviewing your qualifications and our current team needs, we regret to inform you that we are unable to proceed with your application to the next stage.`;

      return [
        `Hello ${name},`,
        '',
        introLine,
        '',
        note ? `We regret to inform you that we are unable to proceed with your application at this time.` : noteLine,
        ...(note ? ['', noteLine] : []),
        '',
        `We truly appreciate your time and effort, and we will keep your profile in our talent pool for future opportunities that match your skills. Wishing you all the best!`,
        '',
        'Thank you.',
        'Warm regards,',
        'HRD Team – Shelter Indonesia Gemilang'
      ].join('\n');
    }

    if (type === 'lolos') {
      if (stage === 'Diterima') {
        return [
          `Hello ${name},`,
          '',
          `Congratulations! Based on the evaluation for the *${position}* position at *Shelter Indonesia Gemilang*, you have been *ACCEPTED*.`,
          '',
          `Our HRD team will contact you shortly regarding onboarding details and administrative requirements. Please confirm your availability by replying to this message.`,
          '',
          'Thank you and welcome aboard!',
          'Warm regards,',
          'HRD Team – Shelter Indonesia Gemilang'
        ].join('\n');
      }
      return [
        `Hello ${name},`,
        '',
        `Congratulations! Based on our review of your application for the *${position}* position at *Shelter Indonesia Gemilang*, you have *PASSED to the ${stage} stage*.`,
        '',
        `Please confirm your availability to attend the *${stage}* stage by replying to this message and sharing your preferred schedule so our team can send the details.`,
        '',
        'Thank you.',
        'Warm regards,',
        'HRD Team – Shelter Indonesia Gemilang'
      ].join('\n');
    }

    return [
      `Hello ${name},`,
      '',
      `Thank you for submitting your application for the *${position}* position at *Shelter Indonesia Gemilang*.`,
      `We confirm that your application is currently in the *${stage}* stage and is being reviewed by our HRD team.`,
      '',
      `Please wait for further updates from us. Feel free to reply to this message if you have any questions.`,
      '',
      'Thank you.',
      'Warm regards,',
      'HRD Team – Shelter Indonesia Gemilang'
    ].join('\n');
  }

  if (type === 'penolakan') {
    const introLine = reached && reached !== 'Baru (Belum Diproses)'
      ? `Terima kasih atas ketertarikan dan partisipasi Anda telah mengikuti proses seleksi hingga tahap *${reached}* untuk posisi *${position}* di *Shelter Indonesia Gemilang*.`
      : `Terima kasih atas ketertarikan dan partisipasi Anda melamar posisi *${position}* di *Shelter Indonesia Gemilang*.`;
    const noteLine = note
      ? `Catatan evaluasi tim kami: ${note}`
      : `Setelah melakukan peninjauan terhadap kualifikasi dan kebutuhan tim kami saat ini, dengan berat hati kami informasikan bahwa lamaran Anda *belum dapat kami lanjutkan* ke tahap berikutnya.`;

    return [
      `Halo ${name},`,
      '',
      introLine,
      '',
      note ? `Dengan berat hati kami informasikan bahwa proses lamaran Anda *belum dapat kami lanjutkan* ke tahap berikutnya.` : noteLine,
      ...(note ? ['', noteLine] : []),
      '',
      `Kami sangat menghargai waktu dan usaha Anda, serta akan menyimpan data Anda dalam talent pool kami untuk kesempatan lain yang sesuai di masa mendatang. Semoga sukses selalu!`,
      '',
      'Terima kasih.',
      'Salam hangat,',
      'Tim HRD Shelter Indonesia Gemilang'
    ].join('\n');
  }

  if (type === 'lolos') {
    if (stage === 'Diterima') {
      return [
        `Halo ${name},`,
        '',
        `Selamat! Berdasarkan hasil evaluasi seleksi untuk posisi *${position}* di *Shelter Indonesia Gemilang*, Anda dinyatakan *LOLOS / DITERIMA*.`,
        '',
        `Tim HRD kami akan segera menghubungi Anda terkait detail jadwal onboarding dan kelengkapan administrasi selanjutnya. Mohon konfirmasi kesediaan Anda dengan membalas pesan ini.`,
        '',
        'Terima kasih dan selamat bergabung!',
        'Salam hangat,',
        'Tim HRD Shelter Indonesia Gemilang'
      ].join('\n');
    }
    return [
      `Halo ${name},`,
      '',
      `Selamat! Berdasarkan hasil peninjauan lamaran Anda untuk posisi *${position}* di *Shelter Indonesia Gemilang*, Anda dinyatakan *LOLOS ke tahap ${stage}*.`,
      '',
      `Mohon konfirmasi kesediaan Anda untuk mengikuti proses *${stage}* dengan membalas pesan ini, serta informasikan jadwal yang sesuai agar tim kami dapat mengirimkan detail pelaksanaannya.`,
      '',
      'Terima kasih.',
      'Salam hangat,',
      'Tim HRD Shelter Indonesia Gemilang'
    ].join('\n');
  }

  return [
    `Halo ${name},`,
    '',
    `Terima kasih telah mengirimkan lamaran untuk posisi *${position}* di *Shelter Indonesia Gemilang*.`,
    `Kami mengonfirmasi bahwa berkas lamaran Anda saat ini berada pada tahap *${stage}* dan sedang dalam proses peninjauan oleh tim HRD kami.`,
    '',
    `Mohon kesediaannya untuk menunggu informasi lebih lanjut dari kami. Jika ada pertanyaan, silakan membalas pesan ini.`,
    '',
    'Terima kasih.',
    'Salam hangat,',
    'Tim HRD Shelter Indonesia Gemilang'
  ].join('\n');
}

function resolveDefaultProcessStage(app) {
  if (app?.rejectedAtStage) return app.rejectedAtStage;
  const prev = app?.stage || 'Baru';
  if (prev === 'Ditolak' || prev === 'Baru') return 'Baru (Belum Diproses)';
  return prev;
}

function handleStageSelect(applicantId, newStage) {
  if (newStage === 'Ditolak') {
    openRejectionNoteModal(applicantId);
    return;
  }
  openStageConfirmModal(applicantId, newStage);
}

function openRejectionNoteModal(applicantId, presetMeta = null) {
  const app = allApplicants.find(a => a.id === applicantId);
  if (!app) return;

  pendingRejection = {
    applicantId,
    oldStage: app.stage || 'Baru'
  };

  document.getElementById('rejModalSubtitle').textContent = `${app.senderName || 'Pelamar'} • ${app.position || 'Umum'}`;
  document.getElementById('rejCandidateName').textContent = app.senderName || 'Pelamar';
  document.getElementById('rejCandidateMeta').textContent = `${app.senderEmail || ''} • ${app.position || 'Umum'}`;
  document.getElementById('rejProcessStage').value = (presetMeta && presetMeta.rejectedAtStage) || resolveDefaultProcessStage(app);
  document.getElementById('rejNoteText').value = (presetMeta && presetMeta.rejectionNote !== undefined)
    ? presetMeta.rejectionNote
    : (app.rejectionNote || '');

  const errEl = document.getElementById('rejFormErr');
  errEl.classList.add('hidden');
  errEl.textContent = '';

  openModal('rejectionNoteModal');
  setTimeout(() => document.getElementById('rejNoteText').focus(), 80);
}

function pickRejectionPreset(text) {
  const ta = document.getElementById('rejNoteText');
  const stage = document.getElementById('rejProcessStage').value;
  ta.value = stage && stage !== 'Baru (Belum Diproses)'
    ? `${text} (sampai tahap ${stage}).`
    : `${text}.`;
  ta.focus();
}

function validateRejectionForm() {
  const rejectedAtStage = document.getElementById('rejProcessStage').value;
  const rejectionNote = document.getElementById('rejNoteText').value.trim();
  const errEl = document.getElementById('rejFormErr');
  if (!rejectionNote) {
    errEl.textContent = 'Mohon isi catatan / alasan penolakan terlebih dahulu.';
    errEl.classList.remove('hidden');
    document.getElementById('rejNoteText').focus();
    return null;
  }
  errEl.classList.add('hidden');
  return { rejectedAtStage, rejectionNote };
}

async function saveRejectionDirect() {
  if (!pendingRejection) return;
  const data = validateRejectionForm();
  if (!data) return;

  const btn = document.getElementById('btnSaveRejectionDirect');
  btn.disabled = true;
  try {
    const ok = await updateApplicantStage(
      pendingRejection.applicantId,
      'Ditolak',
      'Pelamar ditandai Ditolak beserta catatan penolakan.',
      data
    );
    if (ok) {
      pendingRejection = null;
      closeModal('rejectionNoteModal');
    }
  } finally {
    btn.disabled = false;
  }
}

function submitRejectionToConfirm(e) {
  e.preventDefault();
  if (!pendingRejection) return;
  const data = validateRejectionForm();
  if (!data) return;

  const { applicantId } = pendingRejection;
  pendingRejection = null;
  closeModal('rejectionNoteModal');
  openStageConfirmModal(applicantId, 'Ditolak', data);
}

function cancelRejectionNote() {
  pendingRejection = null;
  closeModal('rejectionNoteModal');
  renderTable();
}

function openStageConfirmModal(applicantId, targetStage, rejectionMeta = null) {
  const app = allApplicants.find(a => a.id === applicantId);
  if (!app) return;

  const oldStage = app.stage || 'Baru';
  const nextStage = targetStage || oldStage;
  const tplType = defaultTemplateTypeForStage(nextStage);

  pendingStageConfirm = {
    applicantId,
    oldStage,
    newStage: nextStage,
    type: tplType,
    msgLang: window.HSI_I18N ? window.HSI_I18N.getLang() : 'id',
    rejectedAtStage: (rejectionMeta && rejectionMeta.rejectedAtStage) || resolveDefaultProcessStage(app),
    rejectionNote: (rejectionMeta && rejectionMeta.rejectionNote !== undefined) ? rejectionMeta.rejectionNote : (app.rejectionNote || '')
  };

  document.getElementById('confirmModalSubtitle').textContent = `${app.senderName || 'Pelamar'} • ${app.position || 'Umum'}`;
  document.getElementById('confirmCandidateName').textContent = app.senderName || 'Pelamar';
  document.getElementById('confirmCandidateMeta').textContent = `${app.senderEmail || ''} • ${app.position || 'Umum'}`;

  const oldBadge = document.getElementById('confirmOldStageBadge');
  oldBadge.textContent = oldStage;
  oldBadge.className = `px-2.5 py-1 rounded-lg text-[11px] font-bold border ${getStageClass(oldStage)}`;

  const stageSel = document.getElementById('confirmTargetStage');
  stageSel.value = nextStage;
  stageSel.className = `text-[11px] font-bold rounded-lg px-2.5 py-1 border outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer ${getStageClass(nextStage)}`;

  document.getElementById('confirmPhone').value = extractPhoneNumber(app.bodyText);
  syncConfirmMsgLangButtons();
  syncConfirmRejectionBox();
  selectConfirmTemplate(tplType);
  openModal('stageConfirmModal');
}

function syncConfirmMsgLangButtons() {
  if (!pendingStageConfirm) return;
  const lang = pendingStageConfirm.msgLang || 'id';
  ['id', 'en'].forEach(l => {
    const b = document.getElementById(`msgLangBtn-${l}`);
    if (!b) return;
    b.className = `px-2.5 py-0.5 rounded-full transition-colors ${
      l === lang ? 'bg-[#0066CC] text-white shadow-sm' : 'text-slate-600 hover:text-[#0066CC]'
    }`;
  });
}

function setConfirmMsgLang(lang) {
  if (!pendingStageConfirm) return;
  pendingStageConfirm.msgLang = lang === 'en' ? 'en' : 'id';
  syncConfirmMsgLangButtons();
  selectConfirmTemplate(pendingStageConfirm.type);
}

function syncConfirmRejectionBox() {
  if (!pendingStageConfirm) return;
  const box = document.getElementById('confirmRejectionBox');
  const isRejected = pendingStageConfirm.newStage === 'Ditolak';
  box.classList.toggle('hidden', !isRejected);
  if (isRejected) {
    document.getElementById('confirmRejStage').value = pendingStageConfirm.rejectedAtStage || 'Baru (Belum Diproses)';
    document.getElementById('confirmRejNote').value = pendingStageConfirm.rejectionNote || '';
  }
}

function syncRejectionFieldsFromConfirm() {
  if (!pendingStageConfirm) return;
  pendingStageConfirm.rejectedAtStage = document.getElementById('confirmRejStage').value;
  pendingStageConfirm.rejectionNote = document.getElementById('confirmRejNote').value;
  if (pendingStageConfirm.type === 'penolakan') {
    const app = allApplicants.find(a => a.id === pendingStageConfirm.applicantId);
    document.getElementById('confirmTemplateText').value = buildConfirmationTemplate(
      'penolakan',
      app,
      pendingStageConfirm.newStage,
      { rejectedAtStage: pendingStageConfirm.rejectedAtStage, rejectionNote: pendingStageConfirm.rejectionNote },
      pendingStageConfirm.msgLang
    );
    updateWaLink();
  }
}

function openRejectionModalFromConfirm() {
  if (!pendingStageConfirm) return;
  const { applicantId, rejectedAtStage, rejectionNote } = pendingStageConfirm;
  pendingStageConfirm = null;
  closeModal('stageConfirmModal');
  openRejectionNoteModal(applicantId, { rejectedAtStage, rejectionNote });
}

function onConfirmTargetStageChange(stage) {
  if (!pendingStageConfirm) return;
  pendingStageConfirm.newStage = stage;
  const stageSel = document.getElementById('confirmTargetStage');
  stageSel.className = `text-[11px] font-bold rounded-lg px-2.5 py-1 border outline-none focus:ring-2 focus:ring-sky-500 cursor-pointer ${getStageClass(stage)}`;
  syncConfirmRejectionBox();
  selectConfirmTemplate(defaultTemplateTypeForStage(stage));
}

function selectConfirmTemplate(type) {
  if (!pendingStageConfirm) return;
  pendingStageConfirm.type = type;
  const app = allApplicants.find(a => a.id === pendingStageConfirm.applicantId);

  const types = {
    konfirmasi: 'border-blue-500 bg-blue-50/70 ring-2 ring-blue-200',
    lolos: 'border-[#0066CC] bg-sky-50/70 ring-2 ring-sky-200',
    penolakan: 'border-rose-500 bg-rose-50/70 ring-2 ring-rose-200'
  };

  ['konfirmasi', 'lolos', 'penolakan'].forEach(t => {
    const btn = document.getElementById(`tplBtn-${t}`);
    if (!btn) return;
    btn.className = `flex items-center gap-2 p-2.5 rounded-xl border text-left transition-all ${
      t === type ? types[t] : 'border-slate-200 bg-white hover:bg-slate-50'
    }`;
  });

  document.getElementById('confirmTemplateText').value = buildConfirmationTemplate(
    type,
    app,
    pendingStageConfirm.newStage,
    pendingStageConfirm.newStage === 'Ditolak'
      ? { rejectedAtStage: pendingStageConfirm.rejectedAtStage, rejectionNote: pendingStageConfirm.rejectionNote }
      : null,
    pendingStageConfirm.msgLang
  );
  updateWaLink();
}

window.addEventListener('hsi:langchange', (e) => {
  updatePositionDropdown(availablePositions);
  renderTable();
  if (pendingStageConfirm && !document.getElementById('stageConfirmModal').classList.contains('hidden')) {
    setConfirmMsgLang(e.detail && e.detail.lang ? e.detail.lang : 'id');
  }
});

function resetConfirmTemplate() {
  if (!pendingStageConfirm) return;
  selectConfirmTemplate(pendingStageConfirm.type);
  showToast('Template dikembalikan ke teks bawaan.', true);
}

function updateWaLink() {
  const phone = formatWaNumber(document.getElementById('confirmPhone').value);
  const text = document.getElementById('confirmTemplateText').value || '';
  const link = document.getElementById('btnOpenWa');
  if (!link) return;
  if (phone.length >= 9) {
    link.href = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    link.classList.remove('pointer-events-none', 'opacity-50');
  } else {
    link.href = '#';
    link.classList.add('pointer-events-none', 'opacity-50');
  }
}

async function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const ta = document.getElementById('confirmTemplateText');
  ta.focus();
  ta.select();
  document.execCommand('copy');
}

async function copyConfirmTemplate() {
  const text = document.getElementById('confirmTemplateText').value;
  if (!text.trim()) return showToast('Teks template kosong.', false);
  try {
    await copyTextToClipboard(text);
    const btn = document.getElementById('btnCopyTemplate');
    if (btn) {
      btn.innerHTML = '<i class="fa-solid fa-check text-[#0066CC]"></i><span>Tersalin!</span>';
      setTimeout(() => {
        btn.innerHTML = '<i class="fa-regular fa-copy"></i><span>Copy Teks</span>';
      }, 1800);
    }
    showToast('Template pesan berhasil dicopy! Siap dikirim ke pelamar.', true);
  } catch {
    showToast('Gagal menyalin otomatis. Silakan copy manual dari kotak teks.', false);
  }
}

function cancelStageConfirm() {
  pendingStageConfirm = null;
  closeModal('stageConfirmModal');
  renderTable(); // Kembalikan dropdown tabel ke tahap semula jika dibatalkan
}

async function confirmAndSaveStage(shouldCopy) {
  if (!pendingStageConfirm) return;
  const { applicantId, oldStage, newStage, rejectedAtStage, rejectionNote } = pendingStageConfirm;
  const app = allApplicants.find(a => a.id === applicantId);

  if (newStage === 'Ditolak' && !String(rejectionNote || '').trim()) {
    showToast('Mohon isi alasan penolakan terlebih dahulu.', false);
    document.getElementById('confirmRejNote').focus();
    return;
  }

  const btnOnly = document.getElementById('btnSaveStageOnly');
  const btnCopy = document.getElementById('btnSaveAndCopyStage');
  btnOnly.disabled = true;
  btnCopy.disabled = true;

  try {
    if (shouldCopy) {
      await copyTextToClipboard(document.getElementById('confirmTemplateText').value);
    }

    const rejChanged = newStage === 'Ditolak' && (
      (app?.rejectedAtStage || '') !== (rejectedAtStage || '') ||
      (app?.rejectionNote || '') !== (rejectionNote || '')
    );

    if (newStage !== oldStage || rejChanged) {
      const rejMeta = newStage === 'Ditolak' ? { rejectedAtStage, rejectionNote: String(rejectionNote || '').trim() } : null;
      const ok = await updateApplicantStage(applicantId, newStage, shouldCopy ? 'Tahap diperbarui & teks berhasil dicopy!' : null, rejMeta);
      if (!ok) return;
    } else {
      showToast(shouldCopy ? 'Template pesan berhasil dicopy!' : 'Tidak ada perubahan tahap.', true);
    }

    pendingStageConfirm = null;
    closeModal('stageConfirmModal');
  } catch {
    showToast('Gagal menyalin atau menyimpan perubahan.', false);
  } finally {
    btnOnly.disabled = false;
    btnCopy.disabled = false;
  }
}

// Action: Update Stage (Baru, Screening, Psikotes, Interview, Diterima, Ditolak)
async function updateApplicantStage(applicantId, newStage, customSuccessMsg = null, rejectionMeta = null) {
  try {
    const payload = { stage: newStage };
    if (newStage === 'Ditolak' && rejectionMeta) {
      payload.rejectedAtStage = rejectionMeta.rejectedAtStage || '';
      payload.rejectionNote = rejectionMeta.rejectionNote || '';
    }
    const res = await fetch(`/api/applicants/${applicantId}/stage`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await res.json();

    if (result.success) {
      const idx = allApplicants.findIndex(a => a.id === applicantId);
      if (idx !== -1 && result.data) {
        allApplicants[idx] = result.data;
      } else if (idx !== -1) {
        allApplicants[idx].stage = newStage;
      }
      showToast(customSuccessMsg || result.message || `Tahap diubah menjadi "${newStage}"`, true);
      renderTable();
      return true;
    } else {
      showToast(result.message || 'Gagal mengubah status', false);
      return false;
    }
  } catch (err) {
    showToast('Terjadi kesalahan jaringan.', false);
    return false;
  }
}

// Action: Open Delete Confirmation Modal
function confirmDeleteApplicant(applicantId, applicantName) {
  applicantToDelete = applicantId;
  const desc = document.getElementById('deleteModalDesc');
  if (desc) {
    desc.textContent = `Yakin ingin menghapus lamaran dari "${applicantName}"? Tindakan ini akan menghapus data dari talent pool.`;
  }
  openModal('deleteModal');
}

// Action: Execute Delete Applicant
async function executeDelete() {
  if (!applicantToDelete) return;
  const btn = document.getElementById('btnConfirmDelete');
  btn.disabled = true;

  try {
    const res = await fetch(`/api/applicants/${applicantToDelete}`, {
      method: 'DELETE'
    });
    const result = await res.json();

    if (result.success) {
      closeModal('deleteModal');
      showToast(result.message || 'Data pelamar berhasil dihapus', true);

      // Hapus dari state lokal
      allApplicants = allApplicants.filter(a => a.id !== applicantToDelete);

      // Hitung ulang statistik
      const total = allApplicants.length;
      const accepted = allApplicants.filter(a => !a.isDuplicate).length;
      const duplicateFiltered = allApplicants.filter(a => a.isDuplicate).length;

      updateStats({
        total,
        accepted,
        duplicateFiltered,
        positionsCount: availablePositions.length
      });

      renderTable();
    } else {
      showToast(result.message || 'Gagal menghapus data.', false);
    }
  } catch (err) {
    showToast('Terjadi kesalahan koneksi server.', false);
  } finally {
    btn.disabled = false;
    applicantToDelete = null;
  }
}

// Trigger Gmail IMAP Sync
async function syncEmail() {
  const btn = document.getElementById('btnSyncEmail');
  const icon = document.getElementById('syncIcon');

  btn.disabled = true;
  icon.classList.add('fa-spin');

  try {
    const res = await fetch('/api/sync-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    const result = await res.json();

    if (result.success) {
      showToast(result.message, true);
      await fetchApplicants();
    } else {
      if (!result.isConfigured) {
        openModal('settingsModal');
      }
      showToast(result.message, false);
    }
  } catch (err) {
    showToast('Terjadi kesalahan koneksi ke server.', false);
  } finally {
    btn.disabled = false;
    icon.classList.remove('fa-spin');
  }
}

// Save & Sync from settings modal
async function saveAndSyncEmail() {
  const appPassword = document.getElementById('inputAppPassword').value.trim();
  if (!appPassword) {
    showToast('Harap masukkan App Password Gmail (16 karakter dari Google Account).', false);
    return;
  }

  showToast('Menghubungkan ke habibishelterindonesia@gmail.com...', true);

  try {
    const res = await fetch('/api/sync-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'habibishelterindonesia@gmail.com',
        appPassword: appPassword
      })
    });
    const result = await res.json();

    if (result.success) {
      closeModal('settingsModal');
      showToast(result.message, true);
      await fetchApplicants();
    } else {
      showToast(result.message, false);
    }
  } catch (err) {
    showToast('Gagal melakukan sinkronisasi email.', false);
  }
}

// Submit Simulation for testing AI filter live
async function submitSimulation(e) {
  e.preventDefault();
  const btn = document.getElementById('btnSubmitSim');
  btn.disabled = true;

  const payload = {
    senderName: document.getElementById('simName').value.trim(),
    senderEmail: document.getElementById('simEmail').value.trim(),
    subject: document.getElementById('simSubject').value.trim(),
    bodyText: document.getElementById('simBody').value.trim()
  };

  try {
    const res = await fetch('/api/simulate-applicant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await res.json();

    if (result.success) {
      closeModal('simulateModal');
      showToast(result.message, true);
      await fetchApplicants();
    } else {
      showToast(result.message || 'Gagal memproses simulasi.', false);
    }
  } catch (err) {
    showToast('Terjadi kesalahan jaringan.', false);
  } finally {
    btn.disabled = false;
  }
}

// Reset sample data
async function resetData() {
  if (!confirm('Kembalikan data ke contoh awal untuk presentasi tugas?')) return;
  try {
    const res = await fetch('/api/reset-sample', { method: 'POST' });
    const result = await res.json();
    if (result.success) {
      showToast('Data Talent Pool berhasil di-reset.', true);
      await fetchApplicants();
    }
  } catch (err) {
    showToast('Gagal me-reset data.', false);
  }
}

// Modal open/close helpers
function openModal(id) {
  const m = document.getElementById(id);
  if (m) m.classList.remove('hidden');
}

function closeModal(id) {
  const m = document.getElementById(id);
  if (m) {
    m.classList.add('hidden');
    // If CV modal, clear iframe to stop media
    if (id === 'cvModal') {
      document.getElementById('modalCvIframe').src = '';
    }
  }
}

// Utility: HTML escape
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ======================== HRD QUALIFICATION MATCH & STANDARDS ========================
let activeAiDetailId = null;
let cachedQualifications = [];

function renderAiDetailContent(app) {
  const qm = app.qualificationMatch || null;
  const score = app.aiScore || (app.isDuplicate ? 35 : 75);
  const profile = qm?.applicantProfile || {};

  const genderLabel = profile.gender === 'L' ? 'Laki-laki' : profile.gender === 'P' ? 'Perempuan' : 'Belum terdeteksi';
  const eduLabel = profile.educationLevel || 'Belum terdeteksi';
  const ageLabel = profile.age ? `${profile.age} tahun` : 'Belum terdeteksi';
  const expLabel = profile.experienceYears > 0
    ? `${profile.experienceYears} tahun`
    : (profile.isFreshGraduate ? 'Fresh graduate' : 'Belum tercantum');

  const mismatched = qm?.mismatchedCriteria || [];
  const matched = qm?.matchedCriteria || [];
  const unverified = qm?.unverifiedCriteria || [];
  const recs = qm?.recommendedPositions || [];

  return `
    <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="text-[11px] text-slate-500">Posisi Target</div>
          <div class="font-bold text-slate-900 text-sm">${escapeHtml(app.position || 'Umum')}</div>
        </div>
        <div class="text-right">
          <div class="text-[11px] text-slate-500">Skor Kecocokan HRD</div>
          <div class="text-lg font-extrabold text-[#0066CC]">${score}%</div>
        </div>
      </div>
      <div class="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
        <div class="h-2 rounded-full ${app.isDuplicate || score < 50 ? 'bg-rose-500' : score < 80 ? 'bg-amber-500' : 'bg-[#0066CC]'}" style="width: ${score}%"></div>
      </div>
      <p class="text-xs text-slate-600 leading-relaxed">${escapeHtml(app.aiReason || '-')}</p>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
        <div class="bg-white border border-slate-200 rounded-lg p-2">
          <div class="text-[10px] text-slate-400">Pendidikan</div>
          <div class="font-semibold text-slate-800">${escapeHtml(eduLabel)}</div>
        </div>
        <div class="bg-white border border-slate-200 rounded-lg p-2">
          <div class="text-[10px] text-slate-400">Usia</div>
          <div class="font-semibold text-slate-800">${escapeHtml(ageLabel)}</div>
        </div>
        <div class="bg-white border border-slate-200 rounded-lg p-2">
          <div class="text-[10px] text-slate-400">Gender</div>
          <div class="font-semibold text-slate-800">${escapeHtml(genderLabel)}</div>
        </div>
        <div class="bg-white border border-slate-200 rounded-lg p-2">
          <div class="text-[10px] text-slate-400">Pengalaman</div>
          <div class="font-semibold text-slate-800">${escapeHtml(expLabel)}</div>
        </div>
      </div>
      ${qm ? `<div class="text-[11px] text-slate-400 flex items-center gap-1.5">
        <i class="fa-solid ${qm.cvTextExtracted ? 'fa-file-circle-check text-emerald-600' : 'fa-envelope text-slate-400'}"></i>
        <span>${qm.cvTextExtracted ? 'Analisis mencakup isi Subject, Body Email, dan teks lampiran CV.' : 'Analisis berdasarkan Subject & Body Email (klik "Analisis Ulang" untuk membaca CV PDF lokal jika tersedia).'}</span>
      </div>` : ''}
    </div>

    ${mismatched.length > 0 ? `
      <div class="bg-rose-50 border border-rose-200 rounded-xl p-3.5 space-y-1.5">
        <div class="font-bold text-rose-800 flex items-center gap-1.5">
          <i class="fa-solid fa-triangle-exclamation"></i> Ketidaksesuaian Syarat HRD (${mismatched.length})
        </div>
        <ul class="list-disc list-inside space-y-1 text-rose-700">
          ${mismatched.map(item => `<li>${escapeHtml(item)}</li>`).join('')}
        </ul>
      </div>
    ` : ''}

    <div class="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3.5 space-y-1.5">
      <div class="font-bold text-emerald-800 flex items-center gap-1.5">
        <i class="fa-solid fa-circle-check"></i> Kriteria Terpenuhi (${matched.length})
      </div>
      ${matched.length > 0
        ? `<ul class="list-disc list-inside space-y-1 text-emerald-800">${matched.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>`
        : `<p class="text-emerald-700/80">Belum ada kriteria spesifik yang terdeteksi dari teks email/CV. Klik "Analisis Ulang" atau buka CV secara manual.</p>`}
    </div>

    ${unverified.length > 0 ? `
      <div class="bg-amber-50/70 border border-amber-200 rounded-xl p-3.5 space-y-1.5">
        <div class="font-bold text-amber-900 flex items-center gap-1.5">
          <i class="fa-solid fa-clipboard-question"></i> Perlu Verifikasi di CV / Interview (${unverified.length})
        </div>
        <ul class="list-disc list-inside space-y-1 text-amber-800">
          ${unverified.map(item => `<li>${escapeHtml(item)}</li>`).join('')}
        </ul>
      </div>
    ` : ''}

    ${recs.length > 0 ? `
      <div class="bg-sky-50/70 border border-sky-200 rounded-xl p-3.5 space-y-2">
        <div class="font-bold text-[#041E63] flex items-center gap-1.5">
          <i class="fa-solid fa-lightbulb text-[#0066CC]"></i> Rekomendasi Posisi HRD Lain yang Cocok
        </div>
        <div class="flex flex-wrap gap-2">
          ${recs.map(r => `<span class="px-2.5 py-1 rounded-lg bg-white border border-sky-200 text-[#0066CC] font-semibold">${escapeHtml(r.position)} (${r.score}%)</span>`).join('')}
        </div>
      </div>
    ` : ''}
  `;
}

function openAiDetailModal(applicantId) {
  const app = allApplicants.find(a => a.id === applicantId);
  if (!app) return;
  activeAiDetailId = applicantId;
  document.getElementById('aiDetailTitle').textContent = `Kecocokan Kualifikasi: ${app.senderName || 'Pelamar'}`;
  document.getElementById('aiDetailSubtitle').textContent = `${app.senderEmail || ''} • ${app.subject || ''}`;
  document.getElementById('aiDetailBody').innerHTML = renderAiDetailContent(app);
  openModal('aiDetailModal');
}

async function reanalyzeCurrentApplicant() {
  if (!activeAiDetailId) return;
  const btn = document.getElementById('btnReanalyzeSingle');
  btn.disabled = true;
  try {
    const res = await fetch(`/api/applicants/${activeAiDetailId}/reanalyze`, { method: 'POST' });
    const result = await res.json();
    if (result.success && result.data) {
      const idx = allApplicants.findIndex(a => a.id === activeAiDetailId);
      if (idx !== -1) allApplicants[idx] = result.data;
      document.getElementById('aiDetailBody').innerHTML = renderAiDetailContent(result.data);
      renderTable();
      showToast(result.message, true);
    } else {
      showToast(result.message || 'Gagal menganalisis ulang pelamar.', false);
    }
  } catch {
    showToast('Terjadi kesalahan jaringan saat menganalisis ulang.', false);
  } finally {
    btn.disabled = false;
  }
}

async function reanalyzeAllApplicants() {
  const btn = document.getElementById('btnReanalyzeAll');
  if (btn) btn.disabled = true;
  try {
    const res = await fetch('/api/reanalyze-all', { method: 'POST' });
    const result = await res.json();
    if (result.success) {
      showToast(result.message, true);
      await fetchApplicants();
    } else {
      showToast(result.message || 'Gagal mencocokkan ulang pelamar.', false);
    }
  } catch {
    showToast('Terjadi kesalahan koneksi server.', false);
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function openQualificationsModal() {
  openModal('qualificationsModal');
  const searchEl = document.getElementById('qualSearchInput');
  if (searchEl) searchEl.value = '';

  if (cachedQualifications.length === 0) {
    try {
      const res = await fetch('/api/qualifications');
      const result = await res.json();
      if (result.success && Array.isArray(result.data)) {
        cachedQualifications = result.data;
      }
    } catch {
      document.getElementById('qualificationsListBody').innerHTML =
        '<div class="py-10 text-center text-rose-500">Gagal memuat data kualifikasi HRD dari server.</div>';
      return;
    }
  }
  renderQualificationsList('');
}

function renderQualificationsList(query = '') {
  const body = document.getElementById('qualificationsListBody');
  const countEl = document.getElementById('qualCountText');
  const q = String(query || '').trim().toLowerCase();

  const list = cachedQualifications.filter(item => {
    if (!q) return true;
    return (
      item.position.toLowerCase().includes(q) ||
      item.education.toLowerCase().includes(q) ||
      item.gender.toLowerCase().includes(q) ||
      item.age.toLowerCase().includes(q) ||
      item.requirements.some(r => r.toLowerCase().includes(q))
    );
  });

  if (countEl) {
    countEl.textContent = `Menampilkan ${list.length} dari ${cachedQualifications.length} posisi HRD`;
  }

  if (list.length === 0) {
    body.innerHTML = '<div class="py-10 text-center text-slate-400">Tidak ada posisi/kualifikasi yang cocok dengan pencarian.</div>';
    return;
  }

  body.innerHTML = list.map((item, idx) => `
    <div class="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5 shadow-sm">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="font-bold text-slate-900 text-sm">${idx + 1}. ${escapeHtml(item.position)}</div>
        <div class="flex flex-wrap gap-1.5 text-[10px]">
          <span class="px-2 py-0.5 rounded-md bg-sky-50 text-[#0066CC] border border-sky-200 font-semibold">${escapeHtml(item.education)}</span>
          <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 font-semibold">${escapeHtml(item.gender)}</span>
          <span class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 border border-slate-200 font-semibold">Usia: ${escapeHtml(item.age)}</span>
        </div>
      </div>
      <div class="text-[11px] text-slate-500"><strong>Pengalaman:</strong> ${escapeHtml(item.experience)}</div>
      <ol class="list-decimal list-inside space-y-1 text-slate-700 leading-relaxed">
        ${item.requirements.map(req => `<li>${escapeHtml(req)}</li>`).join('')}
      </ol>
    </div>
  `).join('');
}
