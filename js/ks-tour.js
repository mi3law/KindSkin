/* ════════════════════════════════════════════════════════════
   KindSkin · First-time tour & tab intros               js/ks-tour.js
   ────────────────────────────────────────────────────────────
   1. The tour: the first time someone opens the app, Kumi walks them
      around it. The screen dims and a spotlight moves from part to
      part (check-in, each tab, Sky, profile, language).
      Replay it any time with a button that has data-tour-start.
   2. Tab intros: the first time someone opens a tab (Patterns, Report…),
      a small card explains what they can do there.
   3. Celebrations: after a new check-in, Kumi cheers with the streak,
      the check-in count and confetti (milestones at 1, 3, 7, 14, 30).

   To change the words, edit STEPS and TAB_INTROS below.
   Saved in this browser: kindSkinTourDone, kindSkinTabIntros (and …Ar versions,
   so someone who switches to Arabic gets the tour once in Arabic too).
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const Art = window.KindSkinArt;
  // Remembered per language: switching to Arabic shows the tour (and tab intros) again, in Arabic.
  const LANG = window.KindSkinI18n && window.KindSkinI18n.isAr ? 'Ar' : '';
  const DONE_KEY = 'kindSkinTourDone' + LANG, INTRO_KEY = 'kindSkinTabIntros' + LANG;
  const read = (k, fb) => { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v ?? fb; } catch { return fb; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } };
  const art = (fn, ...a) => (Art && Art[fn] ? Art[fn](...a) : '');

  const STEPS = [
    { art: () => art('scene', 'welcome', 'h-36 w-44'), title: "Hi, I'm Kumi!", text: 'Let me show you around KindSkin. It takes about 30 seconds.', big: true },
    { el: '#checkinBtn', art: () => art('step', 'skin', 'h-16 w-20'), title: 'Your daily check-in', text: 'About a minute: your skin, how you feel, and your day. Check in daily and KindSkin starts spotting your patterns.' },
    { el: '#tabbtn-today', art: () => art('scene', 'welcome', 'h-16 w-20'), title: 'Today', text: "Your home base: today's check-in, your forecasts and today's lesson." },
    { el: '#tabbtn-patterns', art: () => art('scene', 'patterns', 'h-16 w-20'), title: 'Patterns', text: 'See how stress, sleep and screen time line up with your skin. It gets smarter with every check-in.' },
    { el: '#tabbtn-report', art: () => art('scene', 'report', 'h-16 w-20'), title: 'Report', text: 'A colourful monthly report you can show a parent or doctor.' },
    { el: '#tabbtn-scenarios', art: () => art('scene', 'scenarios', 'h-16 w-20'), title: 'Scenarios', text: 'Practise tough moments, like a comment at school or photo day, before they happen.' },
    { el: '#tabbtn-cdlqi', art: () => art('scene', 'thinking', 'h-16 w-20'), title: 'CDLQI check', text: 'A 2-minute, 10-question check doctors use to see how much acne affects your life.' },
    { el: '#tabbtn-lessons', art: () => art('scene', 'lessons', 'h-16 w-20'), title: 'Lessons with me', text: 'A short, fun lesson every day: stories, quizzes and tools built on real research.' },
    { el: '#ventFab', art: () => art('sky', 'h-16 w-16', 'wave'), title: 'Meet Sky', text: 'My cloud friend Sky helps you tap through big feelings (Premium). Crisis help is always free for everyone.' },
    { el: '[data-action="open-profile"]', art: () => art('scene', 'about', 'h-16 w-20'), title: 'Your profile', text: 'Tell KindSkin about your skin so the tips fit you, then sign up to save it to your account.' },
    { el: '[data-lang-toggle]', art: () => art('scene', 'extras', 'h-16 w-20'), title: 'English or Arabic', text: 'Switch the language any time.' },
    { art: () => art('scene', 'done', 'h-36 w-44'), title: "You're all set!", text: 'Replay this tour any time with the ? button at the top.', big: true, last: true }
  ];

  const TAB_INTROS = {
    patterns: { art: 'patterns', title: "Patterns: your skin's clues", points: ['Charts line up stress, sleep and screen time with your flare-ups.', 'Spot which days tend to come before a flare.', 'The more you check in, the clearer the clues get.'] },
    report: { art: 'report', title: 'Your monthly report', points: ['Colourful charts of your month: mood, stress, big days and more.', 'Print it or show it to a parent or doctor.', 'A new report every month.'] },
    scenarios: { art: 'scenarios', title: 'Practise tough moments', points: ['Pick a real-life moment, like a comment at school.', 'Choose a response and see research-informed reflections.', 'Free: any 3. Premium: all 9.'] },
    cdlqi: { art: 'thinking', title: 'The CDLQI check', points: ['10 quick questions about the last week.', 'Doctors use it to see how much acne affects daily life.', 'Retake it to see how things change.'] },
    lessons: { art: 'lessons', title: 'Lessons with Kumi', points: ['A new lesson every day: stories, quizzes and tools.', 'Built on research from .gov and .edu sources.', 'Come back daily to keep your streak going.'] }
  };

  /* ── Styles ── */
  const style = document.createElement('style');
  style.textContent = `
    .ks-tour{position:fixed;inset:0;z-index:90}
    .ks-tour-hole{position:fixed;border-radius:18px;box-shadow:0 0 0 9999px rgba(30,27,75,.58),0 0 0 4px rgba(255,255,255,.95),0 0 24px 8px rgba(244,114,182,.55);transition:all .35s cubic-bezier(.3,.8,.3,1);pointer-events:none}
    .ks-tour-card{position:fixed;width:min(340px,calc(100vw - 32px));transition:top .35s cubic-bezier(.3,.8,.3,1),left .35s cubic-bezier(.3,.8,.3,1);animation:ksTourIn .35s cubic-bezier(.2,.8,.3,1.2)}
    @keyframes ksTourIn{from{opacity:0;transform:translateY(10px) scale(.96)}to{opacity:1;transform:none}}
    .ks-tour-dots span{width:6px;height:6px;border-radius:9999px;background:#F9A8D4;transition:all .25s}
    .ks-tour-dots span.on{width:18px;background:#EC4899}
    @media (prefers-reduced-motion: reduce){.ks-tour-hole,.ks-tour-card{transition:none;animation:none}}`;
  document.head.appendChild(style);

  /* ── The tour ── */
  let box = null, i = 0;

  function start() {
    stop(false);
    i = 0;
    document.dispatchEvent(new CustomEvent('kindskin:tour-start'));   // app.html closes the full-screen check-in so the tour can point at the page
    box = document.createElement('div');
    box.className = 'ks-tour no-print';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'KindSkin tour');
    box.innerHTML = '<div class="ks-tour-hole"></div><div class="ks-tour-card"></div>';
    document.body.appendChild(box);
    box.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', place);
    show();
  }

  function stop(markDone = true) {
    if (!box) return;
    if (markDone) write(DONE_KEY, 1);
    box.remove(); box = null;
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('resize', place);
  }

  const target = s => (s.el ? [...document.querySelectorAll(s.el)].find(e => e.offsetParent !== null || getComputedStyle(e).position === 'fixed') : null);

  function show() {
    const s = STEPS[i];
    const card = box.querySelector('.ks-tour-card');
    const total = STEPS.length;
    card.className = 'ks-tour-card';
    void card.offsetWidth;   // restart the pop-in animation
    card.innerHTML = `
      <div class="overflow-hidden rounded-[1.75rem] bg-white shadow-2xl ring-1 ring-pink-100">
        <div class="flex ${s.big ? 'flex-col items-center text-center' : 'items-center gap-3'} bg-gradient-to-br from-pink-50 via-white to-sky-50 px-5 pt-5">
          <div class="${s.big ? '' : 'shrink-0'} ks-bob">${s.art()}</div>
          <div class="${s.big ? 'mt-2' : 'min-w-0'}">
            <p class="text-[10px] font-extrabold uppercase tracking-wider text-pink-500">${s.big ? 'KindSkin tour' : `Step ${i} of ${total - 2}`}</p>
            <h3 class="text-lg font-extrabold leading-tight text-slate-800">${s.title}</h3>
          </div>
        </div>
        <p class="px-5 pb-1 pt-2 text-sm leading-relaxed text-slate-600 ${s.big ? 'text-center' : ''}">${s.text}</p>
        <div class="flex items-center gap-2 px-5 pb-5 pt-3">
          <div class="ks-tour-dots flex flex-1 items-center gap-1" aria-hidden="true">${STEPS.map((_, k) => `<span class="${k === i ? 'on' : ''}"></span>`).join('')}</div>
          ${s.last
            ? `<button type="button" data-tour="explore" class="rounded-full px-3 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100">Explore on my own</button>
               <button type="button" data-tour="profile" class="rounded-full bg-pink-500 px-4 py-2 text-xs font-extrabold text-white shadow hover:bg-pink-600">Build my profile</button>`
            : `${i === 0 ? '<button type="button" data-tour="skip" class="rounded-full px-3 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100">Skip</button>'
                         : '<button type="button" data-tour="back" class="rounded-full px-3 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100">Back</button>'}
               <button type="button" data-tour="next" class="rounded-full bg-pink-500 px-4 py-2 text-xs font-extrabold text-white shadow hover:bg-pink-600">${i === 0 ? "Let's go" : 'Next'} →</button>`}
        </div>
      </div>`;
    const el = target(s);
    if (el) el.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' });
    place();
    if (s.last) confetti();
    const btn = card.querySelector('[data-tour="next"], [data-tour="profile"]');
    if (btn) btn.focus({ preventScroll: true });
  }

  // Put the spotlight on the target and the card next to it (below if there's room, else above).
  function place() {
    if (!box) return;
    const s = STEPS[i], el = target(s);
    const hole = box.querySelector('.ks-tour-hole'), card = box.querySelector('.ks-tour-card');
    const vw = window.innerWidth, vh = window.innerHeight, cw = card.offsetWidth, ch = card.offsetHeight;
    if (!el) {
      Object.assign(hole.style, { top: vh / 2 + 'px', left: vw / 2 + 'px', width: '0px', height: '0px' });
      Object.assign(card.style, { top: Math.max(16, (vh - ch) / 2) + 'px', left: (vw - cw) / 2 + 'px' });
      return;
    }
    const r = el.getBoundingClientRect(), pad = 6;
    Object.assign(hole.style, { top: r.top - pad + 'px', left: r.left - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' });
    let top = r.bottom + 16;
    if (top + ch > vh - 12) top = r.top - ch - 16;
    if (top < 12) top = Math.max(12, vh - ch - 12);
    const left = Math.min(Math.max(16, r.left + r.width / 2 - cw / 2), vw - cw - 16);
    Object.assign(card.style, { top: top + 'px', left: left + 'px' });
  }

  function go(d) { i = Math.min(STEPS.length - 1, Math.max(0, i + d)); show(); }
  function onClick(e) {
    const b = e.target.closest('[data-tour]');
    if (!b) return;
    const a = b.dataset.tour;
    if (a === 'next') go(1);
    else if (a === 'back') go(-1);
    else if (a === 'profile') { stop(); const p = document.querySelector('[data-action="open-profile"]'); if (p) p.click(); }
    else stop();
  }
  function onKey(e) {
    if (!box) return;
    if (e.key === 'Escape') stop();
    else if (e.key === 'ArrowRight') go(document.dir === 'rtl' ? -1 : 1);
    else if (e.key === 'ArrowLeft') go(document.dir === 'rtl' ? 1 : -1);
  }

  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !box) return;
    const colours = ['#F472B6', '#38BDF8', '#FCD34D', '#A78BFA', '#34D399'];
    for (let k = 0; k < 40; k++) {
      const p = document.createElement('span');
      p.setAttribute('aria-hidden', 'true');
      p.className = 'ks-pop';
      p.style.cssText = `position:fixed;left:${30 + Math.random() * 40}vw;top:55vh;width:10px;height:10px;border-radius:${k % 2 ? '50%' : '3px'};background:${colours[k % 5]};--dx:${Math.round(Math.random() * 360 - 180)}px;--dy:${Math.round(-180 - Math.random() * 260)}px;animation-delay:${Math.round(Math.random() * 200)}ms;pointer-events:none;z-index:91`;
      box.appendChild(p);
      setTimeout(() => p.remove(), 1600);
    }
  }

  /* ── Tab intros ── */
  function tabIntro(name) {
    const t = TAB_INTROS[name];
    if (!t || box) return;
    const seen = read(INTRO_KEY, []);
    if (seen.includes(name)) return;
    write(INTRO_KEY, [...seen, name]);
    const old = document.getElementById('ksTabIntro');
    if (old) old.remove();
    const el = document.createElement('div');
    el.id = 'ksTabIntro';
    el.className = 'no-print fixed inset-x-3 bottom-3 z-[45] sm:inset-x-auto sm:bottom-6 sm:start-6 sm:w-[380px]';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', t.title);
    el.innerHTML = `
      <div class="ks-tour-card !static !w-auto overflow-hidden rounded-[1.75rem] bg-white shadow-2xl ring-1 ring-pink-100">
        <div class="flex items-center gap-3 bg-gradient-to-br from-pink-50 via-white to-violet-50 px-5 pt-4">
          <div class="shrink-0 ks-bob">${art('scene', t.art, 'h-16 w-20')}</div>
          <div class="min-w-0">
            <p class="text-[10px] font-extrabold uppercase tracking-wider text-pink-500">New here?</p>
            <h3 class="text-base font-extrabold leading-tight text-slate-800">${t.title}</h3>
          </div>
        </div>
        <ul class="space-y-1.5 px-5 pt-3 text-sm text-slate-600">${t.points.map((p, k) => `
          <li class="flex gap-2"><span class="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-pink-100 text-[11px] font-extrabold text-pink-600">${k + 1}</span><span>${p}</span></li>`).join('')}</ul>
        <div class="flex justify-end px-5 pb-4 pt-3">
          <button type="button" data-intro-close class="rounded-full bg-pink-500 px-4 py-2 text-xs font-extrabold text-white shadow hover:bg-pink-600">Got it</button>
        </div>
      </div>`;
    document.body.appendChild(el);
    el.querySelector('[data-intro-close]').addEventListener('click', () => el.remove());
  }

  /* ── Celebration after a new check-in: Kumi, the streak, confetti ── */
  const MILESTONES = {
    1: 'Your very first check-in. This is where your story starts!',
    3: 'Three check-ins! Your forecasts are waking up.',
    7: 'One whole week. That takes real commitment!',
    14: 'Two weeks in a row. Your patterns are getting clear.',
    30: 'A whole month! Your monthly report is going to be amazing.'
  };
  function celebrate({ streak = 1, count = 1 } = {}) {
    const old = document.getElementById('ksCelebrate');
    if (old) old.remove();
    const msg = MILESTONES[count] || MILESTONES[streak] || (streak > 1 ? 'Another day of looking after yourself. Keep it going!' : 'Nice work looking after yourself today.');
    const el = document.createElement('div');
    el.id = 'ksCelebrate';
    el.className = 'no-print fixed inset-0 z-[85] flex flex-col overflow-y-auto overscroll-contain bg-indigo-950/40 p-4 backdrop-blur-sm ks-sheet';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', 'Check-in saved');
    el.innerHTML = `
      <div class="ks-tour-card !static w-full max-w-sm overflow-hidden rounded-[2rem] bg-white text-center shadow-2xl">
        <div class="bg-gradient-to-br from-pink-100 via-amber-50 to-sky-100 px-6 pb-2 pt-6">
          <div class="mx-auto w-fit ks-bob">${art('scene', 'done', 'h-36 w-44')}</div>
        </div>
        <div class="px-6 pb-6 pt-3">
          <p class="text-[11px] font-extrabold uppercase tracking-wider text-pink-500">Check-in saved</p>
          <h3 class="mt-1 text-2xl font-extrabold text-slate-800">You showed up for yourself!</h3>
          <div class="mt-4 flex justify-center gap-3">
            <div class="rounded-2xl bg-orange-50 px-4 py-2"><p class="text-2xl font-extrabold text-orange-500">${streak}</p><p class="text-[11px] font-bold text-orange-700">day streak</p></div>
            <div class="rounded-2xl bg-violet-50 px-4 py-2"><p class="text-2xl font-extrabold text-violet-500">${count}</p><p class="text-[11px] font-bold text-violet-700">check-ins</p></div>
          </div>
          <p class="mt-4 text-sm leading-relaxed text-slate-600">${msg}</p>
          <p class="mt-1 text-xs text-slate-400">Your forecasts have been refreshed.</p>
          <button type="button" data-celebrate-close class="mt-5 w-full rounded-full bg-pink-500 px-4 py-3 text-sm font-extrabold text-white shadow hover:bg-pink-600">Yay!</button>
        </div>
      </div>`;
    document.body.appendChild(el);
    const closeIt = () => el.remove();
    el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-celebrate-close]')) closeIt(); });
    el.addEventListener('keydown', e => { if (e.key === 'Escape') closeIt(); });
    el.querySelector('[data-celebrate-close]').focus({ preventScroll: true });
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const colours = ['#F472B6', '#38BDF8', '#FCD34D', '#A78BFA', '#34D399'];
      for (let k = 0; k < 50; k++) {
        const p = document.createElement('span');
        p.setAttribute('aria-hidden', 'true');
        p.className = 'ks-pop';
        p.style.cssText = `position:fixed;left:${20 + Math.random() * 60}vw;top:60vh;width:10px;height:10px;border-radius:${k % 2 ? '50%' : '3px'};background:${colours[k % 5]};--dx:${Math.round(Math.random() * 400 - 200)}px;--dy:${Math.round(-200 - Math.random() * 300)}px;animation-delay:${Math.round(Math.random() * 250)}ms;pointer-events:none`;
        el.appendChild(p);
        setTimeout(() => p.remove(), 1700);
      }
    }
  }

  /* ── Start the tour on the first visit (after the opening heart animation) ── */
  document.addEventListener('click', e => { if (e.target.closest('[data-tour-start]')) start(); });
  function autoStart() {
    if (read(DONE_KEY, 0)) return;
    const wait = () => (document.getElementById('splash') ? setTimeout(wait, 300) : setTimeout(() => { if (!read(DONE_KEY, 0) && !box) start(); }, 500));
    wait();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', autoStart); else autoStart();

  window.KindSkinTour = { start, stop, tabIntro, celebrate, reset: () => { write(DONE_KEY, 0); write(INTRO_KEY, []); } };
})();
