/* ════════════════════════════════════════════════════════════
   KindSkin · Languages (English / العربية)            js/ks-i18n.js
   ────────────────────────────────────────────────────────────
   How it works (no need to change the rest of the code):
     • The site is written in English.
     • In Arabic mode this file watches the page and swaps every
       English text it sees for its Arabic version from the
       dictionary in js/ks-i18n-ar.js (window.KINDSKIN_AR).
     • Numbers and dates inside a sentence are handled for you:
       "Step 2 of 4" is looked up as "Step {0} of {1}".
     • Emojis and arrows around a text are kept (arrows are flipped).
     • The page turns right-to-left and uses an Arabic font.
     • Anything typed by the user (notes, event names) is left as is.

   To add or fix a translation: open js/ks-i18n-ar.js and edit the
   Arabic on the right-hand side. Keys are the English text with
   numbers replaced by {0}, {1}…

   Load order: ks-i18n-ar.js, then this file, at the very top of <body>.
   The chosen language is saved in localStorage ("kindSkinLang").
   ════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';
  const STORE = 'kindSkinLang';
  let lang = 'en';
  try { lang = localStorage.getItem(STORE) === 'ar' ? 'ar' : 'en'; } catch { /* storage blocked */ }
  const isAr = lang === 'ar';
  const AR = root.KINDSKIN_AR || {};
  const locale = isAr ? 'ar-KW-u-nu-latn' : undefined;   // Arabic month/day names, 0–9 digits

  function setLang(l) {
    try { localStorage.setItem(STORE, l === 'ar' ? 'ar' : 'en'); } catch { /* ignore */ }
    location.reload();
  }

  /* ── Turning a piece of text into a dictionary key ──
     "✍️ Step 2 of 4 →"  →  prefix "✍️ ", key "Step {0} of {1}", suffix " →", values ["2","4"]
     Numbers and runs of Arabic letters (from Arabic dates) become {0}, {1}… */
  const TOKEN = /\d+(?:[.,:]\d+)*|[؀-ۿ](?:[؀-ۿ\s،]*[؀-ۿ])?/g;
  function parse(text) {
    if (!/[A-Za-z]/.test(text)) return null;
    const pre = (text.match(/^[^A-Za-z0-9“"'‘(\[]*/) || [''])[0];
    const rest = text.slice(pre.length);
    const suf = (rest.match(/[^A-Za-z0-9.?!…”"'’)\]%]*$/) || [''])[0];
    const core = rest.slice(0, rest.length - suf.length);
    const vals = [];
    const key = core.replace(TOKEN, m => `{${vals.push(m) - 1}}`).replace(/\s+/g, ' ').trim();
    return key ? { pre, suf, key, vals } : null;
  }
  const flip = s => s.replace(/[→←]/g, c => (c === '→' ? '←' : '→'));
  function translate(text) {
    const p = parse(text);
    if (!p) return null;
    const ar = AR[p.key];
    if (ar == null) { if (collecting) note(p.key, text); return null; }
    return flip(p.pre) + ar.replace(/\{(\d+)\}/g, (_, i) => p.vals[i] ?? '') + flip(p.suf);
  }

  /* ── Collecting text that has no translation yet (used to build the dictionary) ── */
  let collecting = false;
  const missing = new Map();
  function note(key, ctx) { if (!missing.has(key)) missing.set(key, String(ctx).trim().slice(0, 140)); }

  /* ── Walking the page ── */
  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'CODE', 'PRE']);
  const ATTRS = ['placeholder', 'aria-label', 'title', 'alt'];
  let done = new WeakMap();     // text node → the text we last put there
  const skipped = el => !el || el.closest('[data-i18n-skip],[translate="no"]');

  function doText(node) {
    const v = node.nodeValue;
    if (!v || done.get(node) === v || !/[A-Za-z]/.test(v)) return;
    const parent = node.parentElement;
    if (!parent || SKIP.has(parent.tagName) || skipped(parent)) return;
    if (parent.isContentEditable) return;
    const out = isAr ? translate(v) : (collecting ? (translate(v), null) : null);
    if (out != null && out !== v) { done.set(node, out); node.nodeValue = out; } else done.set(node, v);
  }
  function doAttrs(el) {
    if (skipped(el)) return;
    for (const a of ATTRS) {
      const v = el.getAttribute && el.getAttribute(a);
      if (!v || el.dataset['i18n' + a.replace(/-./g, m => m[1].toUpperCase())] === v) continue;
      const out = isAr ? translate(v) : (collecting ? (translate(v), null) : null);
      if (out != null && out !== v) { el.setAttribute(a, out); el.dataset['i18n' + a.replace(/-./g, m => m[1].toUpperCase())] = out; }
    }
  }
  function walk(rootNode) {
    if (!rootNode) return;
    if (rootNode.nodeType === 3) { doText(rootNode); return; }
    if (rootNode.nodeType !== 1 || SKIP.has(rootNode.tagName)) return;
    doAttrs(rootNode);
    const tw = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n;
    while ((n = tw.nextNode())) { if (n.nodeType === 3) doText(n); else doAttrs(n); }
  }

  let observer = null;
  function start() {
    if (observer) return;
    observer = new MutationObserver(list => {
      for (const m of list) {
        if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'attributes') doAttrs(m.target);
        else m.addedNodes.forEach(walk);
      }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
    walk(document.documentElement);
  }

  /* ── Arabic page setup: right-to-left, Arabic font, small layout fixes ── */
  if (isAr) {
    document.documentElement.lang = 'ar';
    document.documentElement.dir = 'rtl';
    const font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap';
    document.head.appendChild(font);
    const st = document.createElement('style');
    st.textContent = [
      'html[dir=rtl] body, html[dir=rtl] .font-sans, html[dir=rtl] button, html[dir=rtl] input, html[dir=rtl] select, html[dir=rtl] textarea{font-family:"Plus Jakarta Sans","IBM Plex Sans Arabic",system-ui,sans-serif}',
      'html[dir=rtl] *{letter-spacing:0!important}',                       // spacing breaks joined Arabic letters
      'html[dir=rtl] .text-left{text-align:right}html[dir=rtl] .text-right{text-align:left}',
      'html[dir=rtl] .ml-auto{margin-left:0;margin-right:auto}html[dir=rtl] .mr-auto{margin-right:0;margin-left:auto}',
      'html[dir=rtl] .border-l-4,html[dir=rtl] .callout{border-left-width:0!important;border-right-width:4px!important;border-right-style:solid}',
      'html[dir=rtl] .callout,html[dir=rtl] .border-l-4.pl-3,html[dir=rtl] .border-l-4.pl-4{padding-left:0!important;padding-right:1rem!important}',
      'html[dir=rtl] .border-l-2{border-left-width:0;border-right-width:2px}html[dir=rtl] .pl-6{padding-left:0;padding-right:1.5rem}',
      'html[dir=rtl] input[type=range],html[dir=rtl] canvas,html[dir=rtl] svg{direction:ltr}',   // charts & sliders keep left-to-right
      'html[dir=rtl] .bar-grow{transform-origin:right}',
      'html[dir=rtl] .ks-tip{direction:rtl;text-align:right}',
      'html[dir=rtl] .splash-name,html[dir=rtl] .splash-tag{font-family:"Plus Jakarta Sans","IBM Plex Sans Arabic",system-ui,sans-serif}'
    ].join('\n');
    document.head.appendChild(st);
  }
  if (isAr) start();

  /* ── Language switch button: <button data-lang-toggle></button> anywhere on the page ── */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-lang-toggle]');
    if (b) setLang(isAr ? 'en' : 'ar');
  });
  // The button shows the OTHER language: "العربية" in English mode, "English" in Arabic mode
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-lang-label]').forEach(el => { el.textContent = isAr ? 'English' : 'العربية'; });
  });

  root.KindSkinI18n = {
    lang, isAr, locale, setLang, translate,
    // For building the dictionary: KindSkinI18n.startCollect(), use the site, then KindSkinI18n.missing()
    startCollect() { collecting = true; done = new WeakMap(); start(); walk(document.documentElement); },
    missing: () => Object.fromEntries(missing),
    rescan: () => walk(document.documentElement)
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
