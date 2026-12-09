// Builds css/dark.css: the colours KindSkin uses in DARK MODE.
//
// Why a tool? The app is painted with hundreds of small colour classes (bg-white, text-slate-700,
// from-pink-100…). Instead of adding a dark version to each one by hand, this script reads
// every colour class in app.html, index.html and js/, and writes a dark twin for it:
//   light backgrounds → dark, slightly coloured backgrounds
//   dark text         → light text
//   soft borders      → faint borders
// The rules only switch on when <html> has the class "dark" (set by the 🌙 button in the menu).
//
//   node tools/build-dark-css.mjs        → writes css/dark.css
//
// Run it again after adding new colour classes. Hand-made dark colours (page background, cards
// with a coloured top edge, pop-ups…) live at the bottom of this file in HAND_MADE.

import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const files = ['app.html', 'index.html', ...readdirSync(path.join(ROOT, 'js')).filter(f => f.endsWith('.js')).map(f => 'js/' + f)];
const source = files.map(f => readFileSync(path.join(ROOT, f), 'utf8')).join('\n');

/* ── Tailwind's colours (only the ones KindSkin uses) ── */
const P = {
  slate:   ['#f8fafc', '#f1f5f9', '#e2e8f0', '#cbd5e1', '#94a3b8', '#64748b', '#475569', '#334155', '#1e293b', '#0f172a'],
  sky:     ['#f0f9ff', '#e0f2fe', '#bae6fd', '#7dd3fc', '#38bdf8', '#0ea5e9', '#0284c7', '#0369a1', '#075985', '#0c4a6e'],
  pink:    ['#fdf2f8', '#fce7f3', '#fbcfe8', '#f9a8d4', '#f472b6', '#ec4899', '#db2777', '#be185d', '#9d174d', '#831843'],
  violet:  ['#f5f3ff', '#ede9fe', '#ddd6fe', '#c4b5fd', '#a78bfa', '#8b5cf6', '#7c3aed', '#6d28d9', '#5b21b6', '#4c1d95'],
  purple:  ['#faf5ff', '#f3e8ff', '#e9d5ff', '#d8b4fe', '#c084fc', '#a855f7', '#9333ea', '#7e22ce', '#6b21a8', '#581c87'],
  amber:   ['#fffbeb', '#fef3c7', '#fde68a', '#fcd34d', '#fbbf24', '#f59e0b', '#d97706', '#b45309', '#92400e', '#78350f'],
  rose:    ['#fff1f2', '#ffe4e6', '#fecdd3', '#fda4af', '#fb7185', '#f43f5e', '#e11d48', '#be123c', '#9f1239', '#881337'],
  emerald: ['#ecfdf5', '#d1fae5', '#a7f3d0', '#6ee7b7', '#34d399', '#10b981', '#059669', '#047857', '#065f46', '#064e3b'],
  green:   ['#f0fdf4', '#dcfce7', '#bbf7d0', '#86efac', '#4ade80', '#22c55e', '#16a34a', '#15803d', '#166534', '#14532d'],
  orange:  ['#fff7ed', '#ffedd5', '#fed7aa', '#fdba74', '#fb923c', '#f97316', '#ea580c', '#c2410c', '#9a3412', '#7c2d12'],
  fuchsia: ['#fdf4ff', '#fae8ff', '#f5d0fe', '#f0abfc', '#e879f9', '#d946ef', '#c026d3', '#a21caf', '#86198f', '#701a75'],
  indigo:  ['#eef2ff', '#e0e7ff', '#c7d2fe', '#a5b4fc', '#818cf8', '#6366f1', '#4f46e5', '#4338ca', '#3730a3', '#312e81'],
  cyan:    ['#ecfeff', '#cffafe', '#a5f3fc', '#67e8f9', '#22d3ee', '#06b6d4', '#0891b2', '#0e7490', '#155e75', '#164e63'],
  teal:    ['#f0fdfa', '#ccfbf1', '#99f6e4', '#5eead4', '#2dd4bf', '#14b8a6', '#0d9488', '#0f766e', '#115e59', '#134e4a'],
  yellow:  ['#fefce8', '#fef9c3', '#fef08a', '#fde047', '#facc15', '#eab308', '#ca8a04', '#a16207', '#854d0e', '#713f12'],
  lime:    ['#f7fee7', '#ecfccb', '#d9f99d', '#bef264', '#a3e635', '#84cc16', '#65a30d', '#4d7c0f', '#3f6212', '#365314'],
  red:     ['#fef2f2', '#fee2e2', '#fecaca', '#fca5a5', '#f87171', '#ef4444', '#dc2626', '#b91c1c', '#991b1b', '#7f1d1d']
};
const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900];
const hex = (c, s) => P[c][SHADES.indexOf(s)];
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(',');
const rgba = (h, a) => `rgba(${rgb(h)},${+a.toFixed(3)})`;

