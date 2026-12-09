/* ════════════════════════════════════════════════════════════
   KindSkin · Kumi's wardrobe                         js/ks-wardrobe.js
   ────────────────────────────────────────────────────────────
   Every month has its own outfit for Kumi (October = a fall beret 🍂).
     • The monthly recap (js/ks-recap.js) is themed for that month,
       and Kumi wears that month's outfit in it.
     • After the recap of a FINISHED month, you can claim the outfit.
     • In "Kumi's wardrobe" (app menu) you dress Kumi with what you
       have claimed: one hat, one face item and one neck/hair item.
     • Kumi then wears it everywhere in the app (js/ks-illustrations.js
       asks this file what she's wearing).

   Saved in localStorage "kindSkinWardrobe" = { owned: ['oct', …], worn: ['oct'] }
   (it's synced to the account with everything else).

   To add or change an outfit: edit OUTFITS below. The drawing uses
   Kumi's own measuring tape: X(0) is her middle, Y(-30) the top of her
   head, Y(1) her eyes, Y(31) her feet. S(n) scales a size.
   ════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  const STORE = 'kindSkinWardrobe';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const heart = (x, y, s, fill) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -3 C-3 -8 -10 -6 -9 0 C-8 4 0 9 0 9 C0 9 8 4 9 0 C10 -6 3 -8 0 -3 Z" fill="${fill}"/>`;
  const flower = (x, y, r, petal, middle = '#FDE68A') => [0, 72, 144, 216, 288].map(a => {
    const t = a * Math.PI / 180;
    return `<circle cx="${(x + Math.cos(t) * r).toFixed(1)}" cy="${(y + Math.sin(t) * r).toFixed(1)}" r="${(r * 0.85).toFixed(1)}" fill="${petal}"/>`;
  }).join('') + `<circle cx="${x}" cy="${y}" r="${(r * 0.7).toFixed(1)}" fill="${middle}"/>`;

  /* ── The 12 outfits ── layer: head (hats, hides the sprout and bow) · face · neck · hair */
  const OUTFITS = [
    { id: 'jan', month: 1, name: 'Snowy beanie', emoji: '❄️', layer: 'head', season: 'Winter',
      bg: 'linear-gradient(160deg,#E0F2FE,#F1F5F9 55%,#EDE9FE)', floats: '❄️',
      draw: ({ X, Y, S }) => `
        <path d="M${X(-31)} ${Y(-12)} C${X(-31)} ${Y(-46)} ${X(31)} ${Y(-46)} ${X(31)} ${Y(-12)} Z" fill="#7DD3FC"/>
        <path d="M${X(-14)} ${Y(-34)} v${S(18)} M${X(0)} ${Y(-38)} v${S(22)} M${X(14)} ${Y(-34)} v${S(18)}" stroke="#BAE6FD" stroke-width="${S(3)}" stroke-linecap="round"/>
        <rect x="${X(-33)}" y="${Y(-18)}" width="${S(66)}" height="${S(9)}" rx="${S(4.5)}" fill="#38BDF8"/>
        <circle cx="${X(0)}" cy="${Y(-42)}" r="${S(7)}" fill="#fff"/><circle cx="${X(-2)}" cy="${Y(-44)}" r="${S(2.5)}" fill="#E0F2FE"/>` },
    { id: 'feb', month: 2, name: 'Heart headband', emoji: '💘', layer: 'head', season: 'Love month',
      bg: 'linear-gradient(160deg,#FFE4E6,#FCE7F3 55%,#FAE8FF)', floats: '💗',
      draw: ({ X, Y, S }) => `
        <path d="M${X(-31)} ${Y(-10)} C${X(-30)} ${Y(-36)} ${X(30)} ${Y(-36)} ${X(31)} ${Y(-10)}" stroke="#F472B6" stroke-width="${S(4)}" fill="none" stroke-linecap="round"/>
        <path d="M${X(-11)} ${Y(-27)} q${S(-3)} ${S(-6)} ${S(-4)} ${S(-12)} M${X(11)} ${Y(-27)} q${S(3)} ${S(-6)} ${S(4)} ${S(-12)}" stroke="#F472B6" stroke-width="${S(2)}" fill="none" stroke-linecap="round"/>
        ${heart(X(-15), Y(-42), S(0.9), '#FB7185')}${heart(X(15), Y(-42), S(0.9), '#F43F5E')}` },
    { id: 'mar', month: 3, name: 'Flower crown', emoji: '🌷', layer: 'head', season: 'Spring',
      bg: 'linear-gradient(160deg,#FCE7F3,#DCFCE7 60%,#FEF9C3)', floats: '🌸',
      draw: ({ X, Y, S }) => `
        <path d="M${X(-28)} ${Y(-18)} C${X(-20)} ${Y(-32)} ${X(20)} ${Y(-32)} ${X(28)} ${Y(-18)}" stroke="#34D399" stroke-width="${S(3)}" fill="none" stroke-linecap="round"/>
        ${[[-24, -21, '#F9A8D4'], [-12, -28, '#C4B5FD'], [0, -30, '#FDA4AF'], [12, -28, '#FDE68A'], [24, -21, '#F9A8D4']]
          .map(([x, y, c]) => flower(+X(x), +Y(y), +S(3.4), c, c === '#FDE68A' ? '#FB923C' : '#FDE68A')).join('')}` },
    { id: 'apr', month: 4, name: 'Rain hat', emoji: '☔', layer: 'head', season: 'Rainy days',
      bg: 'linear-gradient(160deg,#E0F2FE,#FEF9C3)', floats: '💧',
      draw: ({ X, Y, S }) => `
        <path d="M${X(-22)} ${Y(-18)} C${X(-22)} ${Y(-44)} ${X(22)} ${Y(-44)} ${X(22)} ${Y(-18)} Z" fill="#FCD34D"/>
        <path d="M${X(-40)} ${Y(-14)} Q${X(0)} ${Y(-28)} ${X(40)} ${Y(-14)} Q${X(0)} ${Y(-8)} ${X(-40)} ${Y(-14)} Z" fill="#FBBF24"/>
        <path d="M${X(-12)} ${Y(-38)} q${S(4)} ${S(-3)} ${S(8)} ${S(-2)}" stroke="#fff" stroke-width="${S(2.4)}" fill="none" stroke-linecap="round" opacity=".7"/>` },
    { id: 'may', month: 5, name: 'Sun hat', emoji: '🌼', layer: 'head', season: 'Sunny days',
      bg: 'linear-gradient(160deg,#FEF9C3,#DCFCE7)', floats: '🌼',
      draw: ({ X, Y, S }) => `
        <ellipse cx="${X(0)}" cy="${Y(-17)}" rx="${S(48)}" ry="${S(10)}" fill="#FDE68A"/>
        <path d="M${X(-22)} ${Y(-18)} C${X(-22)} ${Y(-42)} ${X(22)} ${Y(-42)} ${X(22)} ${Y(-18)} Z" fill="#FCD34D"/>
        <path d="M${X(-22)} ${Y(-22)} Q${X(0)} ${Y(-18)} ${X(22)} ${Y(-22)} L${X(22)} ${Y(-18)} Q${X(0)} ${Y(-14)} ${X(-22)} ${Y(-18)} Z" fill="#F472B6"/>
        ${flower(+X(14), +Y(-24), +S(3.2), '#fff', '#FBBF24')}` },
    { id: 'jun', month: 6, name: 'Heart sunglasses', emoji: '😎', layer: 'face', season: 'Summer',
      bg: 'linear-gradient(160deg,#FFEDD5,#FCE7F3)', floats: '☀️',
      draw: ({ X, Y, S }) => `
        <path d="M${X(-4)} ${Y(-1)} q${S(4)} ${S(-3)} ${S(8)} 0" stroke="#3B3355" stroke-width="${S(1.8)}" fill="none"/>
        <path d="M${X(-21)} ${Y(-2)} l${S(-11)} ${S(-3)} M${X(21)} ${Y(-2)} l${S(11)} ${S(-3)}" stroke="#3B3355" stroke-width="${S(1.8)}" stroke-linecap="round"/>
        ${heart(X(-11), Y(0), S(1.3), '#F43F5E')}${heart(X(11), Y(0), S(1.3), '#F43F5E')}
        <path d="M${X(-15)} ${Y(-3)} l${S(3)} ${S(-2)} M${X(7)} ${Y(-3)} l${S(3)} ${S(-2)}" stroke="#fff" stroke-width="${S(1.6)}" stroke-linecap="round" opacity=".8"/>` },
    { id: 'jul', month: 7, name: 'Starfish clip', emoji: '🐚', layer: 'hair', season: 'Beach days',
      bg: 'linear-gradient(160deg,#CFFAFE,#FEF3C7)', floats: '🌊',
      draw: ({ X, Y, S }) => {
        const cx = +X(-19), cy = +Y(-22), r1 = +S(8), r2 = +S(3.4);
        const pts = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r2 : r1; return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`; });
        return `<polygon points="${pts.join(' ')}" fill="#FB923C" stroke="#F97316" stroke-width="${S(1)}" stroke-linejoin="round"/>
          <circle cx="${cx}" cy="${cy}" r="${S(1.2)}" fill="#FED7AA"/>`;
      } },
    { id: 'aug', month: 8, name: 'Watermelon bucket hat', emoji: '🍉', layer: 'head', season: 'Late summer',
      bg: 'linear-gradient(160deg,#DCFCE7,#FFE4E6)', floats: '🍉',
      draw: ({ X, Y, S }) => `
        <path d="M${X(-34)} ${Y(-12)} L${X(-26)} ${Y(-22)} L${X(26)} ${Y(-22)} L${X(34)} ${Y(-12)} Q${X(0)} ${Y(-6)} ${X(-34)} ${Y(-12)} Z" fill="#4ADE80"/>
        <path d="M${X(-24)} ${Y(-21)} C${X(-22)} ${Y(-42)} ${X(22)} ${Y(-42)} ${X(24)} ${Y(-21)} Z" fill="#86EFAC"/>
        <path d="M${X(4)} ${Y(-28)} a${S(8)} ${S(8)} 0 0 0 ${S(16)} 0 Z" fill="#FB7185" stroke="#16A34A" stroke-width="${S(1.8)}"/>
        <circle cx="${X(9)}" cy="${Y(-25)}" r="${S(0.9)}" fill="#3B3355"/><circle cx="${X(14)}" cy="${Y(-24)}" r="${S(0.9)}" fill="#3B3355"/>` },
    { id: 'sep', month: 9, name: 'Study glasses', emoji: '📚', layer: 'face', season: 'Back to school',
      bg: 'linear-gradient(160deg,#EDE9FE,#FEF3C7)', floats: '✏️',
      draw: ({ X, Y, S }) => `
        <circle cx="${X(-11)}" cy="${Y(1)}" r="${S(8.5)}" fill="#fff" fill-opacity=".25" stroke="#7C3AED" stroke-width="${S(2.2)}"/>
        <circle cx="${X(11)}" cy="${Y(1)}" r="${S(8.5)}" fill="#fff" fill-opacity=".25" stroke="#7C3AED" stroke-width="${S(2.2)}"/>
        <path d="M${X(-2.5)} ${Y(0)} q${S(2.5)} ${S(-2)} ${S(5)} 0 M${X(-19.5)} ${Y(-1)} l${S(-12)} ${S(-3)} M${X(19.5)} ${Y(-1)} l${S(12)} ${S(-3)}" stroke="#7C3AED" stroke-width="${S(2)}" fill="none" stroke-linecap="round"/>` },
    { id: 'oct', month: 10, name: 'Fall beret', emoji: '🍂', layer: 'head', season: 'Fall',
      bg: 'linear-gradient(160deg,#FFEDD5,#FEF3C7 55%,#FDE68A)', floats: '🍁',
      draw: ({ X, Y, S }) => `
        <ellipse cx="${X(-3)}" cy="${Y(-27)}" rx="${S(30)}" ry="${S(11)}" transform="rotate(-8 ${X(-3)} ${Y(-27)})" fill="#EA580C"/>
        <ellipse cx="${X(-3)}" cy="${Y(-21)}" rx="${S(26)}" ry="${S(4)}" transform="rotate(-8 ${X(-3)} ${Y(-21)})" fill="#C2410C"/>
        <path d="M${X(-4)} ${Y(-38)} q${S(1)} ${S(-5)} ${S(4)} ${S(-6)}" stroke="#9A3412" stroke-width="${S(2.4)}" fill="none" stroke-linecap="round"/>
        <path d="M${X(18)} ${Y(-30)} l${S(4)} ${S(-7)} l${S(2)} ${S(4)} l${S(5)} ${S(-2)} l${S(-2)} ${S(5)} l${S(5)} ${S(2)} l${S(-6)} ${S(3)} l${S(1)} ${S(4)} l${S(-5)} ${S(-2)} l${S(-3)} ${S(4)} Z" fill="#F59E0B" stroke="#D97706" stroke-width="${S(0.8)}" stroke-linejoin="round"/>` },
    { id: 'nov', month: 11, name: 'Cozy scarf', emoji: '🧣', layer: 'neck', season: 'Cozy season',
      bg: 'linear-gradient(160deg,#EDE9FE,#FFE4E6)', floats: '🍵',
      draw: ({ X, Y, S }) => `
        <path d="M${X(-28)} ${Y(16)} Q${X(0)} ${Y(26)} ${X(28)} ${Y(16)} L${X(27)} ${Y(24)} Q${X(0)} ${Y(34)} ${X(-27)} ${Y(24)} Z" fill="#A78BFA"/>
        <path d="M${X(12)} ${Y(24)} l${S(10)} 0 l${S(2)} ${S(16)} l${S(-10)} ${S(1)} Z" fill="#8B5CF6"/>
        <path d="M${X(-16)} ${Y(20)} l${S(-1)} ${S(7)} M${X(-6)} ${Y(22)} l${S(0)} ${S(8)} M${X(4)} ${Y(22)} l${S(0)} ${S(8)} M${X(14)} ${Y(20)} l${S(1)} ${S(7)} M${X(14)} ${Y(41)} l${S(-1)} ${S(4)} M${X(18)} ${Y(41)} l${S(0)} ${S(4)} M${X(22)} ${Y(40)} l${S(1)} ${S(4)}" stroke="#DDD6FE" stroke-width="${S(1.8)}" stroke-linecap="round"/>` },
    { id: 'dec', month: 12, name: 'Fluffy earmuffs', emoji: '✨', layer: 'head', season: 'Winter break',
      bg: 'linear-gradient(160deg,#E0E7FF,#FAE8FF 55%,#E0F2FE)', floats: '✨', keepSprout: true,
      draw: ({ X, Y, S }) => `
        <path d="M${X(-32)} ${Y(-4)} C${X(-34)} ${Y(-42)} ${X(34)} ${Y(-42)} ${X(32)} ${Y(-4)}" stroke="#E879F9" stroke-width="${S(4)}" fill="none" stroke-linecap="round"/>
        <circle cx="${X(-33)}" cy="${Y(-2)}" r="${S(10)}" fill="#F0ABFC"/><circle cx="${X(-35)}" cy="${Y(-5)}" r="${S(4)}" fill="#FAE8FF"/>
        <circle cx="${X(33)}" cy="${Y(-2)}" r="${S(10)}" fill="#F0ABFC"/><circle cx="${X(31)}" cy="${Y(-5)}" r="${S(4)}" fill="#FAE8FF"/>` }
  ];
  const BY_ID = Object.fromEntries(OUTFITS.map(o => [o.id, o]));

  /* ── Saving ── */
  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(STORE) || 'null') || {};
      const owned = (Array.isArray(v.owned) ? v.owned : []).filter(id => BY_ID[id]);
      return { owned: [...new Set(owned)], worn: (Array.isArray(v.worn) ? v.worn : []).filter(id => owned.includes(id)) };
    } catch { return { owned: [], worn: [] }; }
  }
  function save(w) {
    try { localStorage.setItem(STORE, JSON.stringify(w)); } catch { /* storage full or blocked */ }
    root.dispatchEvent(new CustomEvent('kindskin:wardrobe'));
  }

  const forMonth = mk => OUTFITS[Number(String(mk).slice(5, 7)) - 1] || null;   // '2026-10' → the fall beret
  const owns = id => load().owned.includes(id);
  const worn = () => load().worn;
  const layerOf = id => (BY_ID[id] ? BY_ID[id].layer : null);
  const hidesSprout = id => !!BY_ID[id] && BY_ID[id].layer === 'head' && !BY_ID[id].keepSprout;
  const draw = (id, helpers) => (BY_ID[id] ? BY_ID[id].draw(helpers) : '');

  // Wear one item per layer: putting on a new hat takes the old one off.
  function wear(id, on = true) {
    const w = load();
    if (!w.owned.includes(id)) return;
    w.worn = w.worn.filter(x => x !== id && (!on || layerOf(x) !== layerOf(id)));
    if (on) w.worn.push(id);
    save(w);
  }
  // Claiming also puts it on straight away, so you see it right away.
  function claim(id) {
    if (!BY_ID[id]) return false;
    const w = load();
    if (!w.owned.includes(id)) w.owned.push(id);
    save(w);
    wear(id, true);
    return true;
  }

  /* ── The wardrobe window ── */
  const Art = () => root.KindSkinArt;
  const monthName = m => new Date(2026, m - 1, 1).toLocaleDateString((root.KindSkinI18n && root.KindSkinI18n.locale) || 'en-US', { month: 'long' });
  const kumiSvg = (wearList, cls, mood = 'happy') => {
    const A = Art();
    return A ? `<svg viewBox="0 0 200 170" class="${cls}" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><g class="ks-bob">${A.kumi(100, 100, 1.5, mood, { wear: wearList })}</g></svg>` : '';
  };

  let box = null, lastFocus = null;
  function close() {
    if (!box) return;
    box.remove(); box = null;
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function paint() {
    const w = load();
    box.querySelector('[data-wd="preview"]').innerHTML = kumiSvg(w.worn, 'mx-auto h-40 w-48', w.worn.length ? 'happy' : 'smile');
    box.querySelector('[data-wd="count"]').textContent = `${w.owned.length} of ${OUTFITS.length} collected`;
    box.querySelector('[data-wd="grid"]').innerHTML = OUTFITS.map(o => {
      const have = w.owned.includes(o.id), on = w.worn.includes(o.id);
      return have
        ? `<button type="button" data-wd-item="${o.id}" aria-pressed="${on}" class="relative flex flex-col items-center gap-1 rounded-2xl border-2 ${on ? 'border-pink-400 bg-pink-50' : 'border-slate-200 bg-white'} p-2 transition hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-300">
            ${kumiSvg([o.id], 'h-16 w-20', 'smile')}
            <span class="text-[11px] font-bold leading-tight text-slate-700">${esc(o.name)}</span>
            <span class="text-[10px] font-semibold ${on ? 'text-pink-600' : 'text-slate-400'}">${on ? '✓ Wearing' : 'Tap to wear'}</span>
          </button>`
        : `<div class="flex flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 p-2 text-center" style="min-height:7.5rem">
            <span class="text-2xl opacity-60" aria-hidden="true" data-keep-emoji>${o.emoji}</span>
            <span class="text-[11px] font-bold leading-tight text-slate-500">🔒 ${esc(monthName(o.month))}</span>
            <span class="text-[10px] leading-tight text-slate-400">Finish ${esc(monthName(o.month))} to unlock</span>
          </div>`;
    }).join('');
    if (root.KindSkinI18n && root.KindSkinI18n.rescan) root.KindSkinI18n.rescan();
  }
  function open() {
    close();
    lastFocus = document.activeElement;
    box = document.createElement('div');
    box.className = 'fixed inset-0 z-[80] flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', "Kumi's wardrobe");
    box.innerHTML = `
      <div class="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="text-[11px] font-bold uppercase tracking-[0.14em] text-pink-500">Kumi’s wardrobe</p>
            <h2 class="mt-1 text-xl font-extrabold text-slate-900">Dress up Kumi</h2>
            <p class="mt-0.5 text-xs font-semibold text-slate-500" data-wd="count"></p>
          </div>
          <button type="button" data-wd="close" class="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 hover:bg-slate-50" aria-label="Close">✕</button>
        </div>
        <div class="mt-3 rounded-3xl bg-gradient-to-br from-pink-100 via-violet-50 to-sky-100 py-2" data-wd="preview"></div>
        <p class="mt-3 text-xs text-slate-500">Each month has a new outfit. Watch a finished month’s recap to claim it. Kumi wears it all over KindSkin.</p>
        <div class="mt-4 grid grid-cols-3 gap-2.5 sm:grid-cols-4" data-wd="grid"></div>
        <button type="button" data-wd="close" class="mt-5 w-full rounded-full bg-slate-900 px-5 py-3 text-sm font-bold text-white hover:bg-slate-700">Done</button>
      </div>`;
    box.addEventListener('click', e => {
      if (e.target === box || e.target.closest('[data-wd="close"]')) { close(); return; }
      const item = e.target.closest('[data-wd-item]');
      if (item) { wear(item.dataset.wdItem, item.getAttribute('aria-pressed') !== 'true'); paint(); }
    });
    box.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    document.body.appendChild(box);
    document.body.style.overflow = 'hidden';
    paint();
    box.querySelector('[data-wd="close"]').focus({ preventScroll: true });
  }

  root.KindSkinWardrobe = { OUTFITS, forMonth, owns, worn, layerOf, hidesSprout, draw, wear, claim, open, close };
})(typeof globalThis !== 'undefined' ? globalThis : this);
