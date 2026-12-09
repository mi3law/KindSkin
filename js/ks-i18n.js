/* ════════════════════════════════════════════════════════════
   KindSkin · Languages (English / العربية / Français)  js/ks-i18n.js
   ────────────────────────────────────────────────────────────
   How it works (no need to change the rest of the code):
     • The site is written in English.
     • In Arabic or French mode this file watches the page and swaps
       every English text it sees for its translation from the
       dictionary: js/ks-i18n-ar.js (window.KINDSKIN_AR) or
       js/ks-i18n-fr.js (window.KINDSKIN_FR). Each page only downloads
       the dictionary of the language that's chosen.
     • To add a language: copy js/ks-i18n-fr.js, translate the right-hand
       side, add it to LANGS below, and load it in index.html and app.html
       the same way as the French file.
     • Numbers and dates inside a sentence are handled for you:
       "Step 2 of 4" is looked up as "Step {0} of {1}".
     • Emojis and arrows around a text are kept (arrows are flipped).
     • Arabic: the page turns right-to-left and uses an Arabic font.
     • Anything typed by the user (notes, event names) is left as is.

   To add or fix a translation: open js/ks-i18n-ar.js (or -fr.js) and
   edit the right-hand side. Keys are the English text with
   numbers replaced by {0}, {1}…

   Load order: ks-i18n-ar.js, then this file, at the very top of <body>.
   The chosen language is saved in localStorage ("kindSkinLang").
   Language buttons: <button data-set-lang="fr">Français</button> anywhere on the page.
   ════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';
  const STORE = 'kindSkinLang';
  // Every language KindSkin speaks. locale = how dates and months are written.
  const LANGS = {
    en: { name: 'English',  locale: undefined },
    ar: { name: 'العربية',  locale: 'ar-KW-u-nu-latn', rtl: true, locked: ' (مقفل)' },   // Arabic month/day names, 0–9 digits
    fr: { name: 'Français', locale: 'fr-FR', locked: ' (verrouillé)' }
  };
  let lang = 'en';
  try { const saved = localStorage.getItem(STORE); if (LANGS[saved]) lang = saved; } catch { /* storage blocked */ }
  const isAr = lang === 'ar';
  const translating = lang !== 'en';
  // The dictionary in use. (In English the Arabic one is used only to list missing text — see startCollect.)
  const AR = (lang === 'fr' ? root.KINDSKIN_FR : root.KINDSKIN_AR) || {};
  const locale = LANGS[lang].locale;

  function setLang(l) {
    try { localStorage.setItem(STORE, LANGS[l] ? l : 'en'); } catch { /* ignore */ }
    location.reload();
  }

  /* ── Turning a piece of text into a dictionary key ──
     "✍️ Step 2 of 4 →"  →  prefix "✍️ ", key "Step {0} of {1}", suffix " →", values ["2","4"]
     Numbers and runs of Arabic letters (from Arabic dates) become {0}, {1}… */
  const TOKEN_AR = /\d+(?:[.,:]\d+)*|[؀-ۿ](?:[؀-ۿ\s،]*[؀-ۿ])?/g;
  // French dates are written with words ("8 décembre", "lun. 7"), so a run of day/month words and
  // numbers counts as ONE value: "Today · 8 décembre" is looked up as "Today · {0}".
  const FR_DATE = '(?<!\\p{L})(?:lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre|' +
    '(?:lun|mar|mer|jeu|ven|sam|dim|janv|févr|avr|juil|sept|oct|nov|déc)\\.)(?!\\p{L})';
  const NUM = '\\d+(?:[.,:]\\d+)*';
  const TOKEN = lang === 'fr' ? new RegExp(`(?:${FR_DATE}|${NUM})(?:[\\s,]+(?:${FR_DATE}|${NUM}))*`, 'gu') : TOKEN_AR;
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
  const flip = s => (isAr ? s.replace(/[→←‹›]/g, c => FLIP[c]) : s);   // arrows point the other way only right-to-left
  function lookup(text) {
    const p = parse(text);
    if (!p) return null;
    const ar = AR[p.key];
    if (ar != null) return flip(p.pre) + ar.replace(/\{(\d+)\}/g, (_, i) => p.vals[i] ?? '') + flip(p.suf);
    const fill = fillIn(text.slice(p.pre.length, text.length - p.suf.length));
    return fill == null ? null : flip(p.pre) + fill + flip(p.suf);
  }

  /* ── Sentences with a changing WORD in them ──
     "No big storms on the radar tomorrow." matches the dictionary key
     "No big storms on the radar {0}." — the word in the gap is translated too
     ("tomorrow" → "غدًا"). A gap that can't be translated (like an event name
     someone typed) is only allowed in long sentences, so short labels never
     come out half English. */
  let gaps = null;
  const fillCache = new Map();
  const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  function gapPatterns() {
    if (gaps) return gaps;
    gaps = [];
    for (const k of Object.keys(AR)) {
      if (!/\{\d+\}/.test(k) || /\}\{/.test(k)) continue;
      const literal = k.replace(/\{\d+\}/g, '');
      if (literal.replace(/[^A-Za-z]/g, '').length < 6) continue;   // "{0} KD" etc. are too loose to match against
      const order = (k.match(/\{\d+\}/g) || []).map(x => Number(x.slice(1, -1)));
      const re = new RegExp('^' + k.split(/(\{\d+\})/).map(x => (/^\{\d+\}$/.test(x) ? '(.+?)' : escapeRe(x))).join('') + '$');
      gaps.push({ re, order, ar: AR[k], long: literal.length >= 25, size: literal.length });
    }
    gaps.sort((a, b) => b.size - a.size);   // most specific first
    return gaps;
  }
  function fillIn(core) {
    const text = core.replace(/\s+/g, ' ').trim();
    if (!/[A-Za-z]/.test(text) || text.length > 600) return null;
    if (fillCache.has(text)) return fillCache.get(text);
    let result = null;
    for (const g of gapPatterns()) {
      const m = text.match(g.re);
      if (!m) continue;
      const vals = [];
      let ok = true;
      g.order.forEach((n, i) => {
        const v = m[i + 1];
        if (!/[A-Za-z]/.test(v)) { vals[n] = v; return; }
        const p = parse(v), exact = p && AR[p.key];
        if (exact != null) vals[n] = p.pre + exact.replace(/\{(\d+)\}/g, (_, j) => p.vals[j] ?? '') + p.suf;
        else if (g.long) vals[n] = v;
        else ok = false;
      });
      if (!ok) continue;
      result = g.ar.replace(/\{(\d+)\}/g, (_, i) => vals[i] ?? '');
      break;
    }
    fillCache.set(text, result);
    return result;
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
      if (out.every(x => x != null)) return flip(p.pre) + out.join('') + (locked ? LANGS[lang].locked || ' (locked)' : '') + flip(p.suf);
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
    const out = translating ? translate(v) : (collecting ? (translate(v), null) : null);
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
    if (!(translating || collecting) || skipped(el) || el.isContentEditable || blockDone.get(el) === el.textContent) return;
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
    if (!translating) return;
    el.textContent = out;
    blockDone.set(el, out);
  }
  function doAttrs(el) {
    if (skipped(el)) return;
    for (const a of ATTRS) {
      const v = el.getAttribute && el.getAttribute(a);
      if (!v || el.dataset['i18n' + a.replace(/-./g, m => m[1].toUpperCase())] === v) continue;
      const out = translating ? translate(v) : (collecting ? (translate(v), null) : null);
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
  if (lang === 'fr') document.documentElement.lang = 'fr';
  if (translating) start();

  /* ── Language buttons: <button data-set-lang="fr">Français</button>, or a <select data-lang-select> ── */
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-set-lang]');
    if (b && b.dataset.setLang !== lang) setLang(b.dataset.setLang);
  });
  document.addEventListener('change', e => { if (e.target.matches('[data-lang-select]')) setLang(e.target.value); });
  // Mark the language in use (aria-pressed on buttons, the chosen option in a select)
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-set-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.setLang === lang)));
    document.querySelectorAll('[data-lang-select]').forEach(s => { s.value = lang; });
  });

  root.KindSkinI18n = {
    lang, isAr, locale, setLang, translate, LANGS, translating,
    // For building the dictionary: KindSkinI18n.startCollect(), use the site, then KindSkinI18n.missing()
    startCollect() { collecting = true; done = new WeakMap(); start(); walk(document.documentElement); },
    missing: () => Object.fromEntries(missing),
    // js/ks-icons.js splits translated text around icons; the new pieces are already done.
    markDone: node => { if (node && node.nodeType === 3) done.set(node, node.nodeValue); },
    rescan: () => walk(document.documentElement)
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
