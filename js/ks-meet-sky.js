/* ════════════════════════════════════════════════════════════
   KindSkin · Meet Sky                              js/ks-meet-sky.js
   ────────────────────────────────────────────────────────────
   A little surprise the first time someone gets Premium:
     1. Night: a mystery cloud giggles. Tap it 3 times to tickle it.
     2. Sunrise: "New character unlocked", Sky drops in with confetti
        and a character card.
     3. Kumi and Sky say hello and show what Sky can do.
   Then the welcome gift opens (js/ks-premium.js).

   To change the words, edit GIGGLES, TRAITS, HELLO and POWERS.
   Saved in this browser: kindSkinMetSky (list of accounts that have met Sky).
   See it again: KindSkinMeetSky.show() in the browser console.
   ════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  const MET = 'kindSkinMetSky';
  const GIGGLES = ['Wait… did that cloud just giggle?', 'Hee hee! That tickles!', 'Okay, okay! One more and I’m coming out!'];
  const TAPS = GIGGLES.length;     // one tickle per line
  const TRAITS = [
    ['Loves', 'Big feelings, small steps'],
    ['Superpower', 'Never, ever judges'],
    ['Weakness', 'Being tickled']
  ];
  const HELLO = [
    ['buddy', 'Sky, meet our newest friend!'],
    ['sky', 'Hi! I’ve been floating around waiting for you.'],
    ['sky', 'You tap, I listen. No typing needed.']
  ];
  const POWERS = [
    ['chat', 'Let it out'],
    ['bulb', 'Get ideas'],
    ['wind', 'Breathe with me']
  ];

  // Remembered per account (a list of usernames), so every new Premium account gets the surprise once.
  const who = () => { try { const s = JSON.parse(localStorage.getItem('kindSkinAccount') || 'null'); return (s && s.username) || 'guest'; } catch { return 'guest'; } };
  const metList = () => { try { const v = JSON.parse(localStorage.getItem(MET) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
  const met = () => metList().includes(who());
  const markMet = () => { try { localStorage.setItem(MET, JSON.stringify([...new Set([...metList(), who()])])); } catch { /* storage blocked */ } };
  const calm = () => root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const between = (a, b) => a + Math.random() * (b - a);

  const CSS = `
    .ks-meet{position:fixed;inset:0;z-index:95;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;color:#fff;background:linear-gradient(180deg,#1E1B4B 0%,#3730A3 60%,#6366F1 100%)}
    .ks-meet.is-day{color:#0F172A;background:linear-gradient(180deg,#7DD3FC 0%,#BAE6FD 45%,#EEF2FF 80%,#FEF3C7 100%)}
    .ks-meet-sky-bg{position:fixed;inset:0;overflow:hidden;pointer-events:none}
    .ks-meet-star{position:absolute;border-radius:50%;background:#FEF9C3;animation:ksMeetStar 2.4s ease-in-out infinite}
    .ks-meet.is-day .ks-meet-star{display:none}
    .ks-meet-puff{position:absolute;height:34px;width:120px;border-radius:99px;background:rgba(255,255,255,.12);animation:ksMeetFloat 7s ease-in-out infinite alternate}
    .ks-meet.is-day .ks-meet-puff{background:rgba(255,255,255,.6)}
    .ks-meet-page{position:relative;display:flex;min-height:100%;flex-direction:column;align-items:center;justify-content:center;padding:64px 20px 32px;text-align:center}
    .ks-meet-in{animation:ksMeetIn .5s cubic-bezier(.2,.8,.3,1.2) both}
    .ks-meet-cloud{position:relative;display:grid;place-items:center;border-radius:50%;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
    .ks-meet,.ks-meet button:focus{outline:none}
    .ks-meet.uses-keys button:focus{outline:4px solid #FBBF24;outline-offset:4px}
    .ks-meet-hidden{filter:brightness(0) invert(1);opacity:.4;transition:opacity .3s;animation:ksMeetFloat 1.8s ease-in-out infinite alternate}
    .ks-meet-cloud[data-taps="1"] .ks-meet-hidden{opacity:.6}
    .ks-meet-cloud[data-taps="2"] .ks-meet-hidden{opacity:.8}
    .ks-meet-mark{position:absolute;inset:0;display:grid;place-items:center;padding-top:20px;font-size:80px;font-weight:800;color:#312E81}
    .ks-meet-wiggle{animation:ksMeetWiggle .45s ease-in-out}
    .ks-meet-drop{animation:ksMeetDrop 1s cubic-bezier(.3,.8,.4,1) both}
    .ks-meet-ray{position:absolute;left:50%;top:50%;height:300px;width:300px;margin:-150px 0 0 -150px;border-radius:50%;background:repeating-conic-gradient(rgba(255,255,255,.55) 0 14deg,transparent 14deg 30deg);-webkit-mask-image:radial-gradient(closest-side,#000 35%,transparent);mask-image:radial-gradient(closest-side,#000 35%,transparent);animation:ksMeetSpin 22s linear infinite}
    .ks-meet-confetti{position:fixed;top:-20px;z-index:1;pointer-events:none;animation:ksMeetFall 2.6s ease-in both}
    @keyframes ksMeetIn{from{opacity:0;transform:translateY(14px) scale(.94)}to{opacity:1;transform:none}}
    @keyframes ksMeetStar{0%,100%{opacity:.25}50%{opacity:1}}
    @keyframes ksMeetFloat{from{transform:translateY(-7px)}to{transform:translateY(7px)}}
    @keyframes ksMeetWiggle{20%{transform:rotate(-11deg) scale(1.08)}50%{transform:rotate(10deg) scale(1.12)}80%{transform:rotate(-5deg)}}
    @keyframes ksMeetDrop{0%{opacity:0;transform:translateY(-65vh) rotate(-14deg)}55%{opacity:1;transform:translateY(16px) scale(1.14,.86)}75%{transform:translateY(-14px) scale(.96,1.05)}100%{opacity:1;transform:none}}
    @keyframes ksMeetSpin{to{transform:rotate(360deg)}}
    @keyframes ksMeetFall{to{opacity:.2;transform:translateY(110vh) rotate(620deg)}}
    .ks-meet-next{position:sticky;bottom:12px;z-index:1}
    @media (max-height:700px){
      .ks-meet-page{padding-top:56px;padding-bottom:16px}
      .ks-meet-pair svg{height:88px;width:88px}
      .ks-meet-page .ks-meet-next{margin-top:16px}
    }
    @media (max-height:600px){
      .ks-meet-page{padding-top:48px;padding-bottom:12px}
      .ks-meet-page>h2{font-size:24px;line-height:30px}
      .ks-meet-page>.ks-meet-pair{margin-top:4px}
      .ks-meet-pair svg{height:64px;width:64px}
      .ks-meet-page>div .rounded-3xl{padding-top:5px;padding-bottom:5px}
      .ks-meet-page>ul{margin-top:10px}
      .ks-meet-page>ul li,.ks-meet-page>dl>div{padding-top:7px;padding-bottom:7px}
      .ks-meet-page .ks-meet-next{margin-top:8px;padding-top:11px;padding-bottom:11px}
    }
    @media (prefers-reduced-motion:reduce){.ks-meet *{animation:none!important;transition:none!important}}`;

  function addStyle() {
    if (document.getElementById('ksMeetCss')) return;
    const st = document.createElement('style');
    st.id = 'ksMeetCss';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ── Drawings ── */
  const sky = (cls, mood) => (root.KindSkinArt ? root.KindSkinArt.sky(cls, mood) : '');
  const buddy = (cls, mood, opt = {}) => (root.KindSkinArt
    ? `<svg viewBox="38 24 124 126" class="${cls}" aria-hidden="true">${root.KindSkinArt.kumi(100, 96, 1.2, mood, opt)}</svg>` : '');
  const icon = name => (root.KindSkinIcons ? `<span class="ks-ico text-2xl" aria-hidden="true">${root.KindSkinIcons.svgFor(name)}</span>` : '');

  function backdrop() {
    const stars = Array.from({ length: 36 }, () => {
      const size = between(2, 5);
      return `<span class="ks-meet-star" style="left:${between(0, 100)}%;top:${between(0, 80)}%;width:${size}px;height:${size}px;animation-delay:-${between(0, 2.4)}s"></span>`;
    }).join('');
    const puffs = [[-6, 16], [78, 10], [8, 76], [72, 66]]
      .map(([x, y], i) => `<span class="ks-meet-puff" style="left:${x}%;top:${y}%;animation-delay:-${i * 1.7}s"></span>`).join('');
    return `<div class="ks-meet-sky-bg" aria-hidden="true">${stars}${puffs}</div>`;
  }

  /* ── The three pages ── */
  const BIG_BUTTON = 'ks-meet-next mt-7 w-full max-w-xs rounded-full bg-pink-500 px-6 py-3.5 text-base font-extrabold text-white shadow-lg transition hover:bg-pink-600 active:scale-95';

  const nightPage = () => `
    <div class="ks-meet-page">
      <p class="text-[11px] font-extrabold uppercase tracking-[.2em] text-amber-200">Premium surprise</p>
      <h2 id="meetTitle" class="mt-2 text-3xl font-extrabold leading-tight">Someone is hiding in the clouds…</h2>
      <button type="button" data-meet="tickle" data-taps="0" class="ks-meet-cloud mt-6" aria-label="Tickle the mystery cloud">
        <span class="ks-meet-hidden">${sky('h-48 w-48', 'happy')}</span>
        <span class="ks-meet-mark" aria-hidden="true">?</span>
      </button>
      <div class="mt-1 flex gap-2" aria-hidden="true">${Array.from({ length: TAPS }, () => '<span data-meet-dot class="h-2.5 w-2.5 rounded-full bg-white/30"></span>').join('')}</div>
      <p class="mt-3 text-sm font-bold text-indigo-100">Tap the cloud to tickle it</p>
      <div class="mt-6 flex w-full max-w-sm items-end gap-2 text-start">
        <span class="shrink-0">${buddy('h-20 w-20', 'wow')}</span>
        <p data-meet-line aria-live="polite" class="ks-meet-in min-w-0 flex-1 rounded-3xl rounded-es-md bg-white px-4 py-3 text-sm font-bold text-slate-800">${GIGGLES[0]}</p>
      </div>
    </div>`;

  const revealPage = () => `
    <div class="ks-meet-page">
      <p class="ks-meet-in rounded-full bg-gradient-to-r from-amber-300 to-yellow-200 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-amber-900 shadow-sm">New character unlocked!</p>
      <div class="relative mt-2">
        <span class="ks-meet-ray" aria-hidden="true"></span>
        <div class="ks-meet-drop relative">${sky('h-48 w-48', 'wave')}</div>
      </div>
      <h2 id="meetTitle" class="ks-meet-in text-5xl font-extrabold text-sky-900" style="animation-delay:.7s">Sky</h2>
      <p class="ks-meet-in mt-1 text-base font-bold text-sky-800" style="animation-delay:.85s">Professional listener. Part-time cloud.</p>
      <dl class="ks-meet-in mt-5 w-full max-w-xs divide-y divide-sky-100 rounded-3xl bg-white/85 px-5 py-1 text-sm shadow-lg" style="animation-delay:1s">
        ${TRAITS.map(([name, value]) => `<div class="flex justify-between gap-3 py-3"><dt class="font-extrabold text-sky-600">${name}</dt><dd class="text-end font-bold text-slate-700">${value}</dd></div>`).join('')}
      </dl>
      <button type="button" data-meet="hello" class="ks-meet-in ${BIG_BUTTON}" style="animation-delay:1.2s">Say hi back!</button>
    </div>`;

  const helloPage = finalLabel => `
    <div class="ks-meet-page">
      <h2 id="meetTitle" class="text-3xl font-extrabold text-sky-900">You’re a team now</h2>
      <div class="ks-meet-pair mt-3 flex items-end justify-center" aria-hidden="true">
        <span class="ks-bob">${buddy('h-28 w-28', 'happy', { wave: true })}</span>
        <span class="ks-bob ks-d2">${sky('h-32 w-32', 'wave')}</span>
      </div>
      <div class="mt-4 w-full max-w-sm space-y-2">
        ${HELLO.map(([who, line], i) => `
          <div class="ks-meet-in flex ${who === 'sky' ? 'justify-end' : 'justify-start'}" style="animation-delay:${.2 + i * .6}s">
            <div class="max-w-[85%] rounded-3xl px-4 py-2.5 text-start text-sm shadow-sm ${who === 'sky' ? 'rounded-ee-md bg-sky-500 text-white' : 'rounded-es-md bg-white text-slate-700'}">
              <p class="text-[11px] font-extrabold ${who === 'sky' ? 'text-sky-100' : 'text-pink-500'}">${who === 'sky' ? 'Sky' : 'Kumi'}</p>
              <p class="font-semibold">${line}</p>
            </div>
          </div>`).join('')}
      </div>
      <ul class="ks-meet-in mt-5 grid w-full max-w-sm grid-cols-3 gap-2" style="animation-delay:1.9s">
        ${POWERS.map(([name, label]) => `<li class="flex flex-col items-center gap-1.5 rounded-2xl bg-white/80 px-2 py-3 text-xs font-extrabold leading-tight text-slate-700">${icon(name)}<span>${label}</span></li>`).join('')}
      </ul>
      <p class="mt-3 text-xs font-semibold text-slate-600">Sky is a friendly cloud, not a doctor or therapist.</p>
      <button type="button" data-meet="done" class="ks-meet-in ${BIG_BUTTON}" style="animation-delay:2.1s">${finalLabel}</button>
    </div>`;

  function confetti(box) {
    if (calm()) return;
    const colours = ['#F472B6', '#38BDF8', '#FCD34D', '#A78BFA', '#34D399', '#FFFFFF'];
    for (let i = 0; i < 60; i++) {
      const bit = document.createElement('span');
      bit.className = 'ks-meet-confetti';
      bit.setAttribute('aria-hidden', 'true');
      bit.style.cssText = `left:${between(0, 100)}%;width:${between(7, 12)}px;height:${between(8, 14)}px;border-radius:${i % 3 ? '3px' : '50%'};background:${colours[i % colours.length]};animation-delay:${between(0, .8)}s`;
      box.appendChild(bit);
      setTimeout(() => bit.remove(), 3600);
    }
  }

  /* ── Showing it ──
     finalLabel: the last button's words.
     onDone(skipped): runs after the last button, Skip, or Esc. */
  let current = null;
  function show({ finalLabel = 'Start exploring', onDone } = {}) {
    if (current) return;
    addStyle();
    root.KindSkinVent?.close();    // Sky's preview may be open underneath
    const box = document.createElement('div');
    box.className = 'ks-meet no-print';
    box.tabIndex = -1;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-labelledby', 'meetTitle');
    box.innerHTML = `${backdrop()}<div data-meet-stage class="relative h-full"></div>
      <button type="button" data-meet="skip" class="fixed end-3 top-3 z-[2] rounded-full bg-white/90 px-4 py-2 text-xs font-extrabold text-slate-600 shadow-sm hover:bg-white">Skip</button>`;
    document.body.appendChild(box);
    document.body.style.overflow = 'hidden';
    current = box;
    const stage = box.querySelector('[data-meet-stage]');
    let taps = 0, revealTimer = null;

    const go = html => {
      stage.innerHTML = html;
      box.scrollTop = 0;
      stage.querySelector('button')?.focus({ preventScroll: true });
    };
    const finish = skipped => {
      clearTimeout(revealTimer);
      markMet();
      box.remove();
      current = null;
      document.body.style.overflow = '';
      if (onDone) onDone(skipped);
    };
    const reveal = () => {
      box.classList.add('is-day');
      go(revealPage());
      confetti(box);
    };
    const tickle = cloud => {
      if (taps >= TAPS) return;
      taps += 1;
      cloud.dataset.taps = taps;
      cloud.classList.remove('ks-meet-wiggle'); void cloud.offsetWidth; cloud.classList.add('ks-meet-wiggle');
      box.querySelectorAll('[data-meet-dot]').forEach((dot, i) => { dot.className = `h-2.5 w-2.5 rounded-full ${i < taps ? 'bg-amber-300' : 'bg-white/30'}`; });
      if (taps < TAPS) box.querySelector('[data-meet-line]').textContent = GIGGLES[taps];
      else revealTimer = setTimeout(reveal, calm() ? 0 : 420);
    };

    box.addEventListener('click', e => {
      if (e.detail) box.classList.remove('uses-keys');   // a real tap or click
      const b = e.target.closest('[data-meet]');
      if (!b) return;
      const action = b.dataset.meet;
      if (action === 'tickle') tickle(b);
      if (action === 'hello') go(helloPage(finalLabel));
      if (action === 'done') finish(false);
      if (action === 'skip') finish(true);
    });
    box.addEventListener('keydown', e => {
      box.classList.add('uses-keys');   // focus rings only for people using a keyboard
      if (e.key === 'Escape') { e.stopPropagation(); finish(true); }
      if (e.key !== 'Tab') return;      // keep the keyboard inside this window
      const list = [...box.querySelectorAll('button')], first = list[0], last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    go(nightPage());
  }

  root.KindSkinMeetSky = { show, met };
})(window);
