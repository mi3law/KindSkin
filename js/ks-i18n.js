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
  const FLIP = { '→': '←', '←': '→', '‹': '›', '›': '‹' };
  const flip = s => s.replace(/[→←‹›]/g, c => FLIP[c]);
  function lookup(text) {
    const p = parse(text);
    const ar = p && AR[p.key];
    return ar == null ? null : flip(p.pre) + ar.replace(/\{(\d+)\}/g, (_, i) => p.vals[i] ?? '') + flip(p.suf);
  }
  // If a whole text isn't in the dictionary, try its pieces:
  //   "Mon 16: Sleep & Your Skin (locked)"  →  "Mon 16" + ": " + "Sleep & Your Skin" + " (locked)"
  // Used only when EVERY English piece has a translation, so nothing comes out half-translated.
  const SEP = /(\s·\s|:\s|\s—\s|\s–\s)/;
  function translate(text) {
    const whole = lookup(text);
    if (whole != null) return whole;
    const p = parse(text);
    if (!p) return null;
    const core = text.slice(p.pre.length, text.length - p.suf.length);
    const locked = core.match(/^(.*\S)\s+\(locked\)$/);
    const inner = locked ? locked[1] : core;
    const parts = inner.split(SEP);
    if (locked || parts.length > 1) {
      const out = parts.map((x, i) => (i % 2 || !/[A-Za-z]/.test(x) ? x : lookup(x)));
      if (out.every(x => x != null)) return flip(p.pre) + out.join('') + (locked ? ' (مقفل)' : '') + flip(p.suf);
    }
    if (collecting) note(p.key, text);
    return null;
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
    if (!v || done.get(node) === v) return;
    const parent = node.parentElement;
    if (!parent || SKIP.has(parent.tagName) || skipped(parent)) return;
    if (parent.isContentEditable) return;
    // An arrow on its own ("→" next to a word in another element) points the other way in Arabic.
    if (!/[A-Za-z]/.test(v)) {
      if (isAr && /[→←‹›]/.test(v) && !/[\p{L}\d]/u.test(v)) { const f = flip(v); done.set(node, f); node.nodeValue = f; }
      return;
    }
    const out = isAr ? translate(v) : (collecting ? (translate(v), null) : null);
    if (out != null && out !== v) { done.set(node, out); node.nodeValue = out; } else done.set(node, v);
  }

  /* A sentence with a bold or coloured word inside it ("It finds <b>your</b> patterns")
     is translated as ONE sentence, because Arabic word order is different.
     Only bold / italic / underline / highlight tags count — never links, buttons,
     inputs, spans or line breaks. The bold styling is dropped in Arabic so the
     sentence reads correctly. */
  const INLINE = new Set(['B', 'STRONG', 'EM', 'I', 'U', 'MARK']);   // spans and line breaks are left as they are (they're usually a separate line or colour)
  const blockDone = new WeakMap();
  function doBlock(el) {
    if (!(isAr || collecting) || skipped(el) || el.isContentEditable || blockDone.get(el) === el.textContent) return;
    let words = 0, parts = 0;
    for (const c of el.childNodes) {
      if (c.nodeType === 3) { if (/[A-Za-z]/.test(c.nodeValue)) { words++; parts++; } continue; }
      if (c.nodeType !== 1) continue;
      if (!INLINE.has(c.tagName) || c.id || Object.keys(c.dataset).some(k => !k.startsWith('i18n')) || c.querySelector('*:not(br)') ||
          /\b(ks-ico|hidden|sr-only)\b/.test(c.getAttribute('class') || '')) return;
      if (/[A-Za-z]/.test(c.textContent)) { words++; parts++; }
    }
    if (words < 2 || parts < 2) return;
    const text = el.textContent;
    const out = lookup(text);
    if (out == null) { if (collecting) note(parse(text)?.key || text, text); return; }
    if (!isAr) return;
    el.textContent = out;
    blockDone.set(el, out);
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
    doBlock(rootNode);
    const tw = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n;
    while ((n = tw.nextNode())) { if (n.nodeType === 3) doText(n); else { doAttrs(n); doBlock(n); } }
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
      // One font for everything in Arabic (it has matching English letters and numbers too), so lines look even
      'html[dir=rtl] body, html[dir=rtl] .font-sans, html[dir=rtl] button, html[dir=rtl] input, html[dir=rtl] select, html[dir=rtl] textarea{font-family:"IBM Plex Sans Arabic","Plus Jakarta Sans",system-ui,sans-serif}',
      'html[dir=rtl] *{letter-spacing:0!important}',                       // spacing breaks joined Arabic letters
      'html[dir=rtl] .uppercase{text-transform:none}',                    // e.g. "KINDSKIN" inside an Arabic label
      'html[dir=rtl] .leading-none{line-height:1.25}html[dir=rtl] .leading-tight{line-height:1.4}html[dir=rtl] .leading-snug{line-height:1.5}',   // room for Arabic letters
      // Left/right layout is handled by start/end classes (ms-, pe-, text-start…) in the HTML, which flip by themselves.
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
    // js/ks-icons.js splits translated text around icons; the new pieces are already done.
    markDone: node => { if (node && node.nodeType === 3) done.set(node, node.nodeValue); },
    rescan: () => walk(document.documentElement)
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
