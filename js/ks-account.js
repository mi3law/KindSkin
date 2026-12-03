/* ════════════════════════════════════════════════════════════
   KindSkin · Accounts (log in / sign up)              js/ks-account.js
   ────────────────────────────────────────────────────────────
   Anyone can look around KindSkin. To SAVE things, people sign up or
   log in as the last step of building their profile (app.html → the
   "Your account" step). Then:
     • everything KindSkin saves in this browser is also saved to their
       account (a moment after each change), and
     • logging in on another phone or laptop brings it all back.

   The account server is chatbot/worker.js + chatbot/accounts.js.
   Its address goes in window.KINDSKIN_CONFIG.accountEndpoint (or
   statsEndpoint — it's the same server). Until it's set, the log-in
   window explains that accounts aren't switched on yet and offers
   "Continue on this device".

   Usernames only, no email (users are teens). A forgotten password
   can't be reset, so the sign-up screen says to keep it somewhere safe.

   Used by app.html:  KindSkinAccount.mountForm(element, { onDone })  — the form inside the profile
   ════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  const SESSION = 'kindSkinAccount';          // { username, token } — this device only
  const LOCAL_ONLY = 'kindSkinLocalOnly';     // "continue on this device" while accounts are off
  const NO_SYNC = new Set([SESSION, LOCAL_ONLY, 'kindSkinInstallHidden', 'kindSkinSyncedAt']);
  const Art = root.KindSkinArt;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const store = root.localStorage;
  const get = k => { try { return store.getItem(k); } catch { return null; } };
  const set = (k, v) => { try { store.setItem(k, v); } catch { /* storage full or blocked */ } if (k === SESSION) premiumCheck(); };
  const del = k => { try { store.removeItem(k); } catch { /* ignore */ } if (k === SESSION) premiumCheck(); };
  // Premium belongs to the account: re-check it whenever someone logs in or out (js/ks-premium.js).
  // The page hears about it too (kindskin:account), e.g. to hide the 'you are exploring' strip.
  const premiumCheck = () => setTimeout(() => { if (root.KindSkinPremium) root.KindSkinPremium.refresh(); root.dispatchEvent(new CustomEvent('kindskin:account')); }, 0);

  const base = () => { const c = root.KINDSKIN_CONFIG || {}; return String(c.accountEndpoint || c.statsEndpoint || '').trim().replace(/\/+$/, ''); };
  const enabled = () => !!base();
  const session = () => { try { const s = JSON.parse(get(SESSION) || 'null'); return s && s.token ? s : null; } catch { return null; } };
  const loggedIn = () => !!session();
  // Allowed to save? Logged in — or accounts are off and they chose "this device".
  const ready = () => loggedIn() || (!enabled() && get(LOCAL_ONLY) === '1');

  /* ── Talking to the server ── */
  async function api(path, { method = 'GET', body, token } = {}) {
    const res = await fetch(base() + path, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      keepalive: method === 'PUT'
    });
    let data = {};
    try { data = await res.json(); } catch { /* empty */ }
    if (!res.ok) { const e = new Error(data.error || 'HTTP ' + res.status); e.code = data.error || 'network'; e.status = res.status; throw e; }
    return data;
  }

  /* ── What gets saved: every "kindSkin…" item in this browser ── */
  function collect() {
    const out = {};
    for (let i = 0; i < store.length; i++) {
      const k = store.key(i);
      if (k && k.startsWith('kindSkin') && !NO_SYNC.has(k)) out[k] = get(k);
    }
    return out;
  }

  // Joining two lists (e.g. check-ins saved on two devices): one copy of each item, newest wins.
  function mergeLists(a, b) {
    const idOf = x => (x && (x.id || x.date)) || JSON.stringify(x);
    const when = x => (x && (x.updatedAt || x.createdAt || x.at)) || 0;
    const map = new Map();
    for (const x of [...a, ...b]) { const k = idOf(x), old = map.get(k); if (!old || when(x) >= when(old)) map.set(k, x); }
    return [...map.values()];
  }
  function merge(server, local) {
    const out = { ...local, ...server };   // single values: the account's copy wins
    for (const k of Object.keys(local)) {
      if (!(k in server)) continue;
      let a, b;
      try { a = JSON.parse(server[k]); b = JSON.parse(local[k]); } catch { continue; }
      if (Array.isArray(a) && Array.isArray(b)) {
        const m = mergeLists(a, b);
        if (m.length && m.every(x => x && x.date)) m.sort((x, y) => (x.date < y.date ? -1 : 1));
        out[k] = JSON.stringify(m);
      }
    }
    return out;
  }

  let pushing = false, pushAgain = false, pushTimer = null;
  async function push() {
    const s = session();
    if (!s || !enabled()) return;
    if (pushing) { pushAgain = true; return; }
    pushing = true;
    try {
      const r = await api('/data', { method: 'PUT', token: s.token, body: { data: collect() } });
      set('kindSkinSyncedAt', String(r.savedAt || Date.now()));
      updateButtons();
    } catch (e) {
      if (e.status === 401) { del(SESSION); updateButtons(); }   // logged out on the server
      else console.warn('KindSkin: saving to your account failed — will try again', e);
    } finally {
      pushing = false;
      if (pushAgain) { pushAgain = false; schedule(); }
    }
  }
  const schedule = () => { clearTimeout(pushTimer); pushTimer = setTimeout(push, 1500); };

  // Notice every change KindSkin saves, so it can be sent to the account.
  const realSet = Storage.prototype.setItem, realRemove = Storage.prototype.removeItem;
  Storage.prototype.setItem = function (k, v) { realSet.call(this, k, v); if (this === store && String(k).startsWith('kindSkin') && !NO_SYNC.has(k) && loggedIn()) schedule(); };
  Storage.prototype.removeItem = function (k) { realRemove.call(this, k); if (this === store && String(k).startsWith('kindSkin') && !NO_SYNC.has(k) && loggedIn()) schedule(); };
  // Leaving the page with an unsaved change → send it now.
  root.addEventListener('pagehide', () => { if (pushTimer) { clearTimeout(pushTimer); push(); } });

  /* ── After logging in: bring the account's data onto this device ── */
  async function syncAfterLogin(token) {
    const r = await api('/data', { token });
    const server = (r.data && r.data.keys) || {};
    const local = collect();
    const combined = Object.keys(server).length ? merge(server, local) : local;
    for (const [k, v] of Object.entries(combined)) if (get(k) !== v) realSet.call(store, k, v);
    await push();
    try { return !!(server.kindSkinProfile && JSON.parse(server.kindSkinProfile).setupDone); } catch { return false; }
  }

  async function signIn(mode, username, password) {
    const r = await api(mode === 'signup' ? '/auth/signup' : '/auth/login', { method: 'POST', body: { username, password } });
    set(SESSION, JSON.stringify({ username: r.username, token: r.token }));
    premiumCheck();
    del(LOCAL_ONLY);
    const restored = await syncAfterLogin(r.token);
    updateButtons();
    return { username: r.username, restored };   // restored: the account already had a profile
  }

  // Logging out clears KindSkin from this device (it's safe in the account),
  // so the next person on a shared phone or laptop can't see it.
  async function logOut() {
    const s = session();
    if (s) { clearTimeout(pushTimer); try { await push(); await api('/auth/logout', { method: 'POST', token: s.token }); } catch { /* already logged out */ } }
    const keep = get('kindSkinLang');
    Object.keys(collect()).forEach(k => realRemove.call(store, k));
    del(SESSION); del('kindSkinSyncedAt');
    if (keep) set('kindSkinLang', keep);
    location.reload();
  }

  async function deleteAccount() {
    const s = session();
    if (!s) return;
    await api('/account', { method: 'DELETE', token: s.token });
    Object.keys(collect()).forEach(k => realRemove.call(store, k));
    del(SESSION); del('kindSkinSyncedAt');
    location.reload();
  }

  /* ── The window ── */
  const ERRORS = {
    bad_username: 'Usernames are 3–24 characters: letters, numbers, dots or underscores.',
    bad_password: 'Passwords need at least 8 characters.',
    username_taken: 'That username is taken. Try another one.',
    wrong_login: 'That username and password don’t match.',
    rate_limited: 'Too many tries. Wait a minute, then try again.',
    accounts_not_configured: 'Accounts aren’t switched on yet on the server.',
    network: 'Couldn’t reach KindSkin. Check your internet and try again.'
  };

  let box = null, after = null, mode = 'signup';
  function close() { if (box) { box.remove(); box = null; document.body.style.overflow = ''; } }

  function formHTML(m = mode, labels = {}) {
    const signup = m === 'signup';
    return `
      <div class="flex rounded-full bg-slate-100 p-1 text-sm font-extrabold" role="tablist">
        <button type="button" role="tab" aria-selected="${signup}" data-acct-mode="signup" class="flex-1 rounded-full px-3 py-2 transition ${signup ? 'bg-white text-pink-600 shadow-sm' : 'text-slate-500'}">Sign up</button>
        <button type="button" role="tab" aria-selected="${!signup}" data-acct-mode="login" class="flex-1 rounded-full px-3 py-2 transition ${!signup ? 'bg-white text-pink-600 shadow-sm' : 'text-slate-500'}">Log in</button>
      </div>
      <form data-acct-form class="mt-4 space-y-3" novalidate>
        <label class="block"><span class="text-sm font-bold text-slate-700">Username</span>
          <input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="24" required dir="ltr"
            class="mt-1 w-full rounded-2xl border-2 border-pink-100 bg-white px-4 py-3 text-base text-slate-800 focus:border-pink-300 focus:outline-none focus:ring-4 focus:ring-pink-100" placeholder="e.g. sunny_skies"></label>
        <label class="block"><span class="text-sm font-bold text-slate-700">Password</span>
          <span class="relative mt-1 block" dir="ltr"><!-- passwords are typed left-to-right; the Show button sits on the right in both languages -->
            <input name="password" type="password" autocomplete="${signup ? 'new-password' : 'current-password'}" minlength="8" maxlength="200" required dir="ltr"
              class="w-full rounded-2xl border-2 border-pink-100 bg-white px-4 py-3 pe-16 text-base text-slate-800 focus:border-pink-300 focus:outline-none focus:ring-4 focus:ring-pink-100" placeholder="${signup ? 'At least 8 characters' : ''}">
            <button type="button" data-acct-show class="absolute end-2 top-1/2 -translate-y-1/2 rounded-full px-2.5 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100">Show</button>
          </span></label>
        ${signup ? '<p class="rounded-2xl bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-800">No email needed. Keep your password somewhere safe — without an email it can’t be reset.</p>' : ''}
        <p data-acct-error class="hidden rounded-2xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700" role="alert"></p>
        <button type="submit" class="w-full rounded-full bg-pink-500 px-4 py-3 text-sm font-extrabold text-white shadow hover:bg-pink-600 disabled:opacity-60">${signup ? (labels.signup || 'Create my account') : (labels.login || 'Log in')}</button>
      </form>`;
  }

  function offHTML() {
    return `
      <div class="rounded-2xl bg-sky-50 px-4 py-3 text-sm leading-relaxed text-sky-900">
        <p class="font-extrabold">Accounts aren’t switched on yet</p>
        <p class="mt-1">For now, KindSkin can save everything on this device only. Once accounts are on, you’ll be able to sign up and use your data anywhere.</p>
      </div>
      <button type="button" data-acct-local class="mt-4 w-full rounded-full bg-pink-500 px-4 py-3 text-sm font-extrabold text-white shadow hover:bg-pink-600">Continue on this device</button>`;
  }

  function render() {
    box.querySelector('[data-acct-body]').innerHTML = enabled() ? formHTML() : offHTML();
    const u = box.querySelector('input[name="username"]');
    if (u) u.focus({ preventScroll: true });
  }

  // Show the log-in window. `next` runs after they log in (or choose "this device").
  function open(reason, next) {
    after = typeof next === 'function' ? next : null;
    close();
    box = document.createElement('div');
    box.className = 'no-print fixed inset-0 z-[75] flex flex-col overflow-y-auto overscroll-contain bg-slate-900/40 p-3 backdrop-blur-sm sm:p-6 ks-sheet';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'acctTitle');
    const why = reason === 'checkin' ? 'Log in to save your check-in.' : reason === 'profile' ? 'Log in to save your profile.' : 'Log in to keep your KindSkin data safe.';
    box.innerHTML = `
      <div class="ks-rise w-full max-w-md overflow-hidden rounded-[2rem] bg-white shadow-2xl">
        <div class="relative flex items-center gap-3 bg-gradient-to-br from-pink-100 via-rose-50 to-sky-100 px-5 pb-4 pt-5">
          <div class="shrink-0 ks-bob">${Art ? Art.scene('welcome', 'h-20 w-24') : ''}</div>
          <div class="min-w-0">
            <h2 id="acctTitle" class="text-xl font-extrabold leading-tight text-slate-900">Your KindSkin account</h2>
            <p class="mt-1 text-sm text-slate-600">${why}</p>
          </div>
          <button type="button" data-acct-close class="absolute end-3 top-3 grid h-8 w-8 place-items-center rounded-full bg-white/80 text-sm font-bold text-slate-500 hover:bg-white" aria-label="Close">✕</button>
        </div>
        <div class="px-5 pb-5 pt-4">
          <div data-acct-body></div>
          <ul class="mt-4 space-y-1.5 text-xs text-slate-500">
            <li class="flex gap-2"><span aria-hidden="true" class="text-emerald-500">✓</span><span>Look around without an account. You only need one to save.</span></li>
            <li class="flex gap-2"><span aria-hidden="true" class="text-emerald-500">✓</span><span>Your check-ins are saved to your account, so they’re there on any device.</span></li>
            <li class="flex gap-2"><span aria-hidden="true" class="text-emerald-500">✓</span><span>Never shared or sold. You can delete your account any time.</span></li>
          </ul>
        </div>
      </div>`;
    document.body.appendChild(box);
    document.body.style.overflow = 'hidden';
    render();
    box.addEventListener('click', onClick);
    box.addEventListener('submit', onSubmit);
    box.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  }

  function onClick(e) {
    if (e.target === box || e.target.closest('[data-acct-close]')) { close(); return; }
    const m = e.target.closest('[data-acct-mode]');
    if (m) { mode = m.dataset.acctMode; render(); return; }
    const show = e.target.closest('[data-acct-show]');
    if (show) { const p = box.querySelector('input[name="password"]'); const hidden = p.type === 'password'; p.type = hidden ? 'text' : 'password'; show.textContent = hidden ? 'Hide' : 'Show'; return; }
    if (e.target.closest('[data-acct-local]')) { set(LOCAL_ONLY, '1'); const n = after; close(); updateButtons(); if (n) n(); return; }
    if (e.target.closest('[data-acct-logout]')) { logOut(); return; }
    if (e.target.closest('[data-acct-delete]')) {
      const b = e.target.closest('[data-acct-delete]');
      if (b.dataset.sure !== '1') { b.dataset.sure = '1'; b.textContent = 'Tap again to delete everything'; return; }
      deleteAccount().catch(() => { b.textContent = 'Couldn’t delete. Try again.'; b.dataset.sure = ''; });
    }
  }

  async function onSubmit(e) {
    e.preventDefault();
    const f = e.target.closest('[data-acct-form]');
    if (!f) return;
    const err = box.querySelector('[data-acct-error]');
    const btn = f.querySelector('button[type="submit"]');
    const username = f.username.value.trim().toLowerCase(), password = f.password.value;
    const fail = code => { err.textContent = ERRORS[code] || ERRORS.network; err.classList.remove('hidden'); btn.disabled = false; };
    if (!/^[a-z0-9_.]{3,24}$/.test(username)) return fail('bad_username');
    if (password.length < 8) return fail('bad_password');
    btn.disabled = true;
    try {
      await signIn(mode, username, password);
      const n = after;
      close();
      if (n) n();
    } catch (ex) { fail(ex.code); }
  }

  /* The sign-up / log-in form inside another element (used by the profile's
     "Your account" step). onDone({ mode, username, restored }) runs after it works. */
  function mountForm(host, { onDone, labels, startMode = 'signup' } = {}) {
    let m = startMode;
    const draw = () => {
      host.innerHTML = formHTML(m, labels);
      const u = host.querySelector('input[name="username"]');
      if (u) u.focus({ preventScroll: true });
    };
    draw();
    if (host.__acct) { host.removeEventListener('click', host.__acct.click); host.removeEventListener('submit', host.__acct.submit); }
    const click = e => {
      const b = e.target.closest('[data-acct-mode]');
      if (b) { m = b.dataset.acctMode; draw(); return; }
      const show = e.target.closest('[data-acct-show]');
      if (show) { const p = host.querySelector('input[name="password"]'); const hidden = p.type === 'password'; p.type = hidden ? 'text' : 'password'; show.textContent = hidden ? 'Hide' : 'Show'; }
    };
    const submit = async e => {
      e.preventDefault();
      const f = e.target.closest('[data-acct-form]');
      if (!f) return;
      const err = host.querySelector('[data-acct-error]'), btn = f.querySelector('button[type="submit"]');
      const username = f.username.value.trim().toLowerCase(), password = f.password.value;
      const fail = code => { err.textContent = ERRORS[code] || ERRORS.network; err.classList.remove('hidden'); btn.disabled = false; };
      if (!/^[a-z0-9_.]{3,24}$/.test(username)) return fail('bad_username');
      if (password.length < 8) return fail('bad_password');
      btn.disabled = true;
      try { const r = await signIn(m, username, password); if (onDone) onDone({ mode: m, ...r }); }
      catch (ex) { fail(ex.code); }
    };
    host.__acct = { click, submit };
    host.addEventListener('click', click);
    host.addEventListener('submit', submit);
    return { setMode(x) { m = x; draw(); } };
  }

  // Logged in → a small "your account" window instead.
  function openAccount() {
    const s = session();
    if (!s) { open('general'); return; }
    open('general');
    const at = Number(get('kindSkinSyncedAt'));
    box.querySelector('[data-acct-body]').innerHTML = `
      <div class="rounded-2xl bg-emerald-50 px-4 py-3">
        <p class="text-sm font-extrabold text-emerald-800">Logged in as <span dir="ltr" data-i18n-skip>${esc(s.username)}</span></p>
        <p class="mt-0.5 text-xs text-emerald-700">${at ? 'Everything is saved to your account.' : 'Saving to your account…'}</p>
      </div>
      <button type="button" data-acct-logout class="mt-4 w-full rounded-full bg-slate-900 px-4 py-3 text-sm font-extrabold text-white hover:bg-slate-700">Log out</button>
      <p class="mt-2 text-center text-[11px] text-slate-400">Logging out removes your data from this device. It stays safe in your account.</p>
      <button type="button" data-acct-delete class="mt-4 w-full rounded-full border-2 border-rose-200 px-4 py-2.5 text-xs font-extrabold text-rose-600 hover:bg-rose-50">Delete my account</button>`;
  }

  /* ── Buttons: <button data-account-btn> shows "Log in" or the username ── */
  function updateButtons() {
    const s = session();
    document.querySelectorAll('[data-account-btn]').forEach(b => {
      b.innerHTML = s
        ? `<span aria-hidden="true" class="h-2 w-2 rounded-full bg-emerald-500"></span><span class="hidden max-w-[7rem] truncate sm:inline" dir="ltr" data-i18n-skip>${esc(s.username)}</span>`
        : `🔐 <span class="hidden sm:inline">Log in</span>`;
      b.setAttribute('aria-label', s ? 'Your account' : 'Log in or sign up');
    });
  }
  document.addEventListener('click', e => { if (e.target.closest('[data-account-btn]')) openAccount(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', updateButtons); else updateButtons();

  // When they come back to the app, fetch anything saved from another device.
  if (loggedIn() && enabled()) {
    api('/data', { token: session().token }).then(r => {
      const keys = (r.data && r.data.keys) || {};
      const before = JSON.stringify(collect());
      const combined = merge(keys, collect());
      for (const [k, v] of Object.entries(combined)) if (get(k) !== v) realSet.call(store, k, v);
      if (JSON.stringify(collect()) !== before) root.dispatchEvent(new CustomEvent('kindskin:synced'));
      push();
    }).catch(e => { if (e.status === 401) { del(SESSION); updateButtons(); } });
  }

  root.KindSkinAccount = {
    enabled, loggedIn, ready, session,
    require(reason, next) { if (ready()) { next && next(); return; } open(reason, next); },
    open, openAccount, logOut, deleteAccount, push, mountForm,
    continueOnDevice() { set(LOCAL_ONLY, '1'); }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
