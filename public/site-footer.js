(function () {
  if (window.__HSI_FOOTER_INIT__) return;
  window.__HSI_FOOTER_INIT__ = true;

  var ICO_LINKEDIN =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
    '<path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>' +
    '</svg>';

  var ICO_INSTAGRAM =
    '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>' +
    '<path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>' +
    '<line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>' +
    '</svg>';

  var ICO_CLOSE =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>' +
    '</svg>';

  function tr(key, fallback) {
    return (window.HSI_I18N && window.HSI_I18N.t(key, fallback)) || fallback;
  }

  function safeUrl(url) {
    var s = String(url || '').trim();
    if (!s) return '';
    return /^https?:\/\//i.test(s) ? s : '';
  }

  function esc(str) {
    return String(str == null ? '' : str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function getInitials(name) {
    var parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return '?';
    if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
    return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
  }

  function ensureStyle() {
    if (document.getElementById('hsi-footer-css')) return;
    var st = document.createElement('style');
    st.id = 'hsi-footer-css';
    st.textContent = [
      'body.hsi-has-footer{display:flex;flex-direction:column;min-height:100vh}',
      'body.hsi-has-footer>nav,body.hsi-has-footer>header{flex-shrink:0}',
      'body.hsi-has-footer>main{flex:1 0 auto;width:100%}',
      '[data-hsi-footer]{flex-shrink:0;width:100%;margin-top:auto;padding:18px 16px 84px;text-align:center;',
      'border-top:1px solid var(--line,rgba(0,102,204,.13));',
      'font-family:"IBM Plex Sans","Plus Jakarta Sans",system-ui,-apple-system,sans-serif;',
      'font-size:12.5px;line-height:1.5;color:#5B708F;background:transparent}',
      '.hsi-footer-inner{max-width:1280px;margin:0 auto}',
      '.hsi-footer-line{margin:0}',
      '.hsi-footer-sep{margin:0 6px;opacity:.55}',
      '.hsi-footer-btn{appearance:none;background:none;border:0;padding:1px 4px;margin:0;border-radius:6px;',
      'font:inherit;font-weight:600;color:var(--brand,#0066CC);cursor:pointer;text-decoration:underline;',
      'text-underline-offset:3px;text-decoration-color:rgba(0,102,204,.4);transition:color .18s,background-color .18s,text-decoration-color .18s}',
      '.hsi-footer-btn:hover,.hsi-footer-btn:focus-visible{color:var(--brand-dark,#044494);background:rgba(0,102,204,.08);text-decoration-color:currentColor;outline:none}',
      '.hsi-footer-btn:focus-visible{box-shadow:0 0 0 2px rgba(0,102,204,.35)}',
      '[data-theme="dark"] [data-hsi-footer]{border-top-color:var(--line,rgba(56,189,248,.18));color:#9AB3D6}',
      '[data-theme="dark"] .hsi-footer-btn{color:#7DD3FC;text-decoration-color:rgba(125,211,252,.45)}',
      '[data-theme="dark"] .hsi-footer-btn:hover,[data-theme="dark"] .hsi-footer-btn:focus-visible{color:#BAE6FD;background:rgba(56,189,248,.14)}',

      '[data-hsi-team-backdrop]{position:fixed;inset:0;z-index:2147483500;display:none;align-items:center;justify-content:center;padding:16px;',
      'background:rgba(4,18,48,.56);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);',
      'font-family:"IBM Plex Sans","Plus Jakarta Sans",system-ui,-apple-system,sans-serif}',
      '[data-hsi-team-backdrop].is-open{display:flex;animation:hsiFadeIn .18s ease-out}',
      '@keyframes hsiFadeIn{from{opacity:0}to{opacity:1}}',
      '@keyframes hsiPopIn{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}',
      '.hsi-team-dialog{width:100%;max-width:640px;max-height:calc(100vh - 32px);display:flex;flex-direction:column;',
      'background:var(--surface,#FFFFFF);color:var(--bs-body-color,#0F1E36);border:1px solid var(--line,rgba(0,102,204,.16));',
      'border-radius:22px;box-shadow:var(--shadow-lg,0 24px 54px -12px rgba(4,30,99,.34));overflow:hidden;animation:hsiPopIn .22s cubic-bezier(.22,1,.36,1)}',
      '.hsi-team-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:20px 22px 16px;',
      'background:linear-gradient(180deg,#F7FAFF 0%,#FFFFFF 100%);border-bottom:1px solid var(--line,rgba(0,102,204,.13))}',
      '.hsi-team-title{margin:0;font-size:1.2rem;font-weight:800;line-height:1.25;letter-spacing:-.01em;',
      'background:linear-gradient(135deg,#041E63 0%,#0058BD 52%,#009DF0 100%);-webkit-background-clip:text;background-clip:text;color:transparent}',
      '.hsi-team-sub{margin:4px 0 0;font-size:.78rem;font-weight:700;letter-spacing:.06em;color:#4B6488}',
      '.hsi-team-close{flex:none;width:34px;height:34px;border-radius:10px;border:1px solid var(--line,rgba(0,102,204,.16));',
      'background:#fff;color:#4B6488;display:grid;place-items:center;cursor:pointer;transition:background-color .18s,color .18s,transform .18s,border-color .18s}',
      '.hsi-team-close:hover{background:#EBF4FF;color:#041E63;border-color:rgba(0,102,204,.35);transform:scale(1.04)}',
      '.hsi-team-close:focus-visible{outline:2px solid #0066CC;outline-offset:2px}',
      '.hsi-team-body{padding:18px 22px 22px;overflow-y:auto}',
      '.hsi-team-grid{display:grid;grid-template-columns:1fr;gap:12px}',
      '@media(min-width:640px){.hsi-team-grid.is-multi{grid-template-columns:repeat(2,minmax(0,1fr))}}',
      '.hsi-member-card{display:flex;align-items:center;gap:13px;padding:13px 14px;border-radius:16px;',
      'background:#F8FBFF;border:1px solid var(--line,rgba(0,102,204,.14));',
      'transition:transform .2s cubic-bezier(.22,1,.36,1),box-shadow .2s ease,border-color .2s ease}',
      '.hsi-member-card:hover{transform:translateY(-2px);box-shadow:0 10px 22px -10px rgba(4,30,99,.22);border-color:rgba(0,102,204,.32)}',
      '.hsi-member-avatar{width:42px;height:42px;border-radius:50%;background:#E6F1FC;color:#0066CC;',
      'display:grid;place-items:center;font-weight:700;font-size:.88rem;letter-spacing:.02em;flex:none}',
      '.hsi-member-info{min-width:0;flex:1}',
      '.hsi-member-name{margin:0;font-size:.92rem;font-weight:700;color:#0F1E36;line-height:1.3;word-break:break-word}',
      '.hsi-member-socials{display:flex;align-items:center;gap:7px;margin-top:6px}',
      '.hsi-soc-link{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9px;',
      'background:#FFFFFF;border:1px solid rgba(0,102,204,.18);color:#4B6488;text-decoration:none;',
      'transition:transform .2s cubic-bezier(.22,1,.36,1),background-color .18s,color .18s,border-color .18s,box-shadow .2s}',
      '.hsi-soc-link:hover,.hsi-soc-link:focus-visible{transform:translateY(-2px) scale(1.06);outline:none}',
      '.hsi-soc-link.is-li:hover,.hsi-soc-link.is-li:focus-visible{color:#0A66C2;background:#EBF4FF;border-color:rgba(10,102,194,.42);box-shadow:0 4px 10px -3px rgba(10,102,194,.32)}',
      '.hsi-soc-link.is-ig:hover,.hsi-soc-link.is-ig:focus-visible{color:#E1306C;background:#FFF0F5;border-color:rgba(225,48,108,.38);box-shadow:0 4px 10px -3px rgba(225,48,108,.28)}',

      '[data-theme="dark"] .hsi-team-dialog{background:#0C1B38;color:#E8F1FC;border-color:rgba(56,189,248,.22);box-shadow:0 26px 56px -12px rgba(2,8,24,.78)}',
      '[data-theme="dark"] .hsi-team-head{background:#0F2245;border-bottom-color:rgba(56,189,248,.18)}',
      '[data-theme="dark"] .hsi-team-title{background:linear-gradient(135deg,#93C5FD 0%,#38BDF8 55%,#009DF0 100%);-webkit-background-clip:text;background-clip:text;color:transparent}',
      '[data-theme="dark"] .hsi-team-sub{color:#9AB3D6}',
      '[data-theme="dark"] .hsi-team-close{background:#11264D;border-color:rgba(56,189,248,.24);color:#9AB3D6}',
      '[data-theme="dark"] .hsi-team-close:hover{background:#18366B;color:#fff;border-color:rgba(56,189,248,.48)}',
      '[data-theme="dark"] .hsi-member-card{background:#11264D;border-color:rgba(56,189,248,.18)}',
      '[data-theme="dark"] .hsi-member-card:hover{border-color:rgba(56,189,248,.42);box-shadow:0 12px 24px -10px rgba(2,8,24,.65)}',
      '[data-theme="dark"] .hsi-member-avatar{background:#132B56;color:#7DD3FC;border:1px solid rgba(56,189,248,.24)}',
      '[data-theme="dark"] .hsi-member-name{color:#E8F1FC}',
      '[data-theme="dark"] .hsi-soc-link{background:#0C1B38;border-color:rgba(56,189,248,.24);color:#9AB3D6}',
      '[data-theme="dark"] .hsi-soc-link.is-li:hover,[data-theme="dark"] .hsi-soc-link.is-li:focus-visible{color:#7DD3FC;background:rgba(0,102,204,.28);border-color:rgba(56,189,248,.5)}',
      '[data-theme="dark"] .hsi-soc-link.is-ig:hover,[data-theme="dark"] .hsi-soc-link.is-ig:focus-visible{color:#F9A8D4;background:rgba(225,48,108,.2);border-color:rgba(244,114,182,.45)}',

      '@media(max-width:560px){[data-hsi-footer]{padding:16px 12px 88px;font-size:11.5px}.hsi-team-head{padding:16px 16px 14px}.hsi-team-body{padding:14px 16px 18px}}',
      '@media print{[data-hsi-footer],[data-hsi-team-backdrop]{display:none!important}}',
      '@media(prefers-reduced-motion:reduce){[data-hsi-team-backdrop],.hsi-team-dialog,.hsi-member-card,.hsi-soc-link,.hsi-team-close{animation:none!important;transition:none!important}}'
    ].join('');
    document.head.appendChild(st);
  }

  var footerEl = null;
  var backdropEl = null;
  var lastFocusedEl = null;
  var prevBodyOverflow = '';

  function getMembers() {
    return Array.isArray(window.teamMembers) ? window.teamMembers : [];
  }

  function renderFooterText() {
    if (!footerEl) return;
    var year = new Date().getFullYear();
    var devText = tr('footer.developedBy', 'Dikembangkan oleh AI & Digital Transformation Intern');
    var btnText = tr('footer.teamBtn', 'Tim Pengembang');
    var ariaText = tr('footer.teamAria', 'Buka daftar Tim Pengembang');

    footerEl.innerHTML =
      '<div class="hsi-footer-inner">' +
        '<p class="hsi-footer-line">' +
          '&copy; ' + esc(year) + ' PT SHELTER INDONESIA' +
          '<span class="hsi-footer-sep" aria-hidden="true">&middot;</span>' +
          '<span>' + esc(devText) + '</span>' +
          '<span class="hsi-footer-sep" aria-hidden="true">&middot;</span>' +
          '<button type="button" class="hsi-footer-btn" id="hsiOpenTeamBtn" aria-label="' + esc(ariaText) + '">' +
            esc(btnText) +
          '</button>' +
        '</p>' +
      '</div>';

    var btn = footerEl.querySelector('#hsiOpenTeamBtn');
    if (btn) btn.addEventListener('click', openModal);
  }

  function renderModalContent() {
    if (!backdropEl) return;
    var titleEl = backdropEl.querySelector('#hsiTeamModalTitle');
    var subEl = backdropEl.querySelector('#hsiTeamModalSub');
    var closeBtn = backdropEl.querySelector('#hsiTeamCloseBtn');
    var gridEl = backdropEl.querySelector('#hsiTeamGrid');

    if (titleEl) titleEl.textContent = tr('footer.modalTitle', 'AI & Digital Transformation Intern');
    if (subEl) subEl.textContent = tr('footer.modalSub', 'PT SHELTER INDONESIA');
    if (closeBtn) closeBtn.setAttribute('aria-label', tr('footer.closeModal', 'Tutup dialog tim pengembang'));

    var members = getMembers();
    if (gridEl) {
      gridEl.classList.toggle('is-multi', members.length >= 2);
      gridEl.innerHTML = members.map(function (m) {
        var name = String((m && m.name) || '').trim();
        if (!name) return '';
        var li = safeUrl(m.linkedin);
        var ig = safeUrl(m.instagram);
        var socialsHtml = '';
        if (li || ig) {
          socialsHtml = '<div class="hsi-member-socials">' +
            (li
              ? '<a class="hsi-soc-link is-li" href="' + esc(li) + '" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn ' + esc(name) + '" title="LinkedIn">' + ICO_LINKEDIN + '</a>'
              : '') +
            (ig
              ? '<a class="hsi-soc-link is-ig" href="' + esc(ig) + '" target="_blank" rel="noopener noreferrer" aria-label="Instagram ' + esc(name) + '" title="Instagram">' + ICO_INSTAGRAM + '</a>'
              : '') +
          '</div>';
        }
        return (
          '<article class="hsi-member-card">' +
            '<div class="hsi-member-avatar" aria-hidden="true">' + esc(getInitials(name)) + '</div>' +
            '<div class="hsi-member-info">' +
              '<h3 class="hsi-member-name">' + esc(name) + '</h3>' +
              socialsHtml +
            '</div>' +
          '</article>'
        );
      }).join('');
    }
  }

  function getFocusableElements() {
    if (!backdropEl) return [];
    var nodes = backdropEl.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    return Array.prototype.filter.call(nodes, function (el) {
      return el.offsetParent !== null || el === document.activeElement;
    });
  }

  function handleKeyDown(e) {
    if (!backdropEl || !backdropEl.classList.contains('is-open')) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      closeModal();
      return;
    }
    if (e.key === 'Tab') {
      var focusables = getFocusableElements();
      if (!focusables.length) {
        e.preventDefault();
        return;
      }
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || !backdropEl.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last || !backdropEl.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    }
  }

  function openModal() {
    if (!backdropEl) return;
    lastFocusedEl = document.activeElement;
    renderModalContent();
    prevBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    backdropEl.classList.add('is-open');
    backdropEl.setAttribute('aria-hidden', 'false');
    document.addEventListener('keydown', handleKeyDown, true);

    var closeBtn = backdropEl.querySelector('#hsiTeamCloseBtn');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!backdropEl || !backdropEl.classList.contains('is-open')) return;
    backdropEl.classList.remove('is-open');
    backdropEl.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = prevBodyOverflow;
    document.removeEventListener('keydown', handleKeyDown, true);
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
    lastFocusedEl = null;
  }

  function mount() {
    if (document.querySelector('[data-hsi-footer]')) return;
    ensureStyle();
    document.body.classList.add('hsi-has-footer');

    footerEl = document.createElement('footer');
    footerEl.setAttribute('data-hsi-footer', '1');
    renderFooterText();

    var mainEl = document.querySelector('body > main');
    if (mainEl && mainEl.parentNode === document.body) {
      mainEl.insertAdjacentElement('afterend', footerEl);
    } else {
      document.body.appendChild(footerEl);
    }

    backdropEl = document.createElement('div');
    backdropEl.setAttribute('data-hsi-team-backdrop', '1');
    backdropEl.setAttribute('aria-hidden', 'true');
    backdropEl.innerHTML =
      '<div class="hsi-team-dialog" role="dialog" aria-modal="true" aria-labelledby="hsiTeamModalTitle" aria-describedby="hsiTeamModalSub">' +
        '<div class="hsi-team-head">' +
          '<div>' +
            '<h2 class="hsi-team-title" id="hsiTeamModalTitle"></h2>' +
            '<p class="hsi-team-sub" id="hsiTeamModalSub"></p>' +
          '</div>' +
          '<button type="button" class="hsi-team-close" id="hsiTeamCloseBtn">' + ICO_CLOSE + '</button>' +
        '</div>' +
        '<div class="hsi-team-body">' +
          '<div class="hsi-team-grid" id="hsiTeamGrid"></div>' +
        '</div>' +
      '</div>';

    backdropEl.addEventListener('click', function (e) {
      if (e.target === backdropEl) closeModal();
    });
    var closeBtn = backdropEl.querySelector('#hsiTeamCloseBtn');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);

    document.body.appendChild(backdropEl);
    renderModalContent();
  }

  function handleLangChange() {
    renderFooterText();
    renderModalContent();
  }

  window.addEventListener('hsi:langchange', handleLangChange);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
