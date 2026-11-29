/* ════════════════════════════════════════════════════════════
   KindSkin · Premium                                js/ks-premium.js
   ────────────────────────────────────────────────────────────
   Free plan:
     • Sky (the tap-to-talk chat buddy): Premium only
     • Scenarios: pick any 3 of the 9
     • Daily lesson with Kumi: 3 free days, then Premium
     • Lesson library: locked
   Premium: everything unlimited. The first time Premium starts, Sky's
   introduction plays (js/ks-meet-sky.js), then comes the welcome gift
   (a printable Kumi sticker sheet).

   Pricing: the FIRST MONTH is 0.350 KWD, then 1.600 KWD a month
   (shown in USD too). Change the numbers in PRICING below.

   Safety first: crisis help is ALWAYS free. The crisis contacts in
   Sky's preview show for everyone, Premium or not (see js/vent-chat.js).

   The first month really works (it's saved on this device and ends
   after 30 days). PAYMENTS ARE NOT CONNECTED YET: after the free
   month, "Continue (demo)" keeps Premium on for testing. To take real
   payments you'd add a payment service (e.g. Tap Payments or KNET
   for Kuwait, or Stripe) and a server — and anyone under 18 needs a
   parent's permission to buy.

   Saved in this browser (localStorage):
     kindSkinPremium   { trialStart, trialEnd, trialUsed, paid, demo }
     kindSkinUsage     { day: 'YYYY-MM-DD', skyChats: n }
     kindSkinFreeScenarios  ['photo-day', …]   (the 3 free picks)
     kindSkinDailyFree ['2026-11-12', …]  (the 3 free daily-lesson days)
     kindSkinGift      true once the welcome gift has been shown
     kindSkinMetSky    true once Sky's introduction has been seen
     kindSkinCurrency  'KWD' | 'USD'
   ════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  const PRICING = {
    introKwd: 0.35,      // price of the FIRST month in Kuwaiti dinar
    kwd: 1.6,            // price per month after the first month
    usdPerKwd: 3.26,     // exchange rate used to show the USD price — check the current rate
    trialDays: 30        // length of the first (intro) month
  };
  const FREE = { skyChats: 0, scenarios: 3, dailyLessonDays: 3 };   // Sky is Premium only
  const KEYS = { plan: 'kindSkinPremium', usage: 'kindSkinUsage', scenarios: 'kindSkinFreeScenarios', currency: 'kindSkinCurrency', daily: 'kindSkinDailyFree', gift: 'kindSkinGift' };

  /* Pop-up windows: .ks-sheet scrolls, and its card sits at the bottom on phones / in the middle on
     bigger screens using auto margins — so a card taller than the screen can still be scrolled to the top. */
  if (typeof document !== 'undefined' && !document.getElementById('ksSheetCss')) {
    const st = document.createElement('style');
    st.id = 'ksSheetCss';
    st.textContent = '.ks-sheet>*{margin-top:auto;margin-inline:auto;flex-shrink:0}@media (min-width:640px){.ks-sheet>*{margin-bottom:auto}}';
    document.head.appendChild(st);
  }
  const read = (k, fb) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v ?? fb; } catch { return fb; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } };
  const keyOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const today = () => keyOf(new Date());
  const addDays = (k, n) => { const [y, m, d] = k.split('-').map(Number); return keyOf(new Date(y, m - 1, d + n)); };
  const daysBetween = (a, b) => { const p = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); }; return Math.round((p(b) - p(a)) / 86400000); };
  const listeners = [];
  const changed = () => listeners.forEach(fn => { try { fn(); } catch (e) { console.warn(e); } });

  /* ── Prices in both currencies ── */
  const currency = () => (read(KEYS.currency, 'KWD') === 'USD' ? 'USD' : 'KWD');
  const setCurrency = c => { write(KEYS.currency, c === 'USD' ? 'USD' : 'KWD'); changed(); };
  const kwdText = () => `${PRICING.kwd.toFixed(3)} KWD`;                         // Kuwaiti dinar uses 3 decimals
  const usdText = () => `$${(PRICING.kwd * PRICING.usdPerKwd).toFixed(2)}`;
  const priceText = (c = currency()) => (c === 'USD' ? usdText() : kwdText());
  const introText = (c = currency()) => (c === 'USD' ? `$${(PRICING.introKwd * PRICING.usdPerKwd).toFixed(2)}` : `${PRICING.introKwd.toFixed(3)} KWD`);
  const otherPriceText = (c = currency()) => (c === 'USD' ? kwdText() : `≈ ${usdText()}`);

  /* ── Plan status ── */
  function plan() {
    const p = read(KEYS.plan, {});
    if (p && p.active && p.demo && !p.trialEnd && !p.paid) return { ...p, paid: true };   // older demo saves
    return p || {};
  }
  const inTrial = () => { const p = plan(); return !!p.trialEnd && today() <= p.trialEnd && !p.paid; };
  const trialDaysLeft = () => (inTrial() ? daysBetween(today(), plan().trialEnd) + 1 : 0);
  const trialUsed = () => !!plan().trialUsed;
  const trialEnded = () => trialUsed() && !inTrial() && !plan().paid;
  const isPremium = () => !!plan().paid || inTrial();

  function startTrial() {
    if (trialUsed()) return false;
    const start = today();
    write(KEYS.plan, { trialStart: start, trialEnd: addDays(start, PRICING.trialDays - 1), trialUsed: true });
    changed();
    return true;
  }
  function continueDemo() { write(KEYS.plan, { ...plan(), paid: true, demo: true }); changed(); }
  function cancel() { const p = plan(); write(KEYS.plan, { trialUsed: !!p.trialUsed, trialStart: p.trialStart, trialEnd: p.trialEnd && today() > p.trialEnd ? p.trialEnd : addDays(today(), -1) }); changed(); }
  const activateDemo = continueDemo;   // older name

  /* ── Sky chats ── */
  function usage() {
    const u = read(KEYS.usage, {});
    return u.day === today() ? u : { day: today(), skyChats: 0 };
  }
  const skyChatsLeft = () => (isPremium() ? Infinity : Math.max(0, FREE.skyChats - usage().skyChats));
  function useSkyChat() {
    if (isPremium()) return true;
    const u = usage();
    if (u.skyChats >= FREE.skyChats) return false;
    u.skyChats++;
    write(KEYS.usage, u);
    changed();
    return true;
  }

  /* ── Scenarios: any 3 of 9 for free ── */
  const freeScenarios = () => { const v = read(KEYS.scenarios, []); return Array.isArray(v) ? v : []; };
  const scenarioOpen = id => isPremium() || freeScenarios().includes(id);
  const scenarioPicksLeft = () => Math.max(0, FREE.scenarios - freeScenarios().length);
  function claimScenario(id) {
    if (scenarioOpen(id)) return true;
    const list = freeScenarios();
    if (list.length >= FREE.scenarios) return false;
    write(KEYS.scenarios, [...list, id]);
    changed();
    return true;
  }

  /* ── Daily lesson with Kumi: 3 free days ── */
  const dailyDays = () => { const v = read(KEYS.daily, []); return Array.isArray(v) ? v : []; };
  const dailyOpen = (day = today()) => isPremium() || dailyDays().includes(day);
  const dailyFreeLeft = () => Math.max(0, FREE.dailyLessonDays - dailyDays().length);
  function claimDaily(day = today()) {
    if (dailyOpen(day)) return true;
    const list = dailyDays();
    if (list.length >= FREE.dailyLessonDays) return false;
    write(KEYS.daily, [...list, day]);
    changed();
    return true;
  }

  /* ── Welcome gift: a printable Kumi sticker sheet ── */
  const giftClaimed = () => !!read(KEYS.gift, false);
  function showGift() {
    write(KEYS.gift, true);
    closeUpgrade();
    const Art = root.KindSkinArt;
    modal = document.createElement('div');
    modal.className = 'fixed inset-0 z-[70] flex flex-col overflow-y-auto overscroll-contain bg-slate-900/40 p-3 backdrop-blur-sm sm:p-6 ks-sheet';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'giftTitle');
    modal.innerHTML = `
      <div class="relative w-full max-w-md overflow-hidden rounded-[2rem] bg-white shadow-2xl" style="animation: ksUp .35s cubic-bezier(.22,1,.36,1) both">
        <div class="bg-gradient-to-br from-pink-100 via-rose-50 to-violet-100 px-6 pb-5 pt-6 text-center">
          <button type="button" data-premium="close" class="absolute end-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-white/70 text-slate-500 hover:bg-white hover:text-slate-800" aria-label="Close">✕</button>
          <p class="text-4xl" aria-hidden="true">🎁</p>
          <h2 id="giftTitle" class="mt-2 text-xl font-extrabold text-slate-900">Welcome to Premium!</h2>
          <p class="mt-1 text-sm text-slate-600">Here’s a little gift from Kumi: a printable sticker sheet for your mirror, notebook or phone case.</p>
        </div>
        <div class="px-6 py-5">
          <div class="grid place-items-center rounded-2xl bg-slate-50 p-3"><canvas data-gift class="h-auto max-h-[300px] w-auto max-w-full rounded-xl shadow-md" aria-label="Kumi sticker sheet preview"></canvas></div>
          <button type="button" data-premium="gift-download" class="mt-4 w-full rounded-full bg-pink-500 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-pink-600 active:scale-95">⬇ Download my sticker sheet</button>
          <p class="mt-2 text-center text-[11px] text-slate-400">You can download it again any time in Lessons → Printables.</p>
          ${isPremium() ? '<button type="button" data-premium="talk-sky" class="mt-3 w-full rounded-full bg-sky-100 px-5 py-3 text-sm font-bold text-sky-800 transition hover:bg-sky-200 active:scale-95">Talk to Sky</button>' : ''}
        </div>
      </div>`;
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';
    const c = modal.querySelector('[data-gift]');
    if (Art && Art.drawStickerSheet) Art.drawStickerSheet(c);
    modal.addEventListener('click', e => {
      const b = e.target.closest('[data-premium]');
      if (e.target === modal || (b && b.dataset.premium === 'close')) return closeUpgrade();
      if (b && b.dataset.premium === 'gift-download') downloadGift();
      if (b && b.dataset.premium === 'talk-sky') { closeUpgrade(); talkToSky(); }
    });
    modal.addEventListener('keydown', e => { if (e.key === 'Escape') closeUpgrade(); });
    modal.querySelector('[data-premium="gift-download"]').focus({ preventScroll: true });
  }
  async function downloadGift() {
    const Art = root.KindSkinArt;
    if (!Art || !Art.drawStickerSheet) return;
    const c = await Art.drawStickerSheet(document.createElement('canvas'));
    c.toBlob(blob => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'kumi-sticker-sheet.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
  }
  // Sky's chat lives in app.html, so from the home page go there.
  const talkToSky = () => (root.KindSkinVent ? root.KindSkinVent.open() : (root.location.href = 'app.html#vent'));

  /* Premium just started: meet Sky (first time only) → welcome gift (first time only). */
  function afterUnlock() {
    closeUpgrade();
    const giftWaiting = !giftClaimed();
    const Meet = root.KindSkinMeetSky;
    if (Meet && !Meet.met()) {
      Meet.show({
        finalLabel: giftWaiting ? 'Open my welcome gift' : 'Talk to Sky',
        onDone: skipped => { if (giftWaiting) showGift(); else if (!skipped) talkToSky(); }
      });
    } else if (giftWaiting) showGift();
  }

  /* ── Upgrade window ── */
  const REASONS = {
    sky: { emoji: '☁️', title: 'Sky is part of Premium', sub: 'Sky is a tap-to-talk buddy who helps you untangle big feelings. Crisis help is always free.' },
    scenario: { emoji: '🎭', title: 'You’ve used your 3 free scenarios', sub: 'Premium unlocks all 9 scenarios, so you can practise every tough moment.' },
    lesson: { emoji: '📚', title: 'The lesson library is part of Premium', sub: '10 illustrated, research-backed lessons, quizzes, first-aid cards and printables.' },
    daily: { emoji: '🌸', title: 'You’ve used your 3 free days with Kumi', sub: 'Premium gives you a brand-new lesson with Kumi every single day, plus the whole lesson library.' },
    general: { emoji: '✨', title: 'KindSkin Premium', sub: 'Everything in KindSkin, with no limits.' }
  };
  const PERKS = [
    ['🌸', 'A new lesson with Kumi every day', 'Free: 3 days'],
    ['☁️', 'Sky, your tap-to-talk buddy', 'Premium only'],
    ['🎭', 'All 9 scenarios', 'Free: any 3'],
    ['🔁', 'Replay any past lesson', 'Plus wallpapers, mirror notes & trackers to print'],
    ['🎁', 'Welcome gift', 'A printable Kumi sticker sheet']
  ];

  let modal = null, lastReason = 'general';
  function closeUpgrade() { if (modal) { modal.remove(); modal = null; document.body.style.overflow = ''; } }
  function showUpgrade(reason = 'general') {
    lastReason = reason;
    closeUpgrade();
    const r = REASONS[reason] || REASONS.general, cur = currency();
    const status = plan().paid ? 'paid' : inTrial() ? 'trial' : trialEnded() ? 'ended' : 'new';
    const title = { paid: 'You have Premium 🎉', trial: `Your first month · ${trialDaysLeft()} day${trialDaysLeft() === 1 ? '' : 's'} left`, ended: 'Your first month has ended', new: `${r.emoji} ${r.title}` }[status];
    const sub = { paid: 'Everything is unlocked on this device.', trial: `Enjoy everything. After that it’s ${priceText()} / month.`, ended: 'Keep everything unlocked by continuing Premium.', new: r.sub }[status];
    const curToggle = `
      <div class="inline-flex rounded-full bg-slate-100 p-1 text-xs font-bold" role="radiogroup" aria-label="Currency">
        ${['KWD', 'USD'].map(c => `<button type="button" role="radio" aria-checked="${c === cur}" data-premium="cur" data-v="${c}" class="rounded-full px-3 py-1 transition ${c === cur ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}">${c}</button>`).join('')}
      </div>`;
    modal = document.createElement('div');
    modal.className = 'fixed inset-0 z-[70] flex flex-col overflow-y-auto overscroll-contain bg-slate-900/40 p-3 backdrop-blur-sm sm:p-6 ks-sheet';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'premiumTitle');
    const art = root.KindSkinArt ? root.KindSkinArt.scene(status === 'paid' || status === 'trial' ? 'done' : 'lessons', 'h-28 w-36') : '';
    modal.innerHTML = `
      <div class="relative w-full max-w-md overflow-hidden rounded-[2rem] bg-white shadow-2xl" style="animation: ksUp .35s cubic-bezier(.22,1,.36,1) both">
        <div class="relative bg-gradient-to-br from-pink-100 via-violet-50 to-sky-100 px-6 pb-4 pt-6">
          <button type="button" data-premium="close" class="absolute end-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/70 text-slate-500 hover:bg-white hover:text-slate-800" aria-label="Close">✕</button>
          <div class="flex items-end justify-between gap-2">
            <div class="min-w-0 pb-2">
              <span class="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">✨ Premium</span>
              <h2 id="premiumTitle" class="mt-3 text-xl font-extrabold leading-snug text-slate-900">${title}</h2>
              <p class="mt-1 text-sm text-slate-600">${sub}</p>
            </div>
            <div class="-mb-2 -me-2 shrink-0">${art}</div>
          </div>
        </div>
        <div class="px-6 py-5">
          <ul class="space-y-3">${PERKS.map(([e, t, s]) => `
            <li class="flex items-center gap-3"><span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-violet-50 text-lg" aria-hidden="true">${e}</span>
              <span class="min-w-0 flex-1"><span class="block text-sm font-bold text-slate-800">${t}</span><span class="block text-xs text-slate-500">${s}</span></span>
              <span class="grid h-5 w-5 place-items-center rounded-full bg-emerald-100 text-[11px] font-extrabold text-emerald-700" aria-hidden="true">✓</span></li>`).join('')}
          </ul>
          ${status === 'paid' ? `
            <button type="button" data-premium="cancel" class="mt-6 w-full rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50">Cancel Premium</button>` : `
            <div class="mt-6 rounded-2xl bg-gradient-to-br from-pink-50 to-violet-50 px-4 py-4 text-center">
              <div class="flex items-center justify-between gap-2"><span class="text-xs font-bold uppercase tracking-wider text-slate-500">Price</span>${curToggle}</div>
              ${status === 'new' ? `<p class="mt-3 text-2xl font-extrabold tracking-tight text-emerald-600"><span>First month</span> <span>${introText()}</span></p>` : ''}
              <p class="${status === 'new' ? 'mt-0.5' : 'mt-3'}"><span class="text-sm font-semibold text-slate-500">${status === 'new' ? 'then ' : ''}</span><span class="text-2xl font-extrabold tracking-tight text-slate-900">${priceText()}</span><span class="text-sm font-semibold text-slate-500"> / month</span></p>
              <p class="text-xs font-semibold text-slate-400">${otherPriceText()} · cancel anytime</p>
            </div>
            ${status === 'new' ? `<button type="button" data-premium="trial" class="mt-4 w-full rounded-full bg-pink-500 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-pink-600 active:scale-95">Start my first month</button>
              <p class="mt-2 text-center text-[11px] text-slate-400">Payments aren’t switched on yet, so for now your first month starts without paying.</p>` : ''}
            ${status === 'trial' ? `<button type="button" data-premium="close" class="mt-4 w-full rounded-full bg-slate-900 px-5 py-3.5 text-sm font-bold text-white hover:bg-slate-800">Keep exploring</button>
              <button type="button" data-premium="cancel" class="mt-2 w-full rounded-full px-5 py-2.5 text-xs font-bold text-slate-500 hover:bg-slate-50">End my first month early</button>` : ''}
            ${status === 'ended' ? `<button type="button" data-premium="buy" class="mt-4 w-full rounded-full bg-pink-500 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-pink-600 active:scale-95">Continue for ${priceText()} / month</button>
              <div data-premium-note class="mt-3 hidden rounded-2xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
                <b>Payments aren’t switched on yet.</b> For this version you can keep Premium on for free.
                <button type="button" data-premium="demo" class="mt-2 block w-full rounded-full bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800">Continue (demo)</button>
              </div>` : ''}
            <p class="mt-3 text-center text-[11px] text-slate-400">Under 18? Always ask a parent before paying for anything online.</p>`}
          ${reason === 'sky' ? '<p class="mt-4 rounded-2xl bg-rose-50 px-4 py-3 text-xs leading-relaxed text-rose-800"><b>Need help right now?</b> That’s always free: call <b>112</b> (Kuwait) or <b>988</b> (US), or talk to a trusted adult.</p>' : ''}
        </div>
      </div>`;
    if (!document.getElementById('ksPremiumStyle')) {
      const st = document.createElement('style');
      st.id = 'ksPremiumStyle';
      st.textContent = '@keyframes ksUp{from{opacity:0;transform:translateY(24px) scale(.98)}to{opacity:1;transform:none}}';
      document.head.appendChild(st);
    }
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';
    modal.addEventListener('click', e => {
      const b = e.target.closest('[data-premium]');
      if (e.target === modal) return closeUpgrade();
      if (!b) return;
      const a = b.dataset.premium;
      if (a === 'close') closeUpgrade();
      if (a === 'cur') { setCurrency(b.dataset.v); showUpgrade(lastReason); }
      if (a === 'trial') { startTrial(); afterUnlock(); }
      if (a === 'buy') { modal.querySelector('[data-premium-note]').classList.remove('hidden'); b.classList.add('hidden'); }
      if (a === 'demo') { continueDemo(); afterUnlock(); }
      if (a === 'cancel') { cancel(); closeUpgrade(); }
    });
    modal.addEventListener('keydown', e => { if (e.key === 'Escape') closeUpgrade(); });
    (modal.querySelector('[data-premium="trial"], [data-premium="buy"], [data-premium="cancel"]') || modal).focus();
  }

  root.KindSkinPremium = {
    PRICING, FREE,
    get PRICE() { return priceText(); },   // older name, used for display
    currency, setCurrency, priceText, introText, otherPriceText, kwdText, usdText,
    isPremium, inTrial, trialDaysLeft, trialUsed, trialEnded, startTrial, continueDemo, activateDemo, cancel,
    skyChatsLeft, useSkyChat,
    scenarioOpen, scenarioPicksLeft, claimScenario, freeScenarios,
    dailyOpen, dailyFreeLeft, claimDaily,
    giftClaimed, showGift, downloadGift,
    showUpgrade, closeUpgrade,
    onChange: fn => listeners.push(fn)
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
