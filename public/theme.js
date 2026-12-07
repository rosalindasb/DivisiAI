(function () {
  var STORAGE_KEY = 'hsi_theme';

  function getTheme() {
    try {
      return localStorage.getItem(STORAGE_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  }

  function applyRoot(theme) {
    var root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.setAttribute('data-bs-theme', theme);
  }

  // Apply immediately in <head> to prevent light/dark flash
  applyRoot(getTheme());

  function ensureStyle() {
    if (document.getElementById('hsi-theme-css')) return;
    var st = document.createElement('style');
    st.id = 'hsi-theme-css';
    st.textContent = [
      '.hsi-theme-btn{display:inline-flex;align-items:center;gap:6px;padding:5px 11px;border-radius:999px;',
      'border:1px solid rgba(0,102,204,.22);background:#EBF4FF;color:#0058BD;font-size:11.5px;font-weight:700;',
      'font-family:"IBM Plex Sans","Plus Jakarta Sans",system-ui,sans-serif;cursor:pointer;line-height:1.1;',
      'transition:transform .18s cubic-bezier(.22,1,.36,1),background-color .18s,border-color .18s,color .18s}',
      '.hsi-theme-btn:hover{transform:translateY(-1px);background:#DCEBFF}',
      '.hsi-theme-btn:active{transform:scale(.97)}',
      '[data-theme="dark"] .hsi-theme-btn{background:#11264D;border-color:rgba(56,189,248,.32);color:#7DD3FC}',
      '[data-theme="dark"] .hsi-theme-btn:hover{background:#183466}'
    ].join('');
    document.head.appendChild(st);
  }

  function labelFor(theme) {
    var en = window.HSI_I18N && window.HSI_I18N.getLang() === 'en';
    if (theme === 'dark') return en ? 'Light' : 'Terang';
    return en ? 'Dark' : 'Gelap';
  }

  function renderToggles() {
    ensureStyle();
    var theme = getTheme();
    var isDark = theme === 'dark';
    var icon = isDark
      ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>'
      : '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
    var text = labelFor(theme);

    document.querySelectorAll('[data-hsi-theme-mount]').forEach(function (mount) {
      var btn = mount.querySelector('button.hsi-theme-btn');
      if (!btn) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hsi-theme-btn';
        btn.onclick = function () { setTheme(getTheme() === 'dark' ? 'light' : 'dark'); };
        mount.appendChild(btn);
      }
      btn.innerHTML = icon + '<span>' + text + '</span>';
      btn.title = text;
      btn.setAttribute('aria-label', text);
    });
  }

  function setTheme(theme) {
    var next = theme === 'dark' ? 'dark' : 'light';
    try { localStorage.setItem(STORAGE_KEY, next); } catch {}
    applyRoot(next);
    renderToggles();
    window.dispatchEvent(new CustomEvent('hsi:themechange', { detail: { theme: next } }));
  }

  window.HSI_THEME = {
    getTheme: getTheme,
    setTheme: setTheme,
    renderToggles: renderToggles
  };

  window.addEventListener('hsi:langchange', renderToggles);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', renderToggles);
  else renderToggles();
})();
