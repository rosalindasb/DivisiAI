/* Dock navigasi untuk halaman Rekrutmen: ke Portal, ke General Affair, dan Keluar.
   Disisipkan otomatis oleh server.js ke /recruitment (index.html tidak perlu diubah). */
(function () {
  if (document.getElementById('hsi-dock')) return;

  var css = [
    '#hsi-dock{position:fixed;right:16px;bottom:16px;z-index:2147483000;display:flex;gap:6px;padding:6px;',
    'background:#fff;border:1px solid #C9DCF5;border-radius:999px;box-shadow:0 10px 30px rgba(4,30,99,.25);',
    'font-family:"IBM Plex Sans",system-ui,sans-serif}',
    '#hsi-dock a,#hsi-dock button{display:inline-flex;align-items:center;gap:6px;border:0;cursor:pointer;text-decoration:none;',
    'padding:9px 14px;border-radius:999px;font:600 13px/1 inherit;font-family:inherit;color:#0066CC;background:transparent;transition:background .15s,color .15s}',
    '#hsi-dock a:hover,#hsi-dock button:hover{background:#E6F1FC}',
    '#hsi-dock .ga{background:#0066CC;color:#fff}#hsi-dock .ga:hover{background:#044494}',
    '#hsi-dock .out{color:#B42318}#hsi-dock .out:hover{background:#FDECEA}',
    '#hsi-dock svg{width:16px;height:16px;flex:none}',
    '@media(max-width:560px){#hsi-dock span{display:none}#hsi-dock a,#hsi-dock button{padding:10px 12px}}'
  ].join('');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var I = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>'; };
  var dock = document.createElement('div'); dock.id = 'hsi-dock';
  dock.innerHTML =
    '<a href="/" title="Kembali ke Portal">' + I('<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/>') + '<span>Portal</span></a>' +
    '<a href="/ga" class="ga" title="Buka halaman General Affair">' + I('<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>') + '<span>General Affair</span></a>' +
    '<a href="/admins" title="Buka halaman Kelola Admin">' + I('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>') + '<span>Kelola Admin</span></a>' +
    '<button type="button" class="out" id="hsi-out" title="Keluar">' + I('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>') + '<span>Keluar</span></button>';
  document.body.appendChild(dock);

  document.getElementById('hsi-out').onclick = function () {
    fetch('/api/auth/logout', { method: 'POST' }).finally(function () { location.href = '/login'; });
  };
})();