/* ── Dark-mode surfaces ── */
const CARD = '#221d2d';      // what "white" becomes
const PAGE = '#15121c';      // the page behind everything
const TEXT = { 900: '#f6f4fb', 800: '#ece9f3', 700: '#dcd8e6', 600: '#c4bfd1', 500: '#a7a1b7', 400: '#8e889f', 300: '#6d677f', 200: '#4c465b', 100: '#3a3547', 50: '#2c2838' };

// One colour class → its dark value (null = leave as it is). a = opacity from "/85" (0–1).
function darkValue(kind, color, shade, a) {
  if (color === 'white') {
    if (kind === 'text') return null;
    if (kind === 'border' || kind === 'ring') return rgba('#ffffff', 0.08 * a);
    return rgba(CARD, a);
  }
  if (color === 'blush' || color === 'petal') return kind === 'text' ? null : rgba(color === 'blush' ? '#1d1826' : '#2a2032', a);
  if (color === 'black' || !P[color]) return null;
  if (color === 'slate') {
    if (kind === 'text') return shade >= 300 ? TEXT[shade] : null;
    if (kind === 'bg' || kind === 'grad') return shade <= 200 ? rgba(['#1b1724', '#2a2536', '#383246'][SHADES.indexOf(shade)], a)
      : shade >= 800 ? rgba('#3b3450', a) : null;
    if (kind === 'border' || kind === 'ring') return shade <= 300 ? rgba('#ffffff', [0.06, 0.08, 0.1, 0.16][SHADES.indexOf(shade)] * a) : null;
  }
  const base = hex(color, 500);
  if (kind === 'text') return shade >= 700 ? hex(color, 200) : shade === 600 ? hex(color, 300) : shade === 500 ? hex(color, 400) : null;
  if (kind === 'bg' || kind === 'grad') return shade <= 300 ? rgba(base, [0.1, 0.16, 0.26, 0.38][SHADES.indexOf(shade)] * a) : null;
  if (kind === 'border' || kind === 'ring') return shade <= 300 ? rgba(base, [0.22, 0.28, 0.36, 0.5][SHADES.indexOf(shade)] * a) : null;
  return null;
}

// CSS for one class. pseudo = ':hover' etc.
function rule(selector, util, color, shade, a) {
  const kind = util === 'bg' ? 'bg' : util === 'text' ? 'text' : util === 'border' ? 'border' : util === 'ring' ? 'ring' : 'grad';
  const v = darkValue(kind, color, shade, a);
  if (!v) return null;
  switch (util) {
    case 'bg': return `${selector}{background-color:${v}}`;
    case 'text': return `${selector}{color:${v}}`;
    case 'border': return `${selector}{border-color:${v}}`;
    case 'ring': return `${selector}{--tw-ring-color:${v}}`;
    case 'from': return `${selector}{--tw-gradient-from:${v} var(--tw-gradient-from-position);--tw-gradient-to:${rgba('#000000', 0)} var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from),var(--tw-gradient-to)}`;
    case 'via': return `${selector}{--tw-gradient-to:${rgba('#000000', 0)} var(--tw-gradient-to-position);--tw-gradient-stops:var(--tw-gradient-from),${v} var(--tw-gradient-via-position),var(--tw-gradient-to)}`;
    case 'to': return `${selector}{--tw-gradient-to:${v} var(--tw-gradient-to-position)}`;
  }
  return null;
}

const COLORS = ['white', 'blush', 'petal', ...Object.keys(P)].join('|');
const UTIL = /^(bg|text|border|ring|from|via|to)-([a-z]+)(?:-(\d{2,3}))?(?:\/(\d{1,3}))?$/;
const esc = s => s.replace(/[^a-zA-Z0-9_-]/g, c => '\\' + c);
const VARIANTS = {   // variant prefix → how to build the selector
  '': s => s, 'hover:': s => s + ':hover', 'focus:': s => s + ':focus', 'focus-visible:': s => s + ':focus-visible', 'active:': s => s + ':active',
  'group-hover:': s => `.group:hover ${s}`, 'has-[:checked]:': s => s + ':has(:checked)', 'disabled:': s => s + ':disabled'
};
const MEDIA = { 'sm:': '(min-width:640px)', 'md:': '(min-width:768px)', 'lg:': '(min-width:1024px)', 'xl:': '(min-width:1280px)' };

