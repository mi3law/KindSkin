/* ════════════════════════════════════════════════════════════
   KindSkin · Premium                                js/ks-premium.js
   ────────────────────────────────────────────────────────────
   Free plan:
     • Sky (Vent chat): 3 chats per day — resets at midnight
     • Scenarios: pick any 3 of the 9
     • Lessons: locked
   Premium: everything unlimited.

   Safety first: crisis help in the Vent chat is ALWAYS free. If a
   message looks like an emergency, Sky shows crisis contacts even
   when the free chats are used up (see js/vent-chat.js).

   PAYMENTS ARE NOT CONNECTED YET. The "Try Premium (demo)" button
   unlocks Premium on this device only, so you can show the feature.
   To take real payments later you'd add a payment service (for
   example Stripe Checkout) and a server — and anyone under 18 needs
   a parent's permission to buy.

   Saved in this browser (localStorage):
     kindSkinPremium  { active, demo, since }
     kindSkinUsage    { day: 'YYYY-MM-DD', skyChats: n }
     kindSkinFreeScenarios  ['photo-day', …]   (the 3 free picks)
   ════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  const PRICE = '$2.99';            // shown on the upgrade screen — change it here
  const PERIOD = 'month';
  const FREE = { skyChats: 3, scenarios: 3 };
  const KEYS = { plan: 'kindSkinPremium', usage: 'kindSkinUsage', scenarios: 'kindSkinFreeScenarios' };

  const read = (k, fb) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v ?? fb; } catch { return fb; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } };
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const listeners = [];
  const changed = () => listeners.forEach(fn => { try { fn(); } catch (e) { console.warn(e); } });

  const isPremium = () => !!read(KEYS.plan, {}).active;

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
  // Returns true if the scenario can be opened (and uses up a free pick if needed).
  function claimScenario(id) {
    if (scenarioOpen(id)) return true;
    const list = freeScenarios();
    if (list.length >= FREE.scenarios) return false;
    write(KEYS.scenarios, [...list, id]);
    changed();
    return true;
  }

  /* ── Plan ── */
  function activateDemo() { write(KEYS.plan, { active: true, demo: true, since: today() }); changed(); }
  function cancel() { write(KEYS.plan, { active: false }); changed(); }

  /* ── Upgrade window ── */
  const REASONS = {
    sky: { emoji: '☁️', title: 'You’ve used your 3 free Sky chats today', sub: 'They reset at midnight. Premium gives you unlimited chats with Sky.' },
    scenario: { emoji: '🎭', title: 'You’ve used your 3 free scenarios', sub: 'Premium unlocks all 9 scenarios, so you can practise every tough moment.' },
    lesson: { emoji: '📚', title: 'Lessons are part of Premium', sub: 'Illustrated, research-backed lessons, quizzes, first-aid cards and printables.' },
    general: { emoji: '✨', title: 'KindSkin Premium', sub: 'Everything in KindSkin, with no limits.' }
  };
  const PERKS = [
    ['☁️', 'Unlimited Sky chats', 'Free: 3 a day'],
    ['🎭', 'All 9 scenarios', 'Free: any 3'],
    ['📚', 'Every lesson', 'Comics, quizzes, first-aid cards'],
    ['🖨️', 'Printables', 'Wallpapers, mirror notes, habit trackers']
  ];

  let modal = null;
  function closeUpgrade() { if (modal) { modal.remove(); modal = null; document.body.style.overflow = ''; } }
  function showUpgrade(reason = 'general') {
    closeUpgrade();
    const r = REASONS[reason] || REASONS.general, on = isPremium();
    modal = document.createElement('div');
    modal.className = 'fixed inset-0 z-[70] flex items-end justify-center overflow-y-auto bg-slate-900/40 p-3 backdrop-blur-sm sm:items-center sm:p-6';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'premiumTitle');
    modal.innerHTML = `
      <div class="relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl" style="animation: ksUp .35s cubic-bezier(.22,1,.36,1) both">
        <div class="bg-gradient-to-br from-pink-50 via-white to-violet-50 px-6 pb-5 pt-6">
          <button type="button" data-premium="close" class="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full text-slate-400 hover:bg-white hover:text-slate-700" aria-label="Close">✕</button>
          <span class="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">✨ Premium</span>
          <h2 id="premiumTitle" class="mt-3 text-xl font-extrabold leading-snug text-slate-900">${on ? 'You have Premium 🎉' : `${r.emoji} ${r.title}`}</h2>
          <p class="mt-1 text-sm text-slate-500">${on ? 'Everything is unlocked on this device.' : r.sub}</p>
        </div>
        <div class="px-6 py-5">
          <ul class="space-y-3">${PERKS.map(([e, t, s]) => `
            <li class="flex items-center gap-3"><span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-slate-50 text-lg" aria-hidden="true">${e}</span>
              <span class="min-w-0 flex-1"><span class="block text-sm font-bold text-slate-800">${t}</span><span class="block text-xs text-slate-500">${s}</span></span>
              <span class="grid h-5 w-5 place-items-center rounded-full bg-emerald-100 text-[11px] font-extrabold text-emerald-700" aria-hidden="true">✓</span></li>`).join('')}
          </ul>
          ${on ? `
            <button type="button" data-premium="cancel" class="mt-6 w-full rounded-full border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50">Turn off Premium (demo)</button>` : `
            <p class="mt-6 text-center"><span class="text-3xl font-extrabold tracking-tight text-slate-900">${PRICE}</span><span class="text-sm font-semibold text-slate-500"> / ${PERIOD}</span></p>
            <button type="button" data-premium="buy" class="mt-3 w-full rounded-full bg-pink-500 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-pink-600 active:scale-95">Get Premium</button>
            <div data-premium-note class="hidden mt-3 rounded-2xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
              <b>Payments aren’t switched on yet.</b> For now you can try Premium for free on this device.
              <button type="button" data-premium="demo" class="mt-2 block w-full rounded-full bg-slate-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-800">Try Premium free (demo)</button>
            </div>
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
      if (a === 'buy') { modal.querySelector('[data-premium-note]').classList.remove('hidden'); b.classList.add('hidden'); }
      if (a === 'demo') { activateDemo(); closeUpgrade(); }
      if (a === 'cancel') { cancel(); closeUpgrade(); }
    });
    modal.addEventListener('keydown', e => { if (e.key === 'Escape') closeUpgrade(); });
    (modal.querySelector('[data-premium="buy"], [data-premium="cancel"]') || modal).focus();
  }

  root.KindSkinPremium = {
    PRICE, PERIOD, FREE,
    isPremium, skyChatsLeft, useSkyChat,
    scenarioOpen, scenarioPicksLeft, claimScenario, freeScenarios,
    activateDemo, cancel, showUpgrade, closeUpgrade,
    onChange: fn => listeners.push(fn)
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
