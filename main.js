'use strict';
(function () {
  // ===== הגדרה: קישור ההזמנה לדיסקורד =====
  // החליפי כאן לקישור ההזמנה האמיתי (לדוגמה https://discord.gg/abcd123)
  var DISCORD_URL = 'https://discord.gg/vT4KQmUske';

  var root = document.documentElement;
  root.classList.add('js');

  // אימות שהקישור הוא באמת לדיסקורד לפני שמכניסים אותו לדף
  try {
    var u = new URL(DISCORD_URL);
    var okHost = /^(discord\.gg|discord\.com|www\.discord\.com)$/.test(u.hostname);
    if (u.protocol === 'https:' && okHost) {
      document.querySelectorAll('.js-discord').forEach(function (a) {
        a.href = u.href;
        a.rel = 'noopener noreferrer';
        a.target = '_blank';
      });
    }
  } catch (e) { /* כתובת לא תקינה – משאירים את ברירת המחדל */ }

  // שנה בתחתית
  var y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());

  // תפריט נייד
  var toggle = document.querySelector('.menu-toggle');
  var links = document.getElementById('nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!open));
      toggle.setAttribute('aria-label', open ? 'פתיחת תפריט' : 'סגירת תפריט');
      links.classList.toggle('open', !open);
    });
    links.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'פתיחת תפריט');
        links.classList.remove('open');
      }
    });
  }

  // אנימציית הופעה בגלילה
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en, i) {
        if (en.isIntersecting) {
          en.target.style.transitionDelay = (i % 6) * 70 + 'ms';
          en.target.classList.add('visible');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('visible'); });
  }

  // ===== תפריט נגישות =====
  var KEY = 'barbieq-a11y';
  var state = { scale: 1, contrast: false, invert: false, gray: false, motion: false, links: false, readable: false };
  try {
    var saved = JSON.parse(localStorage.getItem(KEY) || '{}');
    if (saved && typeof saved === 'object') {
      if (typeof saved.scale === 'number' && saved.scale >= 0.8 && saved.scale <= 1.6) state.scale = saved.scale;
      ['contrast', 'invert', 'gray', 'motion', 'links', 'readable'].forEach(function (k) { state[k] = saved[k] === true; });
    }
  } catch (e) { /* אחסון לא זמין */ }

  function apply() {
    root.style.setProperty('--scale', state.scale);
    root.classList.toggle('a11y-contrast', state.contrast);
    root.classList.toggle('a11y-invert', state.invert);
    root.classList.toggle('a11y-gray', state.gray);
    root.classList.toggle('a11y-nomotion', state.motion);
    root.classList.toggle('a11y-links', state.links);
    root.classList.toggle('a11y-readable', state.readable);
    document.querySelectorAll('[data-a11y][aria-pressed]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(!!state[b.dataset.a11y]));
    });
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  apply();

  var fab = document.querySelector('.a11y-fab');
  var panel = document.getElementById('a11y-panel');
  function closePanel() { panel.hidden = true; fab.setAttribute('aria-expanded', 'false'); }
  if (fab && panel) {
    fab.addEventListener('click', function () {
      var open = !panel.hidden;
      panel.hidden = open;
      fab.setAttribute('aria-expanded', String(!open));
      if (!open) { var first = panel.querySelector('button'); if (first) first.focus(); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !panel.hidden) { closePanel(); fab.focus(); }
    });
    panel.addEventListener('click', function (e) {
      var b = e.target.closest('[data-a11y]');
      if (!b) return;
      var a = b.dataset.a11y;
      if (a === 'font-up') state.scale = Math.min(1.6, +(state.scale + 0.1).toFixed(2));
      else if (a === 'font-down') state.scale = Math.max(0.8, +(state.scale - 0.1).toFixed(2));
      else if (a === 'reset') state = { scale: 1, contrast: false, invert: false, gray: false, motion: false, links: false, readable: false };
      else if (a in state) state[a] = !state[a];
      apply();
    });
  }

  // ===== חלונות מידע (הצהרת נגישות, תנאים, פרטיות) =====
  var lastFocus = null;
  document.addEventListener('click', function (e) {
    var opener = e.target.closest('[data-open]');
    if (opener) {
      var d = document.getElementById(opener.dataset.open);
      if (d && typeof d.showModal === 'function') {
        lastFocus = opener;
        if (panel && !panel.hidden) closePanel();
        d.showModal();
      }
      return;
    }
    if (e.target.closest('[data-close]')) {
      var dlg = e.target.closest('dialog');
      if (dlg) dlg.close();
    }
  });
  document.querySelectorAll('dialog').forEach(function (d) {
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); }); // לחיצה מחוץ לחלון
    d.addEventListener('close', function () { if (lastFocus) lastFocus.focus(); });
  });
})();