function parseClass(cls) {
  let rest = cls, media = '', variant = '';
  for (const m of Object.keys(MEDIA)) if (rest.startsWith(m)) { media = m; rest = rest.slice(m.length); break; }
  for (const v of Object.keys(VARIANTS)) if (v && rest.startsWith(v)) { variant = v; rest = rest.slice(v.length); break; }
  const m = rest.match(UTIL);
  if (!m || !new RegExp(`^(${COLORS})$`).test(m[2])) return null;
  const shade = m[3] ? Number(m[3]) : null;
  if (P[m[2]] && !SHADES.includes(shade)) return null;
  return { media, variant, util: m[1], color: m[2], shade, a: m[4] ? Number(m[4]) / 100 : 1 };
}

const out = { from: [], via: [], to: [], other: [] };
const add = (p, selector) => {
  const r = rule(selector, p.util, p.color, p.shade, p.a);
  if (!r) return;
  const css = p.media ? `@media ${MEDIA[p.media]}{${r}}` : r;
  (out[p.util] || out.other).push(css);
};

// 1. Every colour class written in the pages and scripts
const seen = new Set();
for (const token of source.match(/[a-z0-9:\-\[\]\/]+/g) || []) {
  if (seen.has(token)) continue;
  seen.add(token);
  const p = parseClass(token);
  if (p) add(p, VARIANTS[p.variant](`html.dark .${esc(token)}`));
}

