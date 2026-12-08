(function () {
  if (document.querySelector('[data-hsi-dock]')) return;

  var I = function (d) {
    return '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  };

  var ITEMS = [
    { href: '/', key: 'dock.portal', label: 'Portal', icon: I('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>') },
    { href: '/recruitment', key: 'dock.recruitment', label: 'Rekrutmen', icon: I('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>') },
    { href: '/karyawan-direct', key: 'dock.direct', label: 'Karyawan Direct', requiresDirect: true, icon: I('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M15 8h2"/><path d="M15 12h2"/><path d="M7 16h10"/>') },
    { href: '/ga', key: 'dock.ga', label: 'General Affair', icon: I('<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>') },
    { href: '/admins', key: 'dock.admins', label: 'Kelola Admin', icon: I('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>') }
  ];
  var ICO_OUT = I('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>');

  function tr(key, fallback) {
    return (window.HSI_I18N && window.HSI_I18N.t(key, fallback)) || fallback;
  }

  function ensureStyle() {
    if (document.getElementById('hsi-dock-css')) return;
    var st = document.createElement('style');
    st.id = 'hsi-dock-css';
    st.textContent = [
      '[data-hsi-dock]{position:fixed;right:16px;bottom:16px;z-index:2147483000;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:7px;padding:7px;',
      'background:rgba(255,255,255,.92);backdrop-filter:blur(14px) saturate(160%);-webkit-backdrop-filter:blur(14px) saturate(160%);',
      'border:1px solid rgba(0,102,204,.18);border-radius:999px;box-shadow:0 14px 34px -6px rgba(4,30,99,.28);max-width:calc(100vw - 24px);transition:box-shadow .25s}',
      '[data-hsi-dock]:hover{box-shadow:0 18px 40px -6px rgba(4,30,99,.36)}',
      '[data-hsi-dock] [data-hsi]{display:inline-flex;align-items:center;gap:6px;padding:8px 13px;border-radius:999px;font-size:12px;font-weight:600;',
      'font-family:"IBM Plex Sans","Plus Jakarta Sans",system-ui,sans-serif;line-height:1;cursor:pointer;text-decoration:none;white-space:nowrap;',
      'transition:transform .2s cubic-bezier(.22,1,.36,1),background-color .18s ease,box-shadow .2s ease}',
      '[data-hsi-dock] [data-hsi]:hover{transform:translateY(-2px)}',
      '[data-hsi-dock] [data-hsi]:active{transform:translateY(0) scale(.97)}',
      '[data-hsi-dock] [data-hsi-nav]{border:1px solid rgba(0,102,204,.32);color:#0066CC;background:#fff}',
      '[data-hsi-dock] [data-hsi-nav]:hover{background:#E6F1FC;box-shadow:0 4px 12px -3px rgba(0,102,204,.28)}',
      '[data-hsi-dock] [data-hsi-out]{border:1px solid rgba(180,35,24,.38);color:#B42318;background:#fff}',
      '[data-hsi-dock] [data-hsi-out]:hover{background:#FDECEA;box-shadow:0 4px 12px -3px rgba(180,35,24,.28)}',
      '[data-theme="dark"] [data-hsi-dock]{background:rgba(12,27,56,.94);border-color:rgba(56,189,248,.24);box-shadow:0 16px 36px -6px rgba(2,8,24,.68)}',
      '[data-theme="dark"] [data-hsi-dock] [data-hsi-nav]{background:#11264D;border-color:rgba(56,189,248,.38);color:#7DD3FC}',
      '[data-theme="dark"] [data-hsi-dock] [data-hsi-nav]:hover{background:#18366B;box-shadow:0 4px 12px -3px rgba(2,8,24,.5)}',
      '[data-theme="dark"] [data-hsi-dock] [data-hsi-out]{background:#16272E;border-color:rgba(248,113,113,.38);color:#FCA5A5}',
      '[data-theme="dark"] [data-hsi-dock] [data-hsi-out]:hover{background:rgba(220,38,38,.22);box-shadow:0 4px 12px -3px rgba(0,0,0,.45)}',
      '@media(max-width:560px){[data-hsi-dock]{right:12px;bottom:12px;padding:6px;gap:5px}[data-hsi-dock] [data-hsi]{padding:8px 10px;font-size:11.5px}}',
      '@media(max-width:420px){[data-hsi-dock] [data-hsi] span{display:none}[data-hsi-dock] [data-hsi]{padding:9px 11px}}',
      '@media print{[data-hsi-dock]{display:none!important}}',
      '@media(prefers-reduced-motion:reduce){[data-hsi-dock],[data-hsi-dock] [data-hsi]{transition:none!important}}'
    ].join('');
    document.head.appendChild(st);
  }

  function mount() {
    if (document.querySelector('[data-hsi-dock]')) return;
    ensureStyle();
    var cur = (location.pathname || '/').replace(/\/+$/, '') || '/';
    if (cur === '/portal.html') cur = '/';
    if (cur === '/ga.html') cur = '/ga';
    if (cur === '/admins.html') cur = '/admins';
    if (cur === '/index.html') cur = '/recruitment';
    if (cur === '/karyawan-direct.html') cur = '/karyawan-direct';
    if (cur === '/daftar-kontrak-habis.html') cur = '/daftar-kontrak-habis';

    var d = document.createElement('div');
    d.setAttribute('data-hsi-dock', '1');

    ITEMS.forEach(function (item) {
      if (item.href === cur) return;
      var label = tr(item.key, item.label);
      var a = document.createElement('a');
      a.setAttribute('data-hsi', '1');
      a.setAttribute('data-hsi-nav', '1');
      a.setAttribute('data-dock-key', item.key);
      if (item.requiresDirect) {
        a.setAttribute('data-requires-direct', '1');
        a.style.display = 'none';
      }
      a.innerHTML = item.icon + '<span>' + label + '</span>';
      a.href = item.href;
      a.title = label;
      d.appendChild(a);
    });

    fetch('/api/auth/me').then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      var role = j && j.user && String(j.user.role || '').toLowerCase();
      var canDirect = j && (j.canAccessDirect !== undefined ? !!j.canAccessDirect : (role === 'operasional' || role === 'admin'));
      if (canDirect) {
        var directEl = d.querySelector('[data-requires-direct]');
        if (directEl) directEl.style.display = '';
      }
    }).catch(function () {});

    var outLabel = tr('dock.logout', 'Keluar');
    var out = document.createElement('button');
    out.setAttribute('data-hsi', '1');
    out.setAttribute('data-hsi-out', '1');
    out.setAttribute('data-dock-key', 'dock.logout');
    out.type = 'button';
    out.title = outLabel;
    out.innerHTML = ICO_OUT + '<span>' + outLabel + '</span>';
    out.onclick = function () {
      var go = function () { location.href = '/login'; };
      fetch('/api/auth/logout', { method: 'POST' }).then(go, go);
    };
    d.appendChild(out);

    document.body.appendChild(d);
  }

  function updateLabels() {
    var d = document.querySelector('[data-hsi-dock]');
    if (!d) return;
    d.querySelectorAll('[data-dock-key]').forEach(function (el) {
      var key = el.getAttribute('data-dock-key');
      var text = tr(key, el.textContent);
      var span = el.querySelector('span');
      if (span) span.textContent = text;
      el.title = text;
    });
  }

  window.addEventListener('hsi:langchange', updateLabels);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
