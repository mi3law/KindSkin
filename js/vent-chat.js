/* ════════════════════════════════════════════════════════════
   KindSkin · Sky chat window                          js/vent-chat.js
   ────────────────────────────────────────────────────────────
   Adds a floating "Talk to Sky" button to the app.

   Sky is a tap-only chat buddy: there is NO typing. Sky asks, the teen
   taps an answer, and Sky's next reply depends on what they picked.
   The conversation itself lives in js/ks-sky-brain.js — this file only
   draws the window, the buttons and the little extras (breathing circle,
   crisis contacts, confetti).

   Premium: Sky is a Premium feature (js/ks-premium.js). Free users see
   a preview of Sky with a "See Premium" button.
   SAFETY: crisis contacts are NEVER locked. Free users find them in the
   preview; Premium users get them from "I'm not safe right now" and
   heavy answers. (There is no help button in the header on purpose:
   it was too easy to tap by accident.)

   The chat is kept only in this browser tab (sessionStorage) and
   vanishes when the tab closes.
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const STORE = 'kindSkinSkyChat';
  const BOT = 'Sky';
  const Art = window.KindSkinArt;            // drawings (js/ks-illustrations.js)
  const Premium = window.KindSkinPremium;    // Premium check (js/ks-premium.js)
  const Brain = window.KindSkinSkyBrain;     // what Sky says (js/ks-sky-brain.js)
  if (!Brain) return;

  // Always free. Shown in the free preview, for "I'm not safe" and for heavy answers.
  const CRISIS_RESOURCES = [
    { label: 'Emergency in Kuwait', detail: 'Call 112', href: 'tel:112' },
    // TODO(student): replace the detail text with your school counselor's real name and where to find them.
    { label: 'Your school counselor', detail: 'Visit the counseling office at school', href: '' },
    { label: 'Helplines in any country', detail: 'findahelpline.com — free & confidential', href: 'https://findahelpline.com' },
    { label: 'In the US', detail: 'Call or text 988', href: 'tel:988' }
  ];

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sky = (cls, mood) => (Art ? Art.sky(cls, mood) : '');
  const premium = () => !Premium || Premium.isPremium();

  /* ── State (this tab only) ───────────────────────────────── */
  // items: [{ kind: 'bot', say: [...], mood } | { kind: 'me', text } | { kind: 'card', card }]
  const saved = load();
  let items = saved.items;
  let options = saved.options;
  let brain = Brain.create(saved.brain);
  let busy = false;

  function load() {
    try { const v = JSON.parse(sessionStorage.getItem(STORE) || 'null'); if (v && Array.isArray(v.items)) return v; } catch { /* ignore */ }
    return { items: [], options: [], brain: null };
  }
  function save() {
    try { sessionStorage.setItem(STORE, JSON.stringify({ items: items.slice(-80), options, brain: brain.state() })); } catch { /* private mode */ }
  }

  /* ── The window ──────────────────────────────────────────── */
  const root = document.createElement('div');
  root.innerHTML = `
    <button type="button" id="ventFab" aria-controls="ventPanel" aria-expanded="false"
      class="no-print fixed bottom-5 end-4 z-40 inline-flex items-center gap-2 rounded-full bg-sky-500 py-2 pe-5 ps-2 text-sm font-extrabold text-white shadow-lg ring-4 ring-white/80 transition hover:-translate-y-0.5 hover:bg-sky-600 focus:outline-none focus-visible:ring-sky-200 sm:end-6">
      <span aria-hidden="true" class="relative grid h-10 w-10 place-items-center rounded-full bg-white">${sky('h-9 w-9 ks-bob', 'wave')}
        <span id="ventLock" class="absolute -bottom-1 -end-1 hidden h-5 w-5 place-items-center rounded-full bg-slate-900 ring-2 ring-white">
          <svg viewBox="0 0 24 24" class="h-3 w-3" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2" fill="#fff" stroke="none"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>
        </span>
      </span>
      Talk to ${BOT}
      <span id="ventPremiumTag" class="hidden items-center gap-1 rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 px-2 py-0.5 text-[10px] font-extrabold text-amber-900 shadow-sm"><svg viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="currentColor" aria-hidden="true"><path d="M3 8l4.5 3.5L12 5l4.5 6.5L21 8l-2 11H5z"/></svg>Premium</span>
    </button>
    <section id="ventPanel" role="dialog" aria-labelledby="ventTitle"
      class="no-print fixed inset-x-2 bottom-2 z-50 hidden max-h-[90dvh] flex-col overflow-hidden rounded-[2rem] border border-sky-100 bg-white shadow-2xl sm:inset-x-auto sm:bottom-6 sm:end-6 sm:h-[640px] sm:w-[410px]">
      <header class="relative flex items-center gap-3 overflow-hidden bg-gradient-to-br from-sky-400 via-sky-300 to-indigo-300 px-4 pb-3 pt-3 text-white">
        <span aria-hidden="true" class="pointer-events-none absolute -end-6 -top-8 h-24 w-24 rounded-full bg-white/20"></span>
        <span aria-hidden="true" class="pointer-events-none absolute end-24 top-9 h-8 w-8 rounded-full bg-white/15"></span>
        <span id="ventAvatar" class="relative grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-white/90 shadow-sm" aria-hidden="true">${sky('h-11 w-11', 'happy')}</span>
        <div class="relative min-w-0 flex-1">
          <h2 id="ventTitle" class="text-base font-extrabold leading-tight">${BOT}</h2>
          <p class="truncate text-[11px] font-semibold text-white/90">Tap-to-talk buddy · not a doctor or therapist</p>
        </div>
        <button type="button" id="ventRestart" class="relative grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/25 text-sm font-bold hover:bg-white/40" aria-label="Start over" title="Start over">↺</button>
        <button type="button" id="ventClose" class="relative grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white/25 text-sm font-bold hover:bg-white/40" aria-label="Close chat">✕</button>
      </header>
      <div id="ventBody" class="flex min-h-0 flex-1 flex-col"></div>
    </section>`;
  document.body.appendChild(root);

  const $ = s => root.querySelector(s);
  const fab = $('#ventFab'), panel = $('#ventPanel'), body = $('#ventBody');

  function resourcesHTML() {
    return `<ul class="mt-2 space-y-1.5">${CRISIS_RESOURCES.map(r => `
      <li class="rounded-xl bg-white/90 px-3 py-2">
        <p class="text-xs font-bold text-slate-700">${esc(r.label)}</p>
        ${r.href ? `<a href="${esc(r.href)}" ${r.href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''} class="text-xs font-semibold text-sky-600 underline">${esc(r.detail)}</a>`
                 : `<p class="text-xs text-slate-500">${esc(r.detail)}</p>`}
      </li>`).join('')}</ul>`;
  }

  /* ── Free users: a preview of Sky ────────────────────────── */
  function lockedHTML() {
    return `
      <div class="flex-1 overflow-y-auto bg-gradient-to-b from-sky-50 to-white px-5 py-5 text-center">
        <span class="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 px-3 py-1 text-xs font-extrabold text-amber-900 shadow-sm"><svg viewBox="0 0 24 24" class="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M3 8l4.5 3.5L12 5l4.5 6.5L21 8l-2 11H5z"/></svg>Premium only</span>
        <div class="mx-auto mt-2 w-fit">${sky('h-32 w-32 ks-bob', 'wave')}</div>
        <h3 class="mt-2 text-xl font-extrabold text-slate-800">Meet ${BOT}</h3>
        <p class="mx-auto mt-1 max-w-xs text-sm leading-relaxed text-slate-500">${BOT} is part of KindSkin Premium: a buddy who helps you untangle big feelings, one tap at a time. No typing, no judgment.</p>
        <ul class="mx-auto mt-4 max-w-xs space-y-2 text-start text-sm text-slate-600">
          <li class="flex gap-2 rounded-2xl bg-white px-3 py-2 shadow-sm"><span class="font-extrabold text-sky-500">1</span><span>Tap how you feel and what it's about</span></li>
          <li class="flex gap-2 rounded-2xl bg-white px-3 py-2 shadow-sm"><span class="font-extrabold text-sky-500">2</span><span>Let it out, get ideas, or calm down together</span></li>
          <li class="flex gap-2 rounded-2xl bg-white px-3 py-2 shadow-sm"><span class="font-extrabold text-sky-500">3</span><span>${BOT} remembers what you talked about last time</span></li>
        </ul>
        <button type="button" data-vent-upgrade class="mt-5 inline-flex w-full max-w-xs items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-400 to-pink-500 px-4 py-3 text-sm font-extrabold text-white shadow hover:from-amber-500 hover:to-pink-600"><svg viewBox="0 0 24 24" class="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M3 8l4.5 3.5L12 5l4.5 6.5L21 8l-2 11H5z"/></svg>Unlock ${BOT} with Premium</button>
        ${Premium ? `<p class="mt-2 text-xs font-semibold text-slate-500">First month free, then just ${Premium.priceText()} a month</p>` : ''}
        <div class="mx-auto mt-5 max-w-xs rounded-3xl border border-rose-200 bg-rose-50 p-4 text-start">
          <p class="text-xs font-extrabold text-rose-700">Need someone right now? These are always free:</p>
          ${resourcesHTML()}
        </div>
      </div>`;
  }

  /* ── Premium: the chat ───────────────────────────────────── */
  function chatHTML() {
    const on = Brain.sharing();
    return `
      <label class="flex cursor-pointer items-center gap-3 border-b border-sky-100 bg-sky-50/60 px-4 py-2">
        <span class="min-w-0 flex-1">
          <span class="block text-[11px] font-extrabold text-slate-700">Let ${BOT} see my check-ins</span>
          <span class="block text-[10px] leading-snug text-slate-400">Uses your recent stress, sleep and big days. Stays on this device.</span>
        </span>
        <input type="checkbox" id="ventShare" class="peer sr-only"${on ? ' checked' : ''}>
        <span aria-hidden="true" class="relative h-6 w-11 shrink-0 rounded-full bg-slate-200 transition after:absolute after:start-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:bg-sky-500 peer-checked:after:translate-x-5 rtl:peer-checked:after:-translate-x-5 peer-focus-visible:ring-4 peer-focus-visible:ring-sky-100"></span>
      </label>
      <div id="ventLog" class="relative flex-1 space-y-3 overflow-y-auto overflow-x-hidden bg-gradient-to-b from-white via-sky-50/40 to-indigo-50/40 px-4 py-4" aria-live="polite"></div>
      <div id="ventOptions" class="max-h-[45%] overflow-y-auto border-t border-sky-100 bg-white px-3 py-3"></div>
      <p class="px-4 pb-2 text-center text-[10px] text-slate-400">Not saved after you close this tab · In danger? Call <b>112</b> or tell a trusted adult now.</p>`;
  }

  // One sentence per line, so each line can be translated. "• " lines become bullets.
  function linesHTML(say) {
    return say.map(l => /^•\s/.test(l)
      ? `<p class="mt-1 flex gap-2 ps-1"><span aria-hidden="true" class="text-sky-400">•</span><span>${esc(l.replace(/^•\s+/, ''))}</span></p>`
      : `<p class="mt-1.5 first:mt-0">${esc(l)}</p>`).join('');
  }

  function cardHTML(card) {
    if (card === 'crisis') return `<div class="ks-rise rounded-3xl border-2 border-rose-200 bg-rose-50 p-4" role="alert">
        <p class="text-sm font-extrabold text-rose-700">You matter, and you don't have to handle this alone</p>
        <p class="mt-1 text-xs leading-relaxed text-slate-600">If you might be in danger, please reach a real person right now.</p>${resourcesHTML()}</div>`;
    if (card === 'contacts') return `<div class="ks-rise rounded-3xl border border-sky-200 bg-sky-50 p-4"><p class="text-xs font-extrabold text-sky-800">People who can help</p>${resourcesHTML()}</div>`;
    if (card === 'concern') return `<div class="ks-rise rounded-3xl border border-amber-200/60 bg-amber-50 p-4">
        <p class="text-xs font-extrabold text-amber-700">A gentle thought</p>
        <p class="mt-1 text-xs leading-relaxed text-slate-600">When feelings like this start taking over your days, a school counselor or doctor can really help. Reaching out is a strong move, not a weak one.</p>${resourcesHTML()}</div>`;
    if (card === 'breathe') return `<div class="ks-rise flex flex-col items-center rounded-3xl bg-white p-5 shadow-sm ring-1 ring-sky-100" data-breathe>
        <div class="relative grid h-36 w-36 place-items-center">
          <span class="ks-breathe absolute inset-0 rounded-full bg-sky-200/70"></span>
          <span class="ks-breathe absolute inset-4 rounded-full bg-sky-300/60" style="animation-delay:.15s"></span>
          <span class="relative">${sky('h-16 w-16', 'calm')}</span>
        </div>
        <p class="mt-3 text-sm font-extrabold text-sky-700" data-breathe-word>Breathe in…</p>
        <p class="text-[11px] text-slate-400"><span data-breathe-round>1</span> / 3</p></div>`;
    return '';
  }

  function itemHTML(it, i) {
    if (it.kind === 'me') return `<div class="ks-rise flex justify-end"><p class="max-w-[85%] rounded-3xl rounded-ee-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-white shadow-sm">${esc(it.text)}</p></div>`;
    if (it.kind === 'card') return cardHTML(it.card);
    const prev = items[i - 1];
    const showFace = !prev || prev.kind !== 'bot';
    return `<div class="ks-rise flex items-end gap-2">
        <span class="w-9 shrink-0" aria-hidden="true">${showFace ? sky('h-9 w-9', it.mood) : ''}</span>
        <div class="max-w-[82%] rounded-3xl rounded-es-lg bg-white px-4 py-2.5 text-sm leading-relaxed text-slate-700 shadow-sm ring-1 ring-sky-100">${linesHTML(it.say)}</div>
      </div>`;
  }

  const TONES = {
    danger: 'border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100',
    soft: 'border-amber-200 bg-amber-50/70 text-amber-800 hover:bg-amber-100',
    go: 'border-pink-500 bg-pink-500 text-white hover:bg-pink-600',
    plain: 'border-sky-200 bg-white text-sky-800 hover:border-sky-400 hover:bg-sky-50'
  };
  function optionsHTML() {
    if (busy) return `<div class="flex items-center gap-2 px-1 py-2" aria-label="${BOT} is typing">${sky('h-8 w-8', 'think')}
        <span class="inline-flex gap-1">${[0, 1, 2].map(i => `<span class="h-2 w-2 animate-bounce rounded-full bg-sky-300" style="animation-delay:${i * 120}ms"></span>`).join('')}</span></div>`;
    return `<p class="mb-2 px-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Tap an answer</p>
      <div class="flex flex-wrap gap-2">${options.map((o, i) => `
        <button type="button" data-opt="${esc(o.id)}" style="animation-delay:${i * 45}ms"
          class="ks-rise rounded-2xl border-2 px-3.5 py-2 text-start text-[13px] font-bold leading-snug transition active:scale-95 ${TONES[o.tone] || TONES.plain}">${esc(o.label)}</button>`).join('')}</div>`;
  }

  function render() {
    if (!premium()) { body.innerHTML = lockedHTML(); return; }
    if (!$('#ventLog')) body.innerHTML = chatHTML();
    const log = $('#ventLog');
    log.innerHTML = items.map(itemHTML).join('');
    $('#ventOptions').innerHTML = optionsHTML();
    log.scrollTop = log.scrollHeight;
    const last = [...items].reverse().find(i => i.kind === 'bot');
    $('#ventAvatar').innerHTML = sky('h-11 w-11', busy ? 'think' : last ? last.mood : 'happy');
    runBreathing();
  }

  /* ── The breathing circle: in 4 s, out 6 s, three times ───── */
  let breatheTimer = null;
  function runBreathing() {
    clearTimeout(breatheTimer);
    const all = root.querySelectorAll('[data-breathe]');
    const box = all[all.length - 1];
    if (!box || items[items.length - 1].card !== 'breathe') { if (box) box.querySelector('[data-breathe-word]').textContent = 'Nice work.'; return; }
    const word = box.querySelector('[data-breathe-word]'), round = box.querySelector('[data-breathe-round]');
    let n = 1, inhale = true;
    const tick = () => {
      word.textContent = inhale ? 'Breathe in…' : 'Breathe out…';
      round.textContent = n;
      breatheTimer = setTimeout(() => {
        if (!inhale) n += 1;
        inhale = !inhale;
        if (n > 3) { word.textContent = 'Nice work.'; return; }
        tick();
      }, inhale ? 4000 : 6000);
    };
    tick();
  }

  /* ── A little burst of colour for good moments ───────────── */
  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const host = $('#ventLog');
    if (!host) return;
    const colours = ['#38BDF8', '#F472B6', '#FCD34D', '#A78BFA', '#34D399'];
    for (let i = 0; i < 22; i++) {
      const s = document.createElement('span');
      s.setAttribute('aria-hidden', 'true');
      s.className = 'ks-pop pointer-events-none absolute';
      s.style.cssText = `left:${20 + Math.random() * 60}%;top:${host.scrollTop + host.clientHeight - 20}px;width:9px;height:9px;border-radius:${i % 2 ? '50%' : '2px'};background:${colours[i % colours.length]};--dx:${Math.round(Math.random() * 200 - 100)}px;--dy:${Math.round(-120 - Math.random() * 160)}px;animation-delay:${Math.round(Math.random() * 120)}ms`;
      host.appendChild(s);
      setTimeout(() => s.remove(), 1500);
    }
  }

  /* ── Talking ─────────────────────────────────────────────── */
  const context = () => (Brain.sharing() ? Brain.appContext() : null);

  function show(r) {
    items.push({ kind: 'bot', say: r.say, mood: r.mood || 'happy' });
    if (r.card) items.push({ kind: 'card', card: r.card });
    options = r.options || [];
    save(); render();
    if (r.confetti) confetti();
    if (r.postcard) document.dispatchEvent(new CustomEvent('kindskin:postcard', { detail: r.postcard }));   // app.html saves it into today's check-in
    if (r.link) setTimeout(() => { close(); location.hash = ''; location.hash = r.link; }, 800);
  }

  function choose(id) {
    if (busy) return;
    const o = options.find(x => x.id === id);
    if (!o) return;
    items.push({ kind: 'me', text: o.label });
    busy = true; options = []; save(); render();
    const r = brain.choose(id, context());
    // Crisis answers appear at once; everything else after a short "typing" pause.
    const wait = r.card === 'crisis' ? 150 : 450 + Math.min(900, r.say.join(' ').length * 5);
    setTimeout(() => { busy = false; show(r); }, wait);
  }

  function restart() {
    clearTimeout(breatheTimer);
    items = []; brain = Brain.create(); busy = false;
    show(brain.start(context()));
  }

  function open() {
    body.innerHTML = '';
    if (premium() && !items.length) { const r = brain.start(context()); items.push({ kind: 'bot', say: r.say, mood: r.mood }); options = r.options; save(); }
    panel.classList.remove('hidden');
    panel.classList.add('flex');
    fab.classList.add('hidden');
    fab.setAttribute('aria-expanded', 'true');
    render();
    const first = root.querySelector('[data-opt], [data-vent-upgrade]');
    if (first) first.focus({ preventScroll: true });
  }
  function close() {
    clearTimeout(breatheTimer);
    panel.classList.add('hidden');
    panel.classList.remove('flex');
    fab.classList.remove('hidden');
    fab.setAttribute('aria-expanded', 'false');
  }

  /* ── Wiring ──────────────────────────────────────────────── */
  fab.addEventListener('click', open);
  $('#ventClose').addEventListener('click', () => { close(); fab.focus(); });
  $('#ventRestart').addEventListener('click', () => { if (premium()) restart(); });
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-opt]');
    if (b) choose(b.dataset.opt);
    if (e.target.closest('[data-vent-upgrade]') && Premium) Premium.showUpgrade('sky');
  });
  root.addEventListener('change', e => { if (e.target.id === 'ventShare') Brain.setSharing(e.target.checked); });
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(); fab.focus(); } });

  // Free users see a lock and a gold "Premium" badge on the button; refresh when Premium changes.
  function updateLock() {
    const lock = $('#ventLock'), tag = $('#ventPremiumTag');
    lock.classList.toggle('hidden', premium());
    lock.classList.toggle('grid', !premium());
    tag.classList.toggle('hidden', premium());
    tag.classList.toggle('inline-flex', !premium());
    if (!panel.classList.contains('hidden')) open();
  }
  if (Premium) Premium.onChange(updateLock);
  updateLock();

  window.KindSkinVent = { open, close };
})();