// 2. Classes made with @apply in the pages' <style type="text/tailwindcss"> (.card, .chip, .choice…)
for (const block of source.match(/<style type="text\/tailwindcss">[\s\S]*?<\/style>/g) || []) {
  for (const [, sel, list] of block.matchAll(/([^{}\n]+)\{\s*@apply\s+([^;]+);/g)) {
    const selectors = sel.trim().split(/\s*,\s*/);
    for (const cls of list.trim().split(/\s+/)) {
      const p = parseClass(cls);
      if (!p) continue;
      add(p, selectors.map(s => VARIANTS[p.variant](`html.dark ${s}`)).join(','));
    }
  }
}

const HAND_MADE = `
/* ── Hand-made dark colours (things the tool can't read) ── */
html.dark{color-scheme:dark}
html.dark body{--bg1:#2a1830;--bg2:#1d1838;--bg3:#132235;background-color:${PAGE};color:${TEXT[800]}}
html.dark body[data-tab="patterns"]{--bg1:#221a3a;--bg2:#13263a;--bg3:#2a1830}
html.dark body[data-tab="report"]{--bg1:#132538;--bg2:#12291f;--bg3:#2a1830}
html.dark body[data-tab="cdlqi"]{--bg1:#241a3a;--bg2:#2a1830;--bg3:#132538}
html.dark body[data-tab="lessons"]{--bg1:#12291f;--bg2:#141f38;--bg3:#2b2214}
html.dark body{background:radial-gradient(55rem 38rem at 105% -8%,var(--bg1),transparent 62%),radial-gradient(45rem 36rem at -12% 28%,var(--bg2),transparent 62%),radial-gradient(60rem 42rem at 55% 112%,var(--bg3),transparent 62%),${PAGE};background-attachment:fixed}
html.dark .shadow-soft,html.dark .card{box-shadow:0 1px 2px rgba(0,0,0,.3),0 10px 30px -14px rgba(0,0,0,.6)}
html.dark .hero-stat{background:rgba(34,29,45,.7);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08)}
html.dark .qstack>*+*{border-top-color:rgba(255,255,255,.1)}
html.dark .card[data-accent],html.dark #reportBody>.card{border-color:rgba(255,255,255,.08);box-shadow:inset 0 3px 0 var(--edge,#be185d),0 10px 30px -18px rgba(0,0,0,.6)}
html.dark [data-accent="pink"],html.dark #reportBody>.card:nth-child(5n+1){--tint:#2c1d2b;--tint2:${CARD}}
html.dark [data-accent="sky"],html.dark #reportBody>.card:nth-child(5n+2){--tint:#1a2536;--tint2:${CARD}}
html.dark [data-accent="violet"],html.dark #reportBody>.card:nth-child(5n+3){--tint:#251e3a;--tint2:${CARD}}
html.dark [data-accent="amber"],html.dark #reportBody>.card:nth-child(5n+4){--tint:#2b2418;--tint2:${CARD}}
html.dark [data-accent="mint"],html.dark #reportBody>.card:nth-child(5n+5){--tint:#18291f;--tint2:${CARD}}
html.dark .report-group[data-tone="violet"]{--gTint:#251e3a;--gTint2:${CARD};--gEdge:rgba(139,92,246,.3)}
html.dark .report-group[data-tone="pink"]{--gTint:#2c1d2b;--gTint2:${CARD};--gEdge:rgba(236,72,153,.3)}
html.dark .report-group[data-tone="amber"]{--gTint:#2b2418;--gTint2:${CARD};--gEdge:rgba(245,158,11,.3)}
html.dark .report-group[data-tone="rose"]{--gTint:#2c1c22;--gTint2:${CARD};--gEdge:rgba(244,63,94,.3)}
html.dark .report-group[data-tone="mint"]{--gTint:#18291f;--gTint2:${CARD};--gEdge:rgba(16,185,129,.3)}
html.dark .menu-item{color:${TEXT[700]}}
html.dark .menu-item:hover,html.dark .menu-item:focus-visible{background:rgba(236,72,153,.14);color:${TEXT[900]}}
html.dark #modal.modal-full #modalPanel{background:${CARD}}
html.dark #formCard.ci-full{background:linear-gradient(180deg,#2c1d2b 0,${CARD} 340px,${CARD} 100%)}
html.dark .checkin-card{box-shadow:inset 0 3px 0 #db2777,0 0 0 1px rgba(236,72,153,.3),0 18px 40px -24px rgba(0,0,0,.6)!important}
html.dark .chip[aria-pressed="true"]::after,html.dark .chip[aria-checked="true"]::after{box-shadow:0 0 0 2px ${CARD}}
html.dark .zone{fill:#3a2433;stroke:#7a3b5e}
html.dark .zone[data-action]:hover{fill:#4a2a40}
html.dark .zone[aria-pressed="true"]{fill:#0ea5e9;stroke:#7dd3fc}
html.dark .ks-range{background:linear-gradient(90deg,var(--c1),var(--c2)) no-repeat,#3a2b3c;background-size:var(--fill) 100%,100% 100%}
html.dark .ks-range::-webkit-slider-thumb{background:${CARD}}
html.dark .ks-range::-moz-range-thumb{background:${CARD}}
html.dark .tab-btn[aria-selected="true"]{background:#f4effa;color:#1a1523}
html.dark .shadow-sky-100,html.dark .shadow-pink-100,html.dark .shadow-violet-100{--tw-shadow-color:rgba(0,0,0,.4)}
html.dark .ring-offset-2{--tw-ring-offset-color:${CARD}}
html.dark input,html.dark select,html.dark textarea{color-scheme:dark}
html.dark #splash{background:radial-gradient(40rem 30rem at 50% 40%,#2c1d2b 0%,#1d1826 45%,${PAGE} 100%)}
html.dark .splash-name{color:#fbcfe8}
/* home page (index.html) "See it in action" demo */
html.dark .pv-pill{border-color:rgba(255,255,255,.1);background:${CARD};color:${TEXT[500]}}
html.dark .pv-pill:hover{background:#2a2536}
html.dark .pv-pill.is-on{border-color:rgba(236,72,153,.45);background:#2c1d2b;color:${TEXT[900]}}
html.dark .pv-pill.is-on .pv-bar{background:rgba(236,72,153,.2)}
html.dark .pv-opt.is-sel{border-color:#38bdf8;background:rgba(14,165,233,.16);color:#bae6fd;box-shadow:0 0 0 3px rgba(14,165,233,.2)}
html.dark .pv-good.is-sel{border-color:#34d399;background:rgba(16,185,129,.16);color:#a7f3d0;box-shadow:0 0 0 3px rgba(16,185,129,.2)}
html.dark .pv-typing i{background:#5a546b}
html.dark .ks-strip .ks-ink{fill:#e2e8f0}
`;

const css = `/* Generated by tools/build-dark-css.mjs — don't edit by hand, run the tool again. */\n`
  + [...new Set(out.other)].join('\n') + '\n' + [...new Set(out.from)].join('\n') + '\n'
  + [...new Set(out.via)].join('\n') + '\n' + [...new Set(out.to)].join('\n') + '\n' + HAND_MADE;
writeFileSync(path.join(ROOT, 'css', 'dark.css'), css);
console.log(`Built css/dark.css (${css.split('\n').length} rules)`);
