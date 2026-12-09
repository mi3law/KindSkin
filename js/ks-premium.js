/* ════════════════════════════════════════════════════════════
   KindSkin · Premium                                js/ks-premium.js
   ────────────────────────────────────────────────────────────
   Free plan:
     • Sky (the tap-to-talk chat buddy): Premium only
     • Daily lesson with Kumi: 10 free days, then Premium
     • Lesson library: locked
   Premium: everything unlimited. The first time Premium starts, Sky's
   introduction plays (js/ks-meet-sky.js), then comes the welcome gift
   (a printable Kumi sticker sheet).

   Paying: the first month is FREE (one per account, "Start my free month").
   After that Premium is just 0.950 KD per 30-day pass (nothing renews by itself).
   Payments are a PLACEHOLDER for now (student project): "Pay" opens a
   pretend checkout that clearly says no real money is taken, and the
   server adds the 30 days (chatbot/billing.js). Real payments through
   MyFatoorah are ready in billing.js if you ever add a key
   (set-payment-key.ps1). You need an account, because Premium belongs to it.

   Safety first: crisis help is ALWAYS free. The crisis contacts in
   Sky's preview show for everyone, Premium or not (see js/vent-chat.js).

   Saved in this browser (localStorage):
     kindSkinPremium   { username, until, introUsed, checkedAt }  (a copy of the server's answer)
     kindSkinUsage     { day: 'YYYY-MM-DD', skyChats: n }
     kindSkinDailyFree ['2026-11-12', …]  (the 10 free daily-lesson days)
     kindSkinGift      true once the welcome gift has been shown
     kindSkinMetSky    true once Sky's introduction has been seen
     kindSkinCurrency  'KWD' | 'USD'   (USD is only shown; you always pay in KWD)
   ════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  const PRICING = {
    introKwd: 0,         // the FIRST month is free (one per account)
    kwd: 0.95,           // each 30-day pass after that, in Kuwaiti dinar (must match PRICES in chatbot/billing.js)
    usdPerKwd: 3.26,     // exchange rate used to show the USD price — check the current rate
    days: 30             // one Premium pass lasts this many days
  };
  const FREE = { skyChats: 0, dailyLessonDays: 10 };   // Sky is Premium only
  const KEYS = { plan: 'kindSkinPremium', usage: 'kindSkinUsage', currency: 'kindSkinCurrency', daily: 'kindSkinDailyFree', gift: 'kindSkinGift' };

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
  const listeners = [];
  const changed = () => listeners.forEach(fn => { try { fn(); } catch (e) { console.warn(e); } });
  const ar = () => document.documentElement.lang === 'ar';

  /* ── Prices in both currencies ── */
  const currency = () => (read(KEYS.currency, 'KWD') === 'USD' ? 'USD' : 'KWD');
  const setCurrency = c => { write(KEYS.currency, c === 'USD' ? 'USD' : 'KWD'); changed(); };
  const kwdText = () => (Number.isInteger(PRICING.kwd) ? `${PRICING.kwd} KD` : `${PRICING.kwd.toFixed(3)} KD`);   // "0.950 KD"
  const usdText = () => `$${(PRICING.kwd * PRICING.usdPerKwd).toFixed(2)}`;
  const priceText = (c = currency()) => (c === 'USD' ? usdText() : kwdText());
  const introText = () => 'free';   // the first month
  const otherPriceText = (c = currency()) => (c === 'USD' ? kwdText() : `≈ ${usdText()}`);

  /* ── Who is logged in, and the server address (js/ks-account.js saves the session) ── */
  const session = () => { const s = read('kindSkinAccount', null); return s && s.token ? s : null; };
  const server = () => { const c = root.KINDSKIN_CONFIG || {}; return String(c.accountEndpoint || c.statsEndpoint || '').trim().replace(/\/+$/, ''); };
  async function api(path, opts = {}) {
    const s = session();
    const res = await fetch(server() + path, {
      method: opts.method || 'GET',
      headers: { ...(opts.body ? { 'Content-Type': 'application/json' } : {}), ...(s ? { Authorization: 'Bearer ' + s.token } : {}) },
      body: opts.body ? JSON.stringify(opts.body) : undefined
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { const e = new Error(data.error || 'HTTP ' + res.status); e.code = data.error || 'network'; throw e; }
    return data;
  }

  /* ── Plan status: the server's answer, kept here so pages can check it instantly ── */
  function plan() {
    const p = read(KEYS.plan, {}), s = session();
    return p && s && p.username === s.username ? p : {};   // never another person's status
  }
  const isPremium = () => (plan().until || 0) > Date.now();
  const premiumUntil = () => plan().until || 0;
  const introUsed = () => !!plan().introUsed;
  let paymentsOn = false;   // true only when the server has a real MyFatoorah key
  async function refresh() {
    const s = session();
    if (!s || !server()) { if (read(KEYS.plan, null)) { write(KEYS.plan, {}); changed(); } return; }
    try {
      const d = await api('/billing/status');
      const before = JSON.stringify(plan());
      paymentsOn = d.paymentsOn !== false;
      write(KEYS.plan, { username: s.username, until: d.until || 0, introUsed: !!d.introUsed, checkedAt: Date.now() });
      if (JSON.stringify(plan()) !== before) changed();
      // Premium is on but this account never saw Sky's entrance (e.g. it started on another page) → play it now.
      const Meet = root.KindSkinMeetSky;
      if (isPremium() && Meet && !Meet.met() && !unlocking && !modal) afterUnlock();
    } catch (e) {
      if (e.code === 'not_logged_in') { write(KEYS.plan, {}); changed(); }   // offline: keep the last answer
    }
  }
  const untilText = () => new Date(premiumUntil()).toLocaleDateString((root.KindSkinI18n && root.KindSkinI18n.locale) || 'en-GB', { day: 'numeric', month: 'long' });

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

  /* ── Daily lesson with Kumi: 10 free days ── */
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
  let unlocking = false;
  function afterUnlock() {
    if (unlocking) return;
    unlocking = true;
    setTimeout(() => { unlocking = false; }, 3000);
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
    lesson: { emoji: '📚', title: 'The lesson library is part of Premium', sub: '10 illustrated, research-backed lessons, quizzes, first-aid cards and printables.' },
    daily: { emoji: '🌸', title: `You’ve used your ${FREE.dailyLessonDays} free days with Kumi`, sub: 'Premium gives you a brand-new lesson with Kumi every single day, plus the whole lesson library.' },
    general: { emoji: '✨', title: 'KindSkin Premium', sub: 'Everything in KindSkin, with no limits.' }
  };
  const PERKS = [
    ['🌸', 'A new lesson with Kumi every day', `Free: ${FREE.dailyLessonDays} days`],
    ['☁️', 'Sky, your tap-to-talk buddy', 'Premium only'],
    ['🔁', 'Replay any past lesson', 'Plus wallpapers, mirror notes & trackers to print'],
    ['🎁', 'Welcome gift', 'A printable Kumi sticker sheet']
  ];

  let modal = null, lastReason = 'general', busy = false;
  function closeUpgrade() { if (modal) { modal.remove(); modal = null; document.body.style.overflow = ''; } }

  const NOTE = { amber: 'bg-amber-50 text-amber-900', rose: 'bg-rose-50 text-rose-900', emerald: 'bg-emerald-50 text-emerald-900' };
  const sayIn = (note, html, tone = 'amber') => { note.className = `mt-3 rounded-2xl px-4 py-3 text-xs leading-relaxed ${NOTE[tone]}`; note.innerHTML = html; };
  const ERRORS = {
    not_logged_in: 'Please log in again, then try once more.',
    free_month_used: 'Your free month has already been used on this account.',
    payment_service_error: 'The payment service didn’t answer. Please try again in a minute.'
  };
  const errorText = e => ERRORS[e.code] || 'Couldn’t reach KindSkin. Check your internet and try again.';

  // Run a server action from a button, showing "…" while it works.
  async function busyRun(btn, note, working, job) {
    if (busy) return;
    busy = true; btn.disabled = true; btn.textContent = working;
    try { await job(); }
    catch (e) { sayIn(note, errorText(e)); btn.disabled = false; btn.textContent = btn.dataset.label; }
    busy = false;
  }

  // The first month is free: one tap, no card. The server makes sure it's only once per account.
  const startFree = (btn, note) => busyRun(btn, note, 'Starting your free month…', async () => {
    await api('/billing/free-month', { method: 'POST' });
    await refresh();
    afterUnlock();
  });

  // After the free month: just 0.950 KD per 30 days.
  // Real payments (MyFatoorah) only if a payment key was added on the server; until then a
  // placeholder checkout shows what paying will look like, and clearly takes no money.
  const pay = (btn, note) => (paymentsOn
    ? busyRun(btn, note, 'Opening the payment page…', async () => {
        const d = await api('/billing/checkout', { method: 'POST', body: { parentOk: true, lang: ar() ? 'ar' : 'en' } });
        root.location.href = d.url;
      })
    : showCheckout());

  function showCheckout() {
    const card = modal && modal.firstElementChild;
    if (!card) return;
    card.innerHTML = `
      <div class="relative bg-gradient-to-br from-pink-100 via-violet-50 to-sky-100 px-6 pb-5 pt-6">
        <button type="button" data-premium="back" class="absolute start-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-white/70 text-slate-500 hover:bg-white hover:text-slate-800" aria-label="Back">←</button>
        <div class="text-center">
          <span class="inline-flex rounded-full bg-amber-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-800">Test mode</span>
          <h2 id="premiumTitle" class="mt-3 text-xl font-extrabold text-slate-900">Checkout</h2>
          <p class="mt-1 text-3xl font-extrabold tracking-tight text-slate-900">${kwdText()}</p>
          <p class="text-sm font-semibold text-slate-500">30 days of KindSkin Premium</p>
        </div>
      </div>
      <div class="px-6 py-5">
        <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Pay with</p>
        <div class="mt-2 grid grid-cols-3 gap-2 text-center text-sm font-bold text-slate-700">
          <span class="rounded-2xl border-2 border-pink-400 bg-pink-50 px-2 py-3">KNET</span>
          <span class="rounded-2xl border border-slate-200 px-2 py-3">Card</span>
          <span class="rounded-2xl border border-slate-200 px-2 py-3">Apple Pay</span>
        </div>
        <p class="mt-4 rounded-2xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900"><b>This is a placeholder checkout.</b> KindSkin is a student project, so no real money is taken. Tapping the button below unlocks Premium for 30 days.</p>
        <button type="button" data-premium="test-pay" data-label="Complete test payment" class="mt-4 w-full rounded-full bg-pink-500 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-pink-600 active:scale-95">Complete test payment</button>
        <div data-premium-note class="hidden"></div>
      </div>`;
    card.querySelector('[data-premium="test-pay"]').focus();
  }
  const testPay = (btn, note) => busyRun(btn, note, 'Unlocking Premium…', async () => {
    await api('/billing/test-pay', { method: 'POST', body: { parentOk: true } });
    await refresh();
    afterUnlock();
  });

  // No account yet → their profile's "Your account" step (Premium belongs to an account).
  const goSignIn = () => { closeUpgrade(); if (root.KindSkinApp && root.KindSkinApp.openAccount) root.KindSkinApp.openAccount(); else root.location.href = 'app.html#profile'; };

  function showUpgrade(reason = 'general') {
    lastReason = reason;
    closeUpgrade();
    refresh();
    const r = REASONS[reason] || REASONS.general, cur = currency();
    const status = isPremium() ? 'paid' : !session() ? 'signin' : 'buy';
    const free = status === 'buy' && !introUsed();   // their free month is still waiting
    const title = { paid: 'You have Premium 🎉', signin: `${r.emoji} ${r.title}`, buy: `${r.emoji} ${r.title}` }[status];
    const sub = { paid: `Everything is unlocked until ${untilText()}.`, signin: r.sub, buy: r.sub }[status];
    const payLabel = isPremium() ? `Add 30 more days · ${priceText()}` : `Pay ${priceText()} for 30 days`;
    const curToggle = `
      <div class="inline-flex rounded-full bg-slate-100 p-1 text-xs font-bold" role="radiogroup" aria-label="Currency">
        ${['KWD', 'USD'].map(c => `<button type="button" role="radio" aria-checked="${c === cur}" data-premium="cur" data-v="${c}" class="rounded-full px-3 py-1 transition ${c === cur ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'}">${c}</button>`).join('')}
      </div>`;
    // Big, friendly price: first month free, then a big "JUST 0.950 KD".
    const priceBox = `
      <div class="mt-6 rounded-2xl bg-gradient-to-br from-pink-50 to-violet-50 px-4 py-5 text-center">
        ${free ? '<p class="text-3xl font-extrabold tracking-tight text-emerald-600">First month free</p><p class="mt-1 text-sm font-semibold text-slate-600">then</p>' : ''}
        <p class="${free ? '' : 'mt-1'}"><span class="me-1.5 inline-block -rotate-3 rounded-full bg-pink-500 px-3 py-1 align-middle text-sm font-extrabold uppercase tracking-wide text-white shadow-sm">just</span><span class="text-4xl font-extrabold tracking-tight text-slate-900">${priceText()}</span><span class="text-sm font-semibold text-slate-500"> a month</span></p>
        <div class="mt-3 flex items-center justify-center gap-2 text-xs font-semibold text-slate-400"><span>${otherPriceText()} · never renews by itself</span>${curToggle}</div>
      </div>`;
    const buyBox = free ? `
      ${priceBox}
      <button type="button" data-premium="free" data-label="Start my free month" class="mt-4 w-full rounded-full bg-emerald-500 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600 active:scale-95">Start my free month</button>
      <div data-premium-note class="hidden"></div>
      <p class="mt-3 text-center text-[11px] text-slate-400">No card needed. After 30 days you can keep Premium for just ${kwdText()} a month.</p>` : `
      ${priceBox}
      <label class="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 px-4 py-3 text-xs leading-relaxed text-slate-600">
        <input type="checkbox" data-premium-parent class="mt-0.5 h-4 w-4 shrink-0 accent-pink-500">
        <span>A parent or guardian knows about this payment and said yes.</span>
      </label>
      <button type="button" data-premium="pay" data-label="${payLabel}" disabled class="mt-3 w-full rounded-full bg-pink-500 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition enabled:hover:bg-pink-600 enabled:active:scale-95 disabled:opacity-40">${payLabel}</button>
      <div data-premium-note class="hidden"></div>
      <p class="mt-3 text-center text-[11px] text-slate-400">${paymentsOn ? 'Secure payment by MyFatoorah: KNET, Visa, Mastercard or Apple Pay. KindSkin never sees your card details.' : 'Test mode: payments are a placeholder in this student version. No real money is taken.'}</p>`;
    modal = document.createElement('div');
    modal.className = 'fixed inset-0 z-[70] flex flex-col overflow-y-auto overscroll-contain bg-slate-900/40 p-3 backdrop-blur-sm sm:p-6 ks-sheet';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'premiumTitle');
    const art = root.KindSkinArt ? root.KindSkinArt.scene(status === 'paid' ? 'done' : 'lessons', 'h-28 w-36') : '';
    modal.innerHTML = `
      <div class="relative w-full max-w-md overflow-hidden rounded-[2rem] bg-white shadow-2xl" style="animation: ksUp .35s cubic-bezier(.22,1,.36,1) both">
        <div class="relative bg-gradient-to-br from-pink-100 via-violet-50 to-sky-100 px-6 pb-4 pt-6">
          <button type="button" data-premium="close" class="absolute end-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/70 text-slate-500 hover:bg-white hover:text-slate-800" aria-label="Close">✕</button>
          <div class="flex items-end justify-between gap-2">
            <div class="min-w-0 pb-2">
              <span class="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">Premium</span>
              <h2 id="premiumTitle" class="mt-3 text-xl font-extrabold leading-snug text-slate-900">${title}</h2>
              <p class="mt-1 text-sm text-slate-600">${sub}</p>
            </div>
            <div class="-mb-2 -me-2 shrink-0">${art}</div>
          </div>
        </div>
        <div class="px-6 py-5">
          <ul class="space-y-3">${PERKS.map(([e, t, s]) => `
            <li class="flex items-center gap-3">
              <span class="min-w-0 flex-1"><span class="block text-sm font-bold text-slate-800">${t}</span><span class="block text-xs text-slate-500">${s}</span></span>
              <span class="grid h-5 w-5 place-items-center rounded-full bg-emerald-100 text-[11px] font-extrabold text-emerald-700" aria-hidden="true">✓</span></li>`).join('')}
          </ul>
          ${status === 'signin' ? `
            ${priceBox}
            <p class="mt-4 rounded-2xl bg-violet-50 px-4 py-3 text-sm leading-relaxed text-violet-900">Premium is saved to your KindSkin account, so it works on every device. Log in or sign up first. It’s free and takes 20 seconds.</p>
            <button type="button" data-premium="signin" class="mt-4 w-full rounded-full bg-pink-500 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-pink-600 active:scale-95">Log in or sign up</button>` : buyBox}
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
    modal.addEventListener('change', e => {
      const payBtn = modal.querySelector('[data-premium="pay"]');
      if (e.target.matches('[data-premium-parent]') && payBtn) payBtn.disabled = !e.target.checked;
    });
    modal.addEventListener('click', e => {
      const b = e.target.closest('[data-premium]');
      if (e.target === modal) return closeUpgrade();
      if (!b) return;
      const a = b.dataset.premium, note = () => modal.querySelector('[data-premium-note]');
      if (a === 'close') closeUpgrade();
      if (a === 'back') showUpgrade(lastReason);
      if (a === 'cur') { setCurrency(b.dataset.v); showUpgrade(lastReason); }
      if (a === 'signin') goSignIn();
      if (a === 'free') startFree(b, note());
      if (a === 'pay') pay(b, note());
      if (a === 'test-pay') testPay(b, note());
    });
    modal.addEventListener('keydown', e => { if (e.key === 'Escape') closeUpgrade(); });
    (modal.querySelector('[data-premium="signin"], [data-premium="free"], [data-premium-parent]') || modal).focus();
  }

  // Back from MyFatoorah: app.html#premium-done or #premium-failed (sent by chatbot/billing.js)
  async function handleReturn() {
    const h = root.location.hash;
    if (h !== '#premium-done' && h !== '#premium-failed') return;
    history.replaceState(null, '', root.location.pathname + root.location.search);
    if (h === '#premium-done') {
      await refresh();
      if (isPremium()) { afterUnlock(); return; }
    }
    showUpgrade('general');
    const note = modal && modal.querySelector('[data-premium-note]');
    if (note) { note.className = 'mt-3 rounded-2xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900'; note.innerHTML = '<b>The payment didn’t go through.</b> No money was taken for Premium. You can try again whenever you like.'; }
  }

  root.KindSkinPremium = {
    PRICING, FREE,
    get PRICE() { return priceText(); },   // older name, used for display
    currency, setCurrency, priceText, introText, otherPriceText, kwdText, usdText,
    isPremium, premiumUntil, introUsed, refresh,
    skyChatsLeft, useSkyChat,
    dailyOpen, dailyFreeLeft, claimDaily,
    giftClaimed, showGift, downloadGift,
    showUpgrade, closeUpgrade,
    onChange: fn => listeners.push(fn)
  };

  // Check the account's Premium status when the page opens, and again when someone comes back to the tab.
  if (typeof document !== 'undefined') {
    const start = () => { refresh(); handleReturn(); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start, 0);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
    root.addEventListener('storage', e => { if (e.key === 'kindSkinAccount') refresh(); });
    document.addEventListener('kindskin:tour-start', closeUpgrade);   // the tour needs to point at the page, so this window steps aside
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
