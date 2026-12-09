/* ════════════════════════════════════════════════════════════
   KindSkin · Animated preview (home page)           js/ks-preview.js
   ────────────────────────────────────────────────────────────
   A little "movie" of the app made of HTML + CSS, not a video file,
   so it costs almost nothing to load. It shows a first-time visitor
   what 3 weeks of KindSkin looks like, with sample data.

   How it works:
     • SCENES (below) is the list of 6 scenes. Each one has:
         html   – what the scene looks like before anything happens
         steps  – [time in ms, what to do] — like a script for actors
         dur    – how long the scene lasts before the next one starts
     • A pretend finger (the pink dot) moves to things and "taps" them.
     • Things marked data-t="name" can be found by the steps:
         h.go('save')   move the finger to it
         h.tap('save')  press it
         h.on('badge')  make it appear (the pv-* classes in index.html)
     • It only plays while you can see it, and it pauses when the tab
       is hidden. With "reduce motion" turned on it does not autoplay.

   Styles: the .pv-* rules in the <style> block of index.html.
   Arabic: every English line is in js/ks-i18n-ar.js.
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const root = document.getElementById('previewShow');
  if (!root) return;
  const Art = window.KindSkinArt;

  /* ── Little drawing helpers ── */
  const kumi = (mood, cls, opt = {}) => (Art ? `<svg viewBox="0 0 90 100" class="${cls}" aria-hidden="true">${Art.kumi(45, 56, 1, mood, opt)}</svg>` : '');
  const sky = (cls, mood) => (Art ? Art.sky(cls, mood) : '');
  const chip = (text, cls) => `<span class="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${cls}">${text}</span>`;

  /* ── Sample data: a made-up teen's 3 weeks (stress and skin flare, 0–10) ──
     Stress peaks on day 5 and day 12 (test weeks), and the skin flares 2 days later. */
  const STRESS = [3, 4, 3, 6, 8, 5, 3, 2, 3, 4, 7, 8, 6, 3, 2, 3, 4, 3, 6, 7, 4];
  const FLARE  = [2, 2, 3, 3, 3, 5, 7, 5, 3, 2, 2, 3, 6, 7, 5, 3, 2, 2, 3, 3, 5];
  const X = i => 8 + i * 14.2, Y = v => 92 - v * 8.5;
  const path = arr => arr.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(' ');
  const band = (from, to, extra = '') => `<rect data-t="band ${extra}" class="pv-fade" x="${X(from) - 7}" y="0" width="${X(to) - X(from) + 14}" height="96" rx="9" fill="#8B5CF6" fill-opacity=".1"/>`;
  const echo = (a, b) => `<g data-t="band" class="pv-fade">
      <path d="M${X(a)} ${Y(STRESS[a]) - 4} Q${(X(a) + X(b)) / 2} ${Math.min(Y(STRESS[a]), Y(FLARE[b])) - 18} ${X(b)} ${Y(FLARE[b]) - 4}" fill="none" stroke="#A78BFA" stroke-width="1.6" stroke-dasharray="3 3"/>
      <circle cx="${X(a)}" cy="${Y(STRESS[a])}" r="4" fill="#7C3AED" stroke="#fff" stroke-width="2"/>
      <circle cx="${X(b)}" cy="${Y(FLARE[b])}" r="4" fill="#E11D48" stroke="#fff" stroke-width="2"/></g>`;

  /* ── Mood Check: the 10 questions (same as the app) and the sample answers ── */
  const QUESTIONS = [
    ['🩹', 'How much has your skin felt sore, painful, itchy or tender?'],
    ['💭', 'How much has your skin made you feel embarrassed, self-conscious, upset or down?'],
    ['👯', 'How much has your skin affected your friendships?'],
    ['👕', 'How much have you changed what you wear because of your skin?'],
    ['🎨', 'How much has your skin got in the way of going out, hanging out or your hobbies?'],
    ['🏊', 'How much have you avoided swimming or other sports because of your skin?'],
    ['🏫', 'How much has your skin affected your schoolwork?'],
    ['🗯️', 'How much have people teased you, stared, asked awkward questions or avoided you because of your skin?'],
    ['😴', 'How much has your skin affected your sleep?'],
    ['🧴', 'How much of a hassle has looking after or treating your skin been?']
  ];
  const ANSWERS = [['😌', 'Not at all'], ['🙂', 'A little'], ['😕', 'Quite a lot'], ['😣', 'Very much']];
  const PICKS = [1, 1, 0, 0, 0, 0, 1, 0, 1, 0];          // adds up to 4 out of 30 → "Small effect"

  // Count a number up in a few small jumps: steps for h.text()
  const countUp = (at, name, to, fmt = n => String(n), span = 700, n = 8) =>
    Array.from({ length: n }, (_, k) => [at + (span * (k + 1)) / n, h => h.text(name, fmt(Math.round((to * (k + 1)) / n)))]);

  /* ════════════════════════════════════════════════════════════
     THE 6 SCENES
     ════════════════════════════════════════════════════════════ */
  const SCENES = [
    /* 1 ─ The under-1-minute check-in */
    {
      emoji: '✍️', pill: 'Check-in', tab: 'Today', dur: 6600,
      title: 'Check in, in under a minute', line: 'Tap your skin, slide your stress. Done.',
      html: () => `
        <div class="flex h-full flex-col">
          <div class="flex items-center justify-between">
            ${chip('✍️ Daily check-in', 'bg-pink-100 text-pink-700')}
            <span class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold tabular-nums text-slate-500" data-i18n-skip>⏱ <span data-t="clock">0:00</span></span>
          </div>
          <p class="mt-4 text-lg font-extrabold text-slate-900">How’s your skin today?</p>
          <div class="mt-3 grid grid-cols-3 gap-2">
            ${[['calm', '🌤️', 'Calm'], ['watch', '👀', 'Watch day'], ['flare', '🔥', 'Flare']].map(([k, e, l]) => `
              <div data-t="${k}" data-g="skin" class="pv-opt flex flex-col items-center gap-1 rounded-2xl border border-slate-200 bg-white px-1 py-3 text-center">
                <span class="text-2xl" aria-hidden="true">${e}</span><span class="text-xs font-bold">${l}</span></div>`).join('')}
          </div>
          <div class="mt-5 flex items-center justify-between text-sm font-bold text-slate-700">
            <span>Stress level</span><span class="tabular-nums text-violet-700" data-i18n-skip><b data-t="sv">2</b>/10</span>
          </div>
          <div data-t="slider" class="pv-slider relative mt-3 h-2.5 rounded-full bg-slate-100" style="--v:20%">
            <div class="pv-slider-fill absolute inset-y-0 start-0 rounded-full bg-gradient-to-r from-sky-300 to-violet-500"></div>
            <div data-t="thumb" class="pv-slider-thumb absolute top-1/2 h-6 w-6 rounded-full border-4 border-white bg-violet-500 shadow-md"></div>
          </div>
          <div class="mt-6 flex justify-center">
            <span data-t="badge" class="pv-pop rounded-full bg-emerald-500 px-4 py-2 text-sm font-extrabold text-white shadow-lg shadow-emerald-200">✓ Done in under 1 min</span>
          </div>
          <div class="mt-auto">
            <div data-t="cheer" class="pv-in flex items-end gap-2">
              ${kumi('happy', 'h-16 w-14 shrink-0 ks-bob', { wave: true })}
              <p class="mb-3 rounded-2xl rounded-es-sm bg-pink-50 px-3 py-2 text-xs font-bold text-pink-900">You did it! See you tomorrow 💗</p>
            </div>
            <div data-t="save" class="mt-3 rounded-full bg-pink-500 py-3 text-center text-sm font-extrabold text-white shadow-sm"><span data-t="saveText">Save check-in</span></div>
          </div>
        </div>`,
      steps: [
        [450, h => h.go('calm')], [600, h => h.text('clock', '0:06')],
        [1000, h => { h.tap('calm'); h.pick('calm'); }],
        [1450, h => h.go('thumb')], [1500, h => h.text('clock', '0:14')],
        ...[3, 4, 5, 6, 7].map((v, k) => [1950 + k * 190, h => { h.css('slider', '--v', `${v * 10}%`); h.text('sv', String(v)); h.go('thumb', 190); }]),
        [2400, h => h.text('clock', '0:29')],
        [3250, h => h.go('save')], [3500, h => h.text('clock', '0:41')],
        [3750, h => { h.tap('save'); h.text('saveText', 'Saved ✓'); h.on('badge'); }],
        [4150, h => h.on('cheer')]
      ]
    },

    /* 2 ─ Patterns and the Cycle & Mind Forecast */
    {
      emoji: '📈', pill: 'Patterns', tab: 'Patterns', dur: 8200,
      title: 'See what stress does to your skin', line: 'After 3 weeks, KindSkin spots your links and warns you early.',
      html: () => `
        <div class="flex h-full flex-col gap-3">
          <div class="flex items-center justify-between gap-2">
            ${chip('📈 Patterns · 3 weeks', 'bg-violet-100 text-violet-700')}
            <span data-t="link" class="pv-pop">${chip('Strong link', 'bg-violet-600 text-white')}</span>
          </div>
          <div class="relative rounded-2xl border border-slate-200 bg-white p-3">
            <div class="flex gap-4 text-[11px] font-bold text-slate-500">
              <span class="flex items-center gap-1.5"><span class="h-[3px] w-4 rounded-full bg-violet-600"></span>Stress</span>
              <span class="flex items-center gap-1.5"><span class="h-[3px] w-4 rounded-full bg-rose-500"></span>Skin flare</span>
            </div>
            <svg viewBox="0 0 300 100" class="mt-2 h-auto w-full overflow-visible" aria-hidden="true" dir="ltr">
              ${band(4, 6)}${band(11, 13, 'band2')}
              <path d="M8 92 H292 M8 49 H292" stroke="#94A3B8" stroke-opacity=".25" stroke-width="1"/>
              <path data-t="area" class="pv-fade" d="${path(FLARE)} L${X(20)} 95 L${X(0)} 95 Z" fill="#F43F5E" fill-opacity=".14"/>
              <path data-t="flareLine" class="pv-draw" pathLength="1" d="${path(FLARE)}" fill="none" stroke="#E11D48" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
              <path data-t="stressLine" class="pv-draw" pathLength="1" d="${path(STRESS)}" fill="none" stroke="#7C3AED" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"/>
              ${echo(4, 6)}${echo(11, 13)}
            </svg>
            <div class="mt-1 flex justify-between text-[10px] font-bold text-slate-400"><span>Week 1</span><span>Week 2</span><span>Week 3</span></div>
            <div class="pointer-events-none absolute inset-x-2 top-2 flex justify-center">
              <span data-t="tip" class="pv-pop rounded-xl bg-slate-900 px-3 py-2 text-center text-[11px] font-bold leading-snug text-white shadow-lg">📚 Test week: stress first, skin 2 days later</span>
            </div>
          </div>
          <div data-t="fc" class="pv-in rounded-2xl border border-sky-100 bg-gradient-to-br from-sky-50 to-violet-50 p-3">
            <p class="text-xs font-extrabold text-slate-800">🔮 Cycle & Mind Forecast</p>
            <div class="mt-2 grid grid-cols-3 gap-2">
              ${[['thu', 'Thu', '👀', 'Watch day', 'bg-amber-400', '78%'], ['fri', 'Fri', '🌤️', 'Calm', 'bg-sky-400', '34%'], ['sat', 'Sat', '🌤️', 'Calm', 'bg-sky-400', '22%']].map(([k, d, e, l, c, w]) => `
                <div data-t="fc-${k}" class="rounded-xl bg-white p-2">
                  <p class="text-[10px] font-bold text-slate-400">${d}</p>
                  <p class="text-xs font-extrabold text-slate-800"><span aria-hidden="true">${e}</span> ${l}</p>
                  <div class="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100"><div data-t="fcbar" class="pv-fill h-full rounded-full ${c}" style="--w:${w}"></div></div>
                </div>`).join('')}
            </div>
            <p data-t="fcNote" class="pv-in mt-2 text-[11px] font-semibold text-slate-600">🌙 Big test and your cycle: be extra gentle Thursday</p>
          </div>
        </div>`,
      steps: [
        [250, h => h.on('stressLine')], [650, h => h.on('flareLine', 'area')],
        [2100, h => h.on('band')], [2400, h => h.go('band2')],
        [2900, h => { h.tap('band2'); h.on('tip'); }], [3300, h => h.on('link')],
        [4300, h => h.on('fc')], [4700, h => h.on('fcbar')],
        [5400, h => h.go('fc-thu')], [5900, h => { h.tap('fc-thu'); h.on('fcNote'); }]
      ]
    },

    /* 3 ─ The 10-tap weekly Mood Check */
    {
      emoji: '📝', pill: 'Mood Check', tab: 'Mood Check', dur: 8200,
      title: 'A 10-tap Mood Check', line: 'Once a week: how much is your skin getting to you?',
      html: () => `
        <div class="flex h-full flex-col">
          <div class="flex items-center justify-between">
            ${chip('📝 Weekly Mood Check', 'bg-fuchsia-100 text-fuchsia-700')}
            <span class="text-[11px] font-bold text-slate-400">10 taps</span>
          </div>
          <div class="mt-3 flex gap-1.5">${QUESTIONS.map((_, i) => `<span data-t="d${i}" class="pv-dot h-2 flex-1 rounded-full bg-slate-100"></span>`).join('')}</div>
          <div class="relative mt-4 flex-1">
            <div data-t="qcard" class="rounded-2xl bg-fuchsia-50 p-4">
              <p class="text-2xl" aria-hidden="true" data-t="qe">${QUESTIONS[0][0]}</p>
              <p data-t="qt" class="mt-2 min-h-[3.75rem] text-sm font-bold leading-snug text-slate-800">${QUESTIONS[0][1]}</p>
            </div>
            <div class="mt-3 grid grid-cols-2 gap-2">
              ${ANSWERS.map(([e, l], i) => `<div data-t="a${i}" data-g="ans" class="pv-opt flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold"><span aria-hidden="true">${e}</span>${l}</div>`).join('')}
            </div>
            <div data-t="result" class="pv-in absolute inset-0 flex flex-col items-center justify-center rounded-2xl bg-white text-center">
              <div class="relative h-28 w-28">
                <svg viewBox="0 0 120 120" class="h-full w-full -rotate-90" aria-hidden="true">
                  <circle cx="60" cy="60" r="50" fill="none" stroke="#94A3B8" stroke-opacity=".2" stroke-width="12"/>
                  <circle data-t="ring" class="pv-ring" cx="60" cy="60" r="50" fill="none" stroke="#38BDF8" stroke-width="12" stroke-linecap="round" pathLength="30" stroke-dasharray="30" stroke-dashoffset="30"/>
                </svg>
                <p class="absolute inset-0 grid place-items-center" data-i18n-skip><span><b data-t="score" class="text-3xl font-extrabold text-slate-900">0</b><span class="text-sm font-bold text-slate-400">/30</span></span></p>
              </div>
              <p class="mt-3 text-lg font-extrabold text-slate-900">🌥️ Small effect</p>
              <p class="mt-1 max-w-[16rem] text-sm text-slate-500">Your skin barely got in your way this week.</p>
              <span data-t="better" class="pv-pop mt-3">${chip('💪 3 points better than last week', 'bg-emerald-100 text-emerald-700')}</span>
            </div>
          </div>
        </div>`,
      steps: (() => {
        const s = [[500, h => h.go(`a${PICKS[0]}`)], [1000, h => { h.tap(`a${PICKS[0]}`); h.pick(`a${PICKS[0]}`); h.on('d0'); }]];
        for (let k = 1; k < 10; k++) {
          const t = 1250 + k * 330;
          s.push([t, h => { h.text('qe', QUESTIONS[k][0]); h.text('qt', QUESTIONS[k][1]); h.flash('qcard', 'pv-swap'); h.clear('ans'); h.go(`a${PICKS[k]}`, 220); }]);
          s.push([t + 220, h => { h.tap(`a${PICKS[k]}`); h.pick(`a${PICKS[k]}`); h.on(`d${k}`); }]);
        }
        s.push([4900, h => { h.clear('ans'); h.on('result'); }], [5200, h => h.css('ring', 'stroke-dashoffset', '26')], ...countUp(5200, 'score', 4, String, 700, 4), [6100, h => h.on('better')]);
        return s;
      })()
    },

    /* 4 ─ Meet Kumi and the daily lesson */
    {
      emoji: '📚', pill: 'Kumi', tab: 'Learn', dur: 7600,
      title: 'A daily lesson with Kumi', line: 'Two minutes of real research, told as a tiny story.',
      html: () => `
        <div class="flex h-full flex-col">
          <div class="flex items-center justify-between">
            ${chip('📚 Learn with Kumi', 'bg-emerald-100 text-emerald-700')}
            <span data-t="streak" class="pv-pop">${chip('🔥 5-day streak', 'bg-amber-100 text-amber-800')}</span>
          </div>
          <div class="mt-3 flex items-end gap-2">
            <div class="relative h-24 w-20 shrink-0">
              <span data-t="k1" class="pv-swap-out absolute inset-0">${kumi('worried', 'h-full w-full ks-bob')}</span>
              <span data-t="k2" class="pv-pop absolute inset-0">${kumi('happy', 'h-full w-full ks-bob', { wave: true })}</span>
            </div>
            <p data-t="bubble" class="pv-in mb-5 rounded-2xl rounded-es-sm bg-pink-50 px-3 py-2 text-xs font-semibold leading-snug text-pink-900">My voice is changing, I’m getting taller and now my skin is oily too. Is that weird?</p>
          </div>
          <div data-t="quiz" class="pv-in mt-3 rounded-2xl border border-slate-200 bg-white p-4">
            <p class="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600">Kumi’s growing-up skin</p>
            <p class="mt-1 text-sm font-extrabold text-slate-900">Why can skin get oilier during puberty?</p>
            <div class="mt-3 grid gap-2">
              <div data-t="wrong" class="pv-opt rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold">Not washing enough</div>
              <div data-t="right" data-g="quiz" class="pv-opt pv-good rounded-2xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold">Rising hormones</div>
            </div>
            <div data-t="answer" class="pv-in mt-3 rounded-xl bg-emerald-50 p-3 text-xs font-semibold leading-snug text-emerald-900">
              ✅ It’s hormones, not dirt, and not your fault. Oil glands get busier as you grow up.
              <span class="mt-1 block text-[10px] font-bold text-emerald-600">Source: NIAMS (NIH)</span>
            </div>
          </div>
        </div>`,
      steps: [
        [350, h => h.on('bubble')], [1200, h => h.on('quiz')],
        [2100, h => h.go('right')], [2650, h => { h.tap('right'); h.pick('right'); }],
        [2950, h => { h.on('k1', 'k2', 'answer'); }], [3700, h => h.on('streak')]
      ]
    },

    /* 5 ─ Premium: Sky, the private chat buddy */
    {
      emoji: '☁️', pill: 'Sky', tab: 'Sky', dur: 8000,
      title: 'Sky, your private chat buddy', line: 'Premium. Your chat disappears when you close the tab.',
      html: () => `
        <div class="relative flex h-full flex-col overflow-hidden rounded-2xl bg-slate-900 p-4 text-white">
          <span aria-hidden="true" class="pointer-events-none absolute -end-12 -top-12 h-40 w-40 rounded-full bg-pink-500/30 blur-3xl"></span>
          <span aria-hidden="true" class="pointer-events-none absolute -bottom-12 -start-12 h-40 w-40 rounded-full bg-sky-500/30 blur-3xl"></span>
          <div class="relative flex items-center justify-between">
            ${chip('✨ Premium', 'bg-gradient-to-r from-amber-300 to-yellow-200 text-amber-900')}
            <span class="text-xs font-bold text-slate-300">Sky · tap to talk</span>
          </div>
          <div class="relative mt-4 flex items-end gap-2">
            <span class="shrink-0 ks-bob">${sky('h-14 w-14', 'wave')}</span>
            <p data-t="s1" class="pv-in mb-2 rounded-2xl rounded-es-sm bg-white/10 px-3 py-2 text-sm font-semibold">Hey! How’s today feeling?</p>
          </div>
          <div data-t="chips" class="pv-in relative mt-4 flex flex-wrap justify-end gap-2">
            <span data-t="c1" class="rounded-full border border-pink-300/60 bg-pink-500/15 px-3 py-2 text-xs font-bold">😬 Stressed about a test</span>
            <span class="rounded-full border border-white/20 px-3 py-2 text-xs font-bold text-slate-300">😌 Pretty okay</span>
          </div>
          <p data-t="u1" class="pv-in relative mt-4 hidden self-end rounded-2xl rounded-ee-sm bg-pink-500 px-3 py-2 text-sm font-bold">😬 Stressed about a test</p>
          <div class="relative mt-3">
            <span data-t="typing" class="pv-in pv-typing absolute start-0 top-0 flex gap-1 rounded-2xl bg-white/10 px-3 py-3" aria-hidden="true"><i></i><i></i><i></i></span>
            <p data-t="s2" class="pv-in max-w-[85%] rounded-2xl rounded-es-sm bg-white/10 px-3 py-2 text-sm font-semibold">That sounds like a lot. Want to breathe with me for a minute? 🌬️</p>
          </div>
          <p data-t="lock" class="pv-in relative mt-auto flex items-center justify-center gap-2 rounded-2xl bg-white/5 px-3 py-2.5 text-center text-xs font-bold text-slate-200">🔒 Chats disappear when you close the tab</p>
        </div>`,
      steps: [
        [350, h => h.on('s1')], [1300, h => h.on('chips')],
        [2000, h => h.go('c1')], [2500, h => { h.tap('c1'); }],
        [2800, h => { h.hide('chips'); h.show('u1'); h.on('u1'); }],
        [3300, h => h.on('typing')], [4400, h => { h.hide('typing'); h.on('s2'); }],
        [5200, h => h.on('lock')]
      ]
    },

    /* 6 ─ The monthly recap, then the call-to-action */
    {
      emoji: '📊', pill: 'Recap', tab: 'Recap', dur: 10000,
      title: 'Your month, at a glance', line: 'A recap that shows how far you’ve come.',
      html: () => `
        <div class="flex h-full flex-col">
          <div data-t="card" class="pv-in rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 via-sky-50 to-violet-50 p-4">
            <div class="flex items-center justify-between gap-2">
              <div>
                <p class="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600">Monthly recap</p>
                <p class="text-base font-extrabold text-slate-900">Your month at a glance</p>
              </div>
              ${kumi('happy', 'h-12 w-11 shrink-0 ks-bob')}
            </div>
            <div class="mt-3 grid grid-cols-3 gap-2 text-center">
              ${[['n1', '0', 'text-sky-600', '🌤️ calm days'], ['n2', '0', 'text-pink-600', '✍️ check-ins'], ['n3', '0%', 'text-violet-600', '📉 less stress']].map(([k, v, c, l], i) => `
                <div data-t="tile${i}" class="pv-in rounded-xl bg-white px-1 py-2">
                  <p class="text-xl font-extrabold tabular-nums ${c}" data-t="${k}" data-i18n-skip>${v}</p>
                  <p class="text-[10px] font-bold leading-tight text-slate-500">${l}</p>
                </div>`).join('')}
            </div>
            <div class="mt-3 rounded-xl bg-white p-3">
              <div class="flex items-center justify-between gap-2 text-[10px] font-bold text-slate-500">
                <span>Skin flare by week</span>
                <span data-t="best" class="pv-pop">${chip('⭐ Best week yet', 'bg-amber-100 text-amber-800 !text-[10px] !py-0.5')}</span>
              </div>
              <div class="mt-2 flex items-end gap-3" dir="ltr">
                ${[[70, 'bg-rose-300'], [55, 'bg-pink-300'], [34, 'bg-sky-300'], [24, 'bg-emerald-300']].map(([v, c], i) => `
                  <div class="flex flex-1 flex-col items-center gap-1">
                    <div class="flex h-12 w-full items-end"><div data-t="bar" class="pv-grow w-full rounded-t-md ${c}" style="height:${v}%;transition-delay:${i * 120}ms"></div></div>
                    <span class="text-[9px] font-bold text-slate-400">Week ${i + 1}</span>
                  </div>`).join('')}
              </div>
            </div>
          </div>
          <div data-t="cta" class="pv-in mt-auto pt-3 text-center">
            <p class="text-sm font-extrabold text-slate-900">Ready to see your own?</p>
            <div class="mt-3 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <a data-t="cta1" href="app.html#checkin" class="btn-primary">Start your free check-in <span aria-hidden="true">→</span></a>
              <a href="app.html" class="btn-quiet">Try guest mode</a>
            </div>
          </div>
        </div>`,
      steps: [
        [200, h => h.on('card')],
        [600, h => h.on('tile0')], ...countUp(600, 'n1', 18),
        [800, h => h.on('tile1')], ...countUp(800, 'n2', 26),
        [1000, h => h.on('tile2')], ...countUp(1000, 'n3', 20, n => `−${n}%`),
        [1900, h => h.on('bar')], [2900, h => h.on('best')],
        [3700, h => h.on('cta')], [4500, h => h.go('cta1')], [5000, h => h.glow('cta1')]
      ]
    }
  ];
  SCENES.forEach(s => s.steps.sort((a, b) => a[0] - b[0]));

  /* ════════════════════════════════════════════════════════════
     BUILD THE PLAYER
     ════════════════════════════════════════════════════════════ */
  const ICON_PAUSE = '<svg viewBox="0 0 24 24" class="h-4 w-4" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.5"/><rect x="14" y="5" width="4" height="14" rx="1.5"/></svg>';
  const ICON_PLAY = '<svg viewBox="0 0 24 24" class="h-4 w-4" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';

  root.innerHTML = `
    <div class="grid gap-5 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-center lg:gap-10">
      <div class="order-2 min-w-0 lg:order-1">
        <div class="pv-pills flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0" role="tablist" aria-label="Preview steps">
          ${SCENES.map((s, i) => `
            <button type="button" role="tab" id="pvTab${i}" data-pv="${i}" aria-controls="pvStage"
              class="pv-pill relative flex shrink-0 items-center gap-2 overflow-hidden rounded-full border px-3.5 py-2 text-sm font-bold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 lg:w-full lg:rounded-2xl lg:py-3">
              <span aria-hidden="true">${s.emoji}</span><span>${s.pill}</span>
              <span class="pv-bar absolute inset-x-0 bottom-0 h-[3px]"><i></i></span>
            </button>`).join('')}
        </div>
        <div class="mt-3 flex items-center justify-center gap-3 lg:mt-5 lg:justify-start">
          <button type="button" data-pv-play class="btn-quiet shrink-0 whitespace-nowrap !px-4 !py-2"><span data-pv-icon>${ICON_PAUSE}</span><span data-pv-label>Pause</span></button>
          <span class="text-xs font-semibold text-slate-400">Sample data · no sign-up</span>
        </div>
      </div>
      <div class="order-1 min-w-0 lg:order-2">
        <div class="relative rounded-[2rem] bg-gradient-to-br from-pink-100 via-violet-100 to-sky-100 p-3 sm:p-6">
          <div class="pv-window mx-auto max-w-[30rem] overflow-hidden rounded-3xl border border-white bg-white shadow-xl shadow-violet-200/50">
            <div class="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
              <span class="flex items-center gap-2 text-sm font-extrabold text-slate-900">
                <span class="grid h-6 w-6 place-items-center rounded-lg bg-gradient-to-br from-pink-300 to-rose-400"><svg viewBox="0 0 48 48" class="h-3.5 w-3.5" aria-hidden="true"><path d="M24 38.4 C24 38.4 9 29.4 9 18.9 C9 13.4 13 9.9 17.6 9.9 C20.6 9.9 22.8 11.6 24 13.8 C25.2 11.6 27.4 9.9 30.4 9.9 C35 9.9 39 13.4 39 18.9 C39 29.4 24 38.4 24 38.4 Z" fill="#fff"/></svg></span>KindSkin
              </span>
              <span data-pv-tab class="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-500"></span>
            </div>
            <div id="pvStage" role="tabpanel" class="pv-stage relative h-[31rem] sm:h-[30rem]">
              ${SCENES.map((_, i) => `<section class="pv-scene" data-scene="${i}" aria-labelledby="pvTab${i}"></section>`).join('')}
              <div class="pv-cursor" aria-hidden="true"></div>
            </div>
          </div>
        </div>
        <div class="mt-4 text-center">
          <p data-pv-title class="text-lg font-extrabold text-slate-900"></p>
          <p data-pv-line class="mt-0.5 text-sm text-slate-500"></p>
        </div>
      </div>
    </div>`;

  const $ = s => root.querySelector(s);
  const stage = $('.pv-stage'), cursor = $('.pv-cursor'), pillRow = $('.pv-pills');
  const sceneEls = [...root.querySelectorAll('.pv-scene')], pills = [...root.querySelectorAll('[data-pv]')];

  /* ── The finger ── */
  function moveCursor(el, ms = 550) {
    if (!el) return;
    const s = stage.getBoundingClientRect(), r = el.getBoundingClientRect();
    cursor.style.transitionDuration = `${ms}ms, 300ms`;
    cursor.style.transform = `translate(${r.left - s.left + r.width * 0.55}px, ${r.top - s.top + r.height * 0.6}px)`;
    cursor.style.opacity = '1';
  }
  const restart = (el, cls) => { if (!el) return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };

  /* ── What a step can do inside a scene (h.go, h.tap, h.on …) ── */
  function helpers(el, instant) {
    const all = n => el.querySelectorAll(`[data-t~="${n}"]`), one = n => el.querySelector(`[data-t~="${n}"]`);
    const each = (n, fn) => all(n).forEach(fn);
    return {
      go: (n, ms) => { if (!instant) moveCursor(one(n), ms); },
      tap: n => { if (!instant) { restart(one(n), 'pv-press'); restart(cursor, 'pv-click'); } },
      on: (...ns) => ns.forEach(n => each(n, e => e.classList.add('pv-on'))),
      hide: n => each(n, e => e.classList.add('hidden')),
      show: n => each(n, e => { e.classList.remove('hidden'); void e.offsetWidth; }),   // offsetWidth: lets it fade in
      text: (n, v) => each(n, e => { e.textContent = v; }),
      css: (n, prop, v) => each(n, e => e.style.setProperty(prop, v)),
      clear: g => el.querySelectorAll(`[data-g="${g}"]`).forEach(e => e.classList.remove('is-sel')),
      pick(n) { const e = one(n); if (!e) return; if (e.dataset.g) this.clear(e.dataset.g); e.classList.add('is-sel'); },
      flash: (n, cls) => { if (!instant) restart(one(n), cls); },
      glow: n => { if (!instant) one(n)?.classList.add('pv-glow'); }
    };
  }

  /* ════════════════════════════════════════════════════════════
     THE CLOCK — plays scenes one after another
     ════════════════════════════════════════════════════════════ */
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = 0, t = 0, fired = 0, skipped = false, h = null;
  let playing = !reduceMotion, inView = false, raf = 0, last = 0;

  function show(i, instant) {
    cur = i; t = 0; fired = 0; skipped = !!instant;
    const S = SCENES[i], el = sceneEls[i];
    el.innerHTML = S.html();                       // a fresh copy, so the scene starts from the beginning
    el.classList.toggle('pv-instant', !!instant);
    sceneEls.forEach((s, k) => { s.classList.toggle('is-on', k === i); s.inert = k !== i; s.setAttribute('aria-hidden', String(k !== i)); });
    h = helpers(el, !!instant);
    if (instant) {                                 // paused: jump straight to how the scene ends
      S.steps.forEach(([, fn]) => fn(h)); fired = S.steps.length;
      cursor.style.opacity = '0';
    }
    pills.forEach((p, k) => {
      const on = k === i;
      p.setAttribute('aria-selected', String(on)); p.tabIndex = on ? 0 : -1;
      p.classList.toggle('is-on', on);
      p.querySelector('.pv-bar i').style.transform = `scaleX(${instant && on ? 1 : 0})`;
    });
    // Keep the active pill in view on phones (scrolls the row only, never the page)
    const pill = pills[i];
    if (pillRow.scrollWidth > pillRow.clientWidth) pillRow.scrollTo({ left: pill.offsetLeft - (pillRow.clientWidth - pill.offsetWidth) / 2, behavior: 'smooth' });
    $('[data-pv-tab]').textContent = S.tab;
    $('[data-pv-title]').textContent = S.title;
    $('[data-pv-line]').textContent = S.line;
  }

  function frame(now) {
    raf = 0;
    if (!running()) return;
    t += Math.min(100, now - last); last = now;
    const S = SCENES[cur];
    while (fired < S.steps.length && S.steps[fired][0] <= t) S.steps[fired++][1](h);
    pills[cur].querySelector('.pv-bar i').style.transform = `scaleX(${Math.min(1, t / S.dur)})`;
    if (t >= S.dur) show((cur + 1) % SCENES.length);
    kick();
  }
  const running = () => playing && inView && !document.hidden;
  function kick() { if (!raf && running()) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  function setPlaying(on) {
    playing = on;
    root.classList.toggle('is-paused', !on);
    const btn = $('[data-pv-play]');
    btn.setAttribute('aria-pressed', String(!on));
    $('[data-pv-icon]').innerHTML = on ? ICON_PAUSE : ICON_PLAY;
    $('[data-pv-label]').textContent = on ? 'Pause' : 'Play';
    if (on && skipped) show(cur);                  // the scene was shown finished: play it from the start
    kick();
  }

  /* ── Buttons ── */
  root.addEventListener('click', e => {
    const pill = e.target.closest('[data-pv]');
    if (pill) show(Number(pill.dataset.pv), !playing);
    if (e.target.closest('[data-pv-play]')) setPlaying(!playing);
  });
  pillRow.addEventListener('keydown', e => {          // arrow keys move between pills
    const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    const rtl = document.documentElement.dir === 'rtl' && /Left|Right/.test(e.key) ? -1 : 1;
    const to = (cur + dir * rtl + SCENES.length) % SCENES.length;
    show(to, !playing); pills[to].focus();
  });

  /* ── Only play while it's on screen ── */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => { inView = en.isIntersecting; kick(); }, { threshold: 0.25 }).observe(stage);
  } else inView = true;
  document.addEventListener('visibilitychange', kick);

  setPlaying(playing);
  show(0, !playing);
  cursor.style.transform = `translate(${stage.clientWidth * 0.7}px, ${stage.clientHeight * 0.92}px)`;   // the finger starts near the bottom
  kick();
})();
