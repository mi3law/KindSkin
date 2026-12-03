/* ════════════════════════════════════════════════════════════
   KindSkin · Lessons (Premium)                       js/ks-lessons.js
   ────────────────────────────────────────────────────────────
   Six short, illustrated lessons. Every fact and tip comes from a
   government (.gov) or university / NIH research source, listed
   under each lesson with a link. Sources were opened and checked in
   November 2026 — re-check links before presenting.

     1. Comic · The Brain–Skin Loop
     2. Comic · Breaking the Pick-and-Check Loop
     3. Quiz  · Skin Myth vs. Math
     4. Tool  · Trigger Risk Calculator
     5. Cards · Flare-Up First Aid (with a 60-second breathing guide)
     6. Printables · Wallpapers, mirror notes & a habit tracker
     7. Tool  · Sleep & Your Skin (bedtime calculator)
     8. Game  · Gentle Skincare: Do or Don't?
     9. Tool  · Your Stress Toolkit (+ a private 2-minute journal)
    10. Tool  · Social Media & Your Mood

   PLUS a "Today's lesson with Kumi": a short role-play story that is
   different every day (DAILY below). Free users get 3 days, then it's
   part of Premium (js/ks-premium.js).

   Usage (app.html):  KindSkinLessons.mount(document.querySelector('#lessonsRoot'))
   Needs: js/ks-premium.js (who can open lessons)
   ════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  /* ── Sources (all .gov or NIH PubMed Central) ── */
  const SRC = {
    niams:      { name: 'NIAMS (NIH) · Acne', url: 'https://www.niams.nih.gov/health-topics/acne' },
    niamsCare:  { name: 'NIAMS (NIH) · Acne: steps to take', url: 'https://www.niams.nih.gov/health-topics/acne/diagnosis-treatment-and-steps-to-take' },
    medline:    { name: 'MedlinePlus (NIH) · Acne', url: 'https://medlineplus.gov/ency/article/000873.htm' },
    cdcSleep:   { name: 'CDC · How much sleep do I need?', url: 'https://www.cdc.gov/sleep/about/index.html' },
    cdcYrbs:    { name: 'CDC · Youth Risk Behavior Survey: sleep (2025)', url: 'https://www.cdc.gov/yrbs/youth-health-in-focus/sleep.html' },
    cdcSocial:  { name: 'CDC MMWR · Social media use & teen mental health (2024)', url: 'https://www.cdc.gov/mmwr/volumes/73/su/su7304a3.htm' },
    nimh:       { name: 'NIMH · I’m So Stressed Out! fact sheet', url: 'https://www.nimh.nih.gov/health/publications/so-stressed-out-fact-sheet' },
    nccih:      { name: 'NCCIH (NIH) · Relaxation techniques', url: 'https://www.nccih.nih.gov/health/relaxation-techniques-what-you-need-to-know' },
    picking:    { name: 'Grant & Chamberlain, 2021 · Skin-picking & hair-pulling (NIH PMC)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9063575/' },
    teenAcne:   { name: 'Szepietowska et al., 2022 · Acne in high-school students (NIH PMC)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9837594/' },
    distress:   { name: 'Halvorsen et al., 2009 · Acne & mental distress in teens (NIH PMC)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2751780/' },
    hormones:   { name: 'Branisteanu et al., 2022 · Stress hormones & acne (NIH PMC)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8753972/' },
    crh:        { name: 'Jin et al., 2023 · CRH in acne-affected skin (NIH PMC)', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10773853/' }
  };

  const LESSONS = [
    { id: 'brain-skin', emoji: '🧠', kind: 'Comic', mins: 2, tint: 'bg-violet-50', title: 'The Brain–Skin Loop',
      blurb: 'A 4-panel comic: how a stressful moment can turn into a breakout a day or two later — and how to break the loop.',
      learn: ['What stress hormones do to oil glands', 'Why flares show up later', '3 habits that interrupt the loop'],
      sources: ['hormones', 'crh', 'niams', 'cdcSleep', 'nimh'] },
    { id: 'pick-loop', emoji: '🤏', kind: 'Comic', mins: 2, tint: 'bg-pink-50', title: 'Breaking the Pick-and-Check Loop',
      blurb: 'Why picking and mirror-checking feel so hard to stop, and the method therapists use first to help.',
      learn: ['The urge → relief → regret cycle', 'Why picking can leave marks', 'Habit reversal: notice, swap, reward'],
      sources: ['picking', 'niamsCare', 'medline'] },
    { id: 'myth-math', emoji: '📊', kind: 'Quiz', mins: 3, tint: 'bg-sky-50', title: 'Skin Myth vs. Math',
      blurb: 'Guess the real numbers about teen skin, sleep and stress — then see how close you were.',
      learn: ['How common teen acne really is', 'How many teens sleep enough', 'Which skin “rules” are myths'],
      sources: ['teenAcne', 'cdcYrbs', 'cdcSocial', 'picking', 'distress', 'niams', 'niamsCare'] },
    { id: 'risk', emoji: '🧮', kind: 'Tool', mins: 1, tint: 'bg-amber-50', title: 'Trigger Risk Calculator',
      blurb: 'Tick what happened today. Get a simple trigger score and a calm plan for tonight.',
      learn: ['Which habits can make acne worse', 'A personal plan for tonight', 'Where each tip comes from'],
      sources: ['niams', 'niamsCare', 'medline', 'cdcSleep', 'nimh', 'cdcSocial'] },
    { id: 'first-aid', emoji: '🩹', kind: 'Cards', mins: 2, tint: 'bg-rose-50', title: 'Flare-Up First Aid',
      blurb: 'Swipe-through cards for the moment you wake up with a breakout before school — including a 60-second breathing guide.',
      learn: ['What to do (and not do) in 10 minutes', 'A 60-second belly-breathing guide', 'A kind reality check'],
      sources: ['niamsCare', 'medline', 'nccih', 'nimh'] },
    { id: 'printables', emoji: '🖨️', kind: 'Printables', mins: 2, tint: 'bg-emerald-50', title: 'Mirror Notes & Habit Trackers',
      blurb: 'Design and download a phone wallpaper, a mirror sticky note, or a 30-day hands-off tracker.',
      learn: ['Pick an affirmation and colours', 'Download as an image', 'Print the 30-day tracker'],
      sources: ['picking', 'niamsCare'] },
    { id: 'sleep', emoji: '😴', kind: 'Tool', mins: 2, tint: 'bg-indigo-50', title: 'Sleep & Your Skin',
      blurb: 'Find your ideal bedtime for school nights, and see how many teens really get enough sleep.',
      learn: ['How much sleep teens need', 'Your personal bedtime window', 'Easy wind-down habits'],
      sources: ['cdcSleep', 'cdcYrbs', 'nimh'] },
    { id: 'skincare', emoji: '🧴', kind: 'Game', mins: 2, tint: 'bg-cyan-50', title: 'Gentle Skincare: Do or Don’t?',
      blurb: 'Sort 8 common skincare habits into “do” and “don’t” — then get your own gentle routine.',
      learn: ['What helps and what makes acne worse', 'Why gentle beats harsh', 'A simple routine you can keep'],
      sources: ['niamsCare', 'niams', 'medline'] },
    { id: 'stress-kit', emoji: '🧰', kind: 'Tool', mins: 3, tint: 'bg-orange-50', title: 'Your Stress Toolkit',
      blurb: 'Pick the coping tools that fit you, then try a private 2-minute journal.',
      learn: ['Coping ideas from the NIMH', 'Build a 3-tool kit', 'A quick journal you keep private'],
      sources: ['nimh', 'nccih'] },
    { id: 'social', emoji: '📱', kind: 'Tool', mins: 2, tint: 'bg-fuchsia-50', title: 'Social Media & Your Mood',
      blurb: 'See how common daily scrolling is, what the research links it to, and how to make your feed kinder.',
      learn: ['What a CDC survey found', 'Link vs. cause — what’s the difference?', 'A 5-step feed check'],
      sources: ['cdcSocial', 'cdcSleep'] }
  ];

  const DONE_KEY = 'kindSkinLessonsDone';
  const readDone = () => { try { const v = JSON.parse(localStorage.getItem(DONE_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
  const markDone = id => { const d = readDone(); if (!d.includes(id)) { d.push(id); try { localStorage.setItem(DONE_KEY, JSON.stringify(d)); } catch { /* ignore */ } } };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const P = () => root.KindSkinPremium;
  const isPremium = () => !!(P() && P().isPremium());

  const sourcesHTML = ids => `
    <div class="mt-8 border-t border-slate-200 pt-4">
      <p class="text-[11px] font-extrabold uppercase tracking-widest text-slate-400">Sources</p>
      <ul class="mt-2 space-y-1">${ids.map(k => SRC[k]).map(s => `<li><a href="${s.url}" target="_blank" rel="noopener" class="text-xs font-semibold text-sky-700 underline decoration-sky-200 underline-offset-2 hover:decoration-sky-500">${esc(s.name)}</a></li>`).join('')}</ul>
      <p class="mt-3 text-[11px] text-slate-400">Educational only — not medical advice. Talk to a parent and a doctor about your skin.</p>
    </div>`;

  /* ════════════════════════════════════════════════════════════
     DRAWINGS (comic panels)
     ════════════════════════════════════════════════════════════ */
  const INK = '#334155';
  const svg = (body, label) => `<svg viewBox="0 0 200 150" class="h-auto w-full" role="img" aria-label="${esc(label)}">${body}</svg>`;
  // Kumi, KindSkin's mascot — the same cute drawing used everywhere (js/ks-illustrations.js)
  const kindie = (cx, cy, sz, mood = 'happy', fill) => (root.KindSkinArt
    ? root.KindSkinArt.kumi(cx, cy + 2 * sz, sz * 0.74, mood, fill ? { fill, sprout: fill === '#FECDD3' || !fill } : {})
    : '');
  const bg = c => `<rect width="200" height="150" rx="14" fill="${c}"/>`;
  const sparkle = (x, y, r, c) => `<path class="ks-twinkle" d="M${x} ${y - r} L${x + r * .3} ${y - r * .3} L${x + r} ${y} L${x + r * .3} ${y + r * .3} L${x} ${y + r} L${x - r * .3} ${y + r * .3} L${x - r} ${y} L${x - r * .3} ${y - r * .3} Z" fill="${c}"/>`;

  const COMICS = {
    'brain-skin': [
      { title: 'A stressful moment', art: svg(`${bg('#F5F3FF')}
          <rect x="20" y="104" width="160" height="10" rx="4" fill="#DDD6FE"/>
          <g transform="rotate(-6 136 86)"><rect x="112" y="62" width="48" height="40" rx="4" fill="#fff" stroke="#C4B5FD" stroke-width="2"/><path d="M119 74 h30 M119 83 h30 M119 92 h18" stroke="#DDD6FE" stroke-width="3" stroke-linecap="round"/><text x="150" y="98" font-size="11" font-weight="800" fill="#E11D48">?</text></g>
          <g class="ks-bob">${kindie(72, 76, 1.15, 'worried')}</g>
          <path d="M98 50 q4 6 0 10 q-4 -4 0 -10z" fill="#7DD3FC"/>
          <path class="ks-twinkle" d="M40 30 l8 -12 l-2 10 l8 0 l-10 14 l2 -10z" fill="#FCD34D"/>
          <circle cx="166" cy="30" r="14" fill="#fff" stroke="#C4B5FD" stroke-width="2"/><path d="M166 22 v8 l6 4" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`, 'Kumi looks worried at a test paper'),
        text: 'A test, an argument, a packed day. Your brain switches on its stress alarm — that’s normal, and it’s meant to help you handle a challenge.' },
      { title: 'Stress hormones travel', art: svg(`${bg('#EFF6FF')}
          <path d="M44 34 c-14 0 -18 18 -6 22 c-4 12 14 18 20 8 c8 10 26 4 22 -8 c12 -4 8 -22 -6 -22 c-4 -10 -24 -10 -30 0z" fill="#FBCFE8" stroke="#F472B6" stroke-width="2"/>
          <path d="M54 40 q6 6 0 12 M66 36 q6 8 0 16" stroke="#F472B6" stroke-width="2" fill="none"/>
          <path d="M70 70 C 90 100, 120 70, 140 104" stroke="#A78BFA" stroke-width="2.5" stroke-dasharray="5 6" fill="none"/>
          <g class="ks-drift"><circle cx="94" cy="88" r="10" fill="#7C3AED"/><text x="94" y="90.5" text-anchor="middle" font-size="7" font-weight="800" fill="#fff">CRH</text></g>
          <g class="ks-drift ks-d2"><circle cx="120" cy="80" r="13" fill="#8B5CF6"/><text x="120" y="82" text-anchor="middle" font-size="5.5" font-weight="800" fill="#fff">cortisol</text></g>
          <rect x="128" y="100" width="56" height="34" rx="8" fill="#FAD7C0"/><path d="M128 110 h56" stroke="#F3C3A6" stroke-width="2"/>
          <circle cx="146" cy="118" r="3" fill="#F3C3A6"/><circle cx="166" cy="122" r="3" fill="#F3C3A6"/>`, 'Hormones travel from the brain to the skin'),
        text: 'Stress hormones like CRH and cortisol reach your skin and attach to its receptors. Research shows they can change how your oil glands make oil.' },
      { title: 'Oil + blocked pores', art: svg(`${bg('#FFF7ED')}
          <rect x="16" y="50" width="168" height="84" rx="10" fill="#FAD7C0"/>
          <path d="M16 62 h68 q16 -16 32 0 h68" stroke="#F5BFA0" stroke-width="3" fill="none"/>
          <path d="M92 62 q-6 40 8 56 q14 -16 8 -56" fill="#FDE68A" stroke="#F59E0B" stroke-width="2"/>
          <g class="ks-bob"><circle cx="100" cy="88" r="5" fill="#FCD34D"/><circle cx="96" cy="100" r="4" fill="#FCD34D"/><circle cx="104" cy="106" r="3.5" fill="#FCD34D"/></g>
          <circle cx="100" cy="46" r="13" fill="#FCA5A5" opacity=".55"/><circle cx="100" cy="48" r="8" fill="#F87171"/><circle cx="97" cy="45" r="2" fill="#fff" opacity=".7"/>
          <text x="188" y="34" text-anchor="end" font-size="10" font-weight="700" fill="${INK}">1–3 days later</text>`, 'Oil builds up in a pore and a spot appears'),
        text: 'Extra oil plus dead skin cells can block a pore, which gets red and sore. That’s why a flare often shows up a day or two after the stress — not during it.' },
      { title: 'Breaking the loop', art: svg(`${bg('#ECFDF5')}
          <g class="ks-bob">${kindie(100, 84, 1.2, 'calm')}</g>
          <path d="M30 44 a16 16 0 1 0 18 20 a12 12 0 1 1 -18 -20z" fill="#FDE68A"/>
          <text class="ks-drift" x="52" y="40" font-size="12" font-weight="800" fill="#38BDF8">z</text>
          <g transform="translate(160 48)"><rect x="-16" y="-14" width="32" height="40" rx="5" fill="#fff" stroke="#6EE7B7" stroke-width="2"/><path d="M-9 -4 h18 M-9 4 h18 M-9 12 h10" stroke="#A7F3D0" stroke-width="3" stroke-linecap="round"/></g>
          ${sparkle(150, 112, 6, '#F9A8D4')}${sparkle(40, 112, 5, '#FCD34D')}`, 'Kumi calm, with a moon and a journal'),
        text: 'You can’t avoid all stress, but you can soften it: sleep 8–10 hours (CDC), keep your hands off spots (NIAMS), and write it out or talk to someone you trust (NIMH).' }
    ],
    'pick-loop': [
      { title: 'The urge', art: svg(`${bg('#FFF1F2')}
          <rect x="108" y="18" width="70" height="104" rx="34" fill="#E0F2FE" stroke="#BAE6FD" stroke-width="3"/>
          <g opacity=".7">${kindie(143, 72, .9, 'worried', '#FDE2E7')}</g>
          <g class="ks-bob">${kindie(62, 82, 1.1, 'worried')}</g>
          <g class="ks-sway"><circle cx="96" cy="46" r="9" fill="none" stroke="${INK}" stroke-width="3"/><path d="M102 52 l8 8" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g>`, 'Kumi checks the mirror up close'),
        text: 'You notice a spot and feel a strong pull to check it, again and again, or to “fix” it. Lots of people feel this — it’s a habit loop, not a character flaw.' },
      { title: 'The pick', art: svg(`${bg('#FEF2F2')}
          <g>${kindie(100, 80, 1.3, 'worried')}</g>
          <g class="ks-write"><path d="M150 132 q-10 -30 -22 -44" stroke="#FECDD3" stroke-width="14" stroke-linecap="round" fill="none"/><circle cx="126" cy="86" r="6" fill="#FECDD3"/></g>
          <circle cx="116" cy="76" r="5" fill="#F87171"/>`, 'A hand reaches toward a spot'),
        text: 'Picking or squeezing can feel like relief for a second. But it can push germs deeper, and NIAMS warns it can leave scars or dark marks.' },
      { title: 'The regret', art: svg(`${bg('#F8FAFC')}
          <path d="M40 30 q10 -14 26 -6 q14 -12 28 2 q14 2 10 16 h-60 q-12 -2 -4 -12z" fill="#CBD5E1"/>
          <g class="ks-drift"><path d="M56 52 v8 M72 52 v10 M88 52 v8" stroke="#94A3B8" stroke-width="2.5" stroke-linecap="round"/></g>
          <g>${kindie(116, 92, 1.2, 'sad')}</g>
          <circle cx="132" cy="84" r="8" fill="#FCA5A5" opacity=".6"/><circle cx="132" cy="84" r="5" fill="#EF4444"/>`, 'Kumi feels sad, the spot is redder'),
        text: 'Then comes the regret: the spot looks redder and you feel worse — which makes the next urge stronger. That’s the loop.' },
      { title: 'Notice, swap, reward', art: svg(`${bg('#F0FDF4')}
          <g class="ks-bob">${kindie(76, 84, 1.15, 'happy')}</g>
          <g class="ks-beat"><circle cx="118" cy="104" r="12" fill="#A78BFA"/><path d="M110 100 q8 -6 16 0" stroke="#fff" stroke-width="2" fill="none"/></g>
          <g transform="translate(156 46)"><circle r="18" fill="#fff" stroke="#34D399" stroke-width="3"/><path d="M0 -10 v10 l7 5" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>
          ${sparkle(40, 40, 6, '#FCD34D')}${sparkle(170, 110, 5, '#F9A8D4')}`, 'Kumi holds a stress ball, a timer nearby'),
        text: '“Habit reversal training” is the first treatment therapists use for skin-picking: 1) notice the urge, 2) do something else with your hands (squeeze a ball, clasp your hands), 3) reward yourself.' }
    ]
  };

  function comicHTML(id) {
    const panels = COMICS[id];
    return `
      <ol class="grid gap-4 sm:grid-cols-2">${panels.map((p, i) => `
        <li class="lesson-in overflow-hidden rounded-3xl border border-slate-200 bg-white" style="animation-delay:${i * 120}ms">
          <div class="relative">${p.art}<span class="absolute start-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-slate-900 text-xs font-extrabold text-white">${i + 1}</span></div>
          <div class="px-4 pb-4 pt-3"><p class="text-sm font-extrabold text-slate-900">${p.title}</p><p class="mt-1 text-sm leading-relaxed text-slate-600">${p.text}</p></div>
        </li>`).join('')}
      </ol>
      ${id === 'pick-loop' ? `<p class="mt-5 text-sm leading-relaxed text-slate-600"><b>How common is it?</b> In a big U.S. survey, about <b>2 in 100</b> adults had skin-picking disorder. If picking takes up a lot of your time or leaves marks, a doctor or counsellor can help — that’s exactly what they’re there for.</p>` : ''}`;
  }

  /* ════════════════════════════════════════════════════════════
     QUIZ · Skin Myth vs. Math
     ════════════════════════════════════════════════════════════ */
  const QUIZ = [
    { type: 'number', q: 'In a study of 730 high-school students (ages 15–19), how many out of 100 had acne on their face?', answer: 75, min: 0, max: 100, unit: 'out of 100',
      explain: 'About 3 in 4 (74.9%). Acne is one of the most normal parts of being a teenager.', src: 'teenAcne' },
    { type: 'number', q: 'Out of 100 U.S. high-school students, how many get at least 8 hours of sleep on a school night?', answer: 24, min: 0, max: 100, unit: 'out of 100',
      explain: 'Only about 1 in 4 (2025). Teens need 8–10 hours a night, so most are running short — and sleep matters for stress and skin.', src: 'cdcYrbs' },
    { type: 'tf', q: 'Myth or fact: Washing your face really hard with a scrub clears acne faster.', answer: false,
      explain: 'Myth. NIAMS says scrubbing too hard can make acne worse. Use a mild cleanser and skip rough scrub pads.', src: 'niams' },
    { type: 'number', q: 'Out of 100 U.S. high-school students, how many use social media at least several times a day?', answer: 77, min: 0, max: 100, unit: 'out of 100',
      explain: '77 out of 100. Teens who used it most often were more likely to feel sad or hopeless — a link, not proof that one causes the other.', src: 'cdcSocial' },
    { type: 'tf', q: 'Myth or fact: Stress can make acne worse.', answer: true,
      explain: 'Fact. NIAMS lists stress as one of the things that can make acne worse.', src: 'niams' },
    { type: 'number', q: 'In a study of 3,775 teens, girls with acne had about how many times the odds of mental distress compared with girls without acne?', answer: 2, min: 1, max: 5, step: 0.5, unit: '× the odds',
      explain: 'About 2 times (boys: about 1.7 times). Acne affects feelings, not just skin — and that’s worth talking about.', src: 'distress' },
    { type: 'tf', q: 'Myth or fact: Squeezing a pimple helps it heal faster.', answer: false,
      explain: 'Myth. Squeezing or picking can cause scars or dark blotches, according to NIAMS.', src: 'niamsCare' },
    { type: 'number', q: 'In a big U.S. survey of about 10,000 adults, how many out of 100 had skin-picking disorder?', answer: 2, min: 0, max: 20, unit: 'out of 100',
      explain: 'About 2 in 100 (2.1%). It’s more common than most people think, and there is effective help.', src: 'picking' }
  ];

  function quizMount(box) {
    const st = { i: 0, score: 0, guess: null, revealed: false };
    const draw = () => {
      if (st.i >= QUIZ.length) {
        markDone('myth-math');
        box.innerHTML = `
          <div class="lesson-in rounded-3xl border border-slate-200 bg-white p-6 text-center sm:p-10">
            <p class="text-5xl" aria-hidden="true">🎉</p>
            <p class="mt-3 text-2xl font-extrabold text-slate-900">${st.score} / ${QUIZ.length} close guesses</p>
            <p class="mx-auto mt-2 max-w-md text-sm text-slate-600">The big takeaway: acne is very common, sleep and stress matter, and gentle care beats harsh fixes.</p>
            <button type="button" data-q="restart" class="mt-6 rounded-full bg-slate-900 px-6 py-3 text-sm font-bold text-white hover:bg-slate-800">Play again</button>
          </div>`;
        return;
      }
      const q = QUIZ[st.i], src = SRC[q.src];
      const progress = `<div class="flex gap-1" aria-hidden="true">${QUIZ.map((_, k) => `<span class="h-1.5 flex-1 rounded-full ${k < st.i ? 'bg-sky-400' : k === st.i ? 'bg-slate-900' : 'bg-slate-200'}"></span>`).join('')}</div>`;
      let body;
      if (q.type === 'number') {
        const g = st.guess ?? Math.round((q.min + q.max) / 2);
        const close = st.revealed && Math.abs(g - q.answer) <= (q.max - q.min) * 0.1;
        const pct = v => ((v - q.min) / (q.max - q.min)) * 100;
        body = `
          <label class="mt-5 block"><span class="flex items-baseline justify-between text-sm font-bold text-slate-700">Your guess <span class="text-2xl font-extrabold text-slate-900">${g} <span class="text-sm font-semibold text-slate-400">${q.unit}</span></span></span>
            <input type="range" data-q="guess" min="${q.min}" max="${q.max}" step="${q.step || 1}" value="${g}" class="mt-3 w-full accent-violet-600" ${st.revealed ? 'disabled' : ''}></label>
          ${st.revealed ? `
            <div class="mt-6 space-y-3" role="img" aria-label="Your guess ${g}, real answer ${q.answer}">
              <div><div class="flex justify-between text-xs font-bold text-slate-500"><span>Your guess</span><span>${g}</span></div><div class="mt-1 h-3 rounded-full bg-slate-100"><div class="bar-in h-full rounded-full bg-violet-500" style="width:${pct(g)}%"></div></div></div>
              <div><div class="flex justify-between text-xs font-bold text-slate-500"><span>Real number</span><span>${q.answer}</span></div><div class="mt-1 h-3 rounded-full bg-slate-100"><div class="bar-in h-full rounded-full bg-sky-600" style="width:${pct(q.answer)}%"></div></div></div>
            </div>
            <p class="mt-4 text-sm font-extrabold ${close ? 'text-emerald-700' : 'text-slate-900'}">${close ? '✓ Close guess!' : 'Interesting — here’s the real number.'}</p>` : ''}`;
        if (st.revealed && close && !st.counted) { st.score++; st.counted = true; }
      } else {
        const right = st.revealed && st.guess === q.answer;
        if (st.revealed && right && !st.counted) { st.score++; st.counted = true; }
        body = `
          <div class="mt-5 grid grid-cols-2 gap-3">
            ${[['Myth', false], ['Fact', true]].map(([l, v]) => {
              const picked = st.guess === v, correct = st.revealed && q.answer === v;
              return `<button type="button" data-q="tf" data-v="${v}" ${st.revealed ? 'disabled' : ''} class="rounded-2xl border-2 px-4 py-4 text-base font-extrabold transition duration-200 ${correct ? 'scale-105 border-emerald-400 bg-emerald-50 text-emerald-800 shadow-md' : picked ? 'scale-105 border-slate-900 bg-slate-50 text-slate-900 shadow-md' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}">${l === 'Myth' ? '🙅 ' : '✅ '}${l}</button>`;
            }).join('')}
          </div>
          ${st.revealed ? `<p class="mt-4 text-sm font-extrabold ${right ? 'text-emerald-700' : 'text-slate-900'}">${right ? '✓ You got it!' : 'Not quite.'}</p>` : ''}`;
      }
      box.innerHTML = `
        <div class="lesson-in rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
          ${progress}
          <p class="mt-4 text-xs font-bold text-slate-400">Question ${st.i + 1} of ${QUIZ.length}</p>
          <h3 class="mt-1 text-lg font-extrabold leading-snug text-slate-900 sm:text-xl">${q.q}</h3>
          ${body}
          ${st.revealed ? `<p class="mt-1 text-sm leading-relaxed text-slate-600">${q.explain}</p><p class="mt-2 text-[11px] text-slate-400">Source: <a href="${src.url}" target="_blank" rel="noopener" class="underline">${esc(src.name)}</a></p>` : ''}
          <div class="mt-6 flex justify-end">
            ${st.revealed ? `<button type="button" data-q="next" class="rounded-full bg-slate-900 px-6 py-3 text-sm font-bold text-white hover:bg-slate-800">${st.i === QUIZ.length - 1 ? 'See my score' : 'Next question →'}</button>`
              : `<button type="button" data-q="reveal" ${q.type === 'tf' && st.guess == null ? 'disabled' : ''} class="rounded-full bg-pink-500 px-6 py-3 text-sm font-bold text-white hover:bg-pink-600 disabled:opacity-40">Reveal the answer</button>`}
          </div>
        </div>`;
    };
    box.addEventListener('input', e => { if (e.target.dataset.q === 'guess') { st.guess = Number(e.target.value); const out = e.target.closest('label').querySelector('.text-2xl'); out.firstChild.textContent = st.guess + ' '; } });
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-q]');
      if (!b || b.disabled) return;
      const a = b.dataset.q;
      if (a === 'tf') { st.guess = b.dataset.v === 'true'; draw(); }
      if (a === 'reveal') { if (QUIZ[st.i].type === 'number' && st.guess == null) st.guess = Math.round((QUIZ[st.i].min + QUIZ[st.i].max) / 2); st.revealed = true; draw(); }
      if (a === 'next') { st.i++; st.guess = null; st.revealed = false; st.counted = false; draw(); }
      if (a === 'restart') { Object.assign(st, { i: 0, score: 0, guess: null, revealed: false, counted: false }); draw(); }
    });
    draw();
  }

  /* ════════════════════════════════════════════════════════════
     TOOL · Trigger Risk Calculator
     The points are KindSkin's own simple scoring of triggers that
     NIAMS / MedlinePlus list as things that can make acne worse.
     It is NOT a medical prediction.
     ════════════════════════════════════════════════════════════ */
  const TRIGGERS = [
    { id: 'stress', emoji: '🎚️', label: 'Very stressful day, exam or big event', pts: 20, src: 'niams',
      plan: 'Write down what stressed you and one thing you handled well. NIMH suggests keeping a journal.' },
    { id: 'sleep', emoji: '😴', label: 'Slept less than 8 hours last night', pts: 15, src: 'cdcSleep',
      plan: 'Aim for 8–10 hours tonight (the CDC’s range for teens): set a bedtime alarm 30 minutes early.' },
    { id: 'pick', emoji: '🤏', label: 'Picked or squeezed a spot', pts: 20, src: 'niamsCare',
      plan: 'Hands off for the rest of the night. Squeezing or picking can cause scars or dark marks (NIAMS).' },
    { id: 'scrub', emoji: '🧽', label: 'Scrubbed hard or used harsh products', pts: 15, src: 'niams',
      plan: 'Wash once tonight with a mild cleanser and lukewarm water — no rough scrub pads.' },
    { id: 'sweat', emoji: '💦', label: 'Lots of sweat or humidity, didn’t rinse after', pts: 10, src: 'medline',
      plan: 'Shower or rinse and change into clean, dry clothes. Heavy sweating and humidity can trigger breakouts (MedlinePlus).' },
    { id: 'pressure', emoji: '🎒', label: 'Helmet, tight clothes or backpack rubbing skin', pts: 10, src: 'niams',
      plan: 'Give that skin a break tonight and loosen straps tomorrow. Pressure and friction can make acne worse (NIAMS).' },
    { id: 'scroll', emoji: '📱', label: 'Lots of late-night scrolling', pts: 10, src: 'cdcSocial',
      plan: 'Put your phone across the room 30 minutes before bed and try a calm routine instead.' }
  ];

  function riskMount(box) {
    const on = new Set();
    const level = s => (s < 25 ? { label: 'Low', icon: '🌤️', color: '#059669', bg: 'bg-emerald-50 text-emerald-800' } : s < 55 ? { label: 'Medium', icon: '⛅', color: '#D97706', bg: 'bg-amber-50 text-amber-900' } : { label: 'High', icon: '🌧️', color: '#E11D48', bg: 'bg-rose-50 text-rose-800' });
    const gauge = s => {
      const a = Math.PI * (1 - s / 100), x = 100 + 80 * Math.cos(a), y = 100 - 80 * Math.sin(a), L = level(s);
      return `<svg viewBox="0 0 200 116" class="mx-auto w-full max-w-[260px]" role="img" aria-label="Trigger score ${s} out of 100, ${L.label}">
        <path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="#E2E8F0" stroke-width="16" stroke-linecap="round"/>
        ${s > 0 ? `<path d="M20 100 A80 80 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${L.color}" stroke-width="16" stroke-linecap="round" style="transition:all .5s"/>` : ''}
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="9" fill="#fff" stroke="${L.color}" stroke-width="4"/>
        <text x="100" y="92" text-anchor="middle" font-size="30" font-weight="800" fill="#0f172a">${s}</text>
        <text x="100" y="110" text-anchor="middle" font-size="10" font-weight="700" fill="#64748b">out of 100</text></svg>`;
    };
    const draw = () => {
      const score = Math.min(100, TRIGGERS.filter(t => on.has(t.id)).reduce((s, t) => s + t.pts, 0)), L = level(score);
      const picked = TRIGGERS.filter(t => on.has(t.id));
      box.innerHTML = `
        <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div class="lesson-in rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
            <p class="text-sm font-extrabold text-slate-900">What happened today? <span class="font-semibold text-slate-400">Tick any</span></p>
            <div class="mt-4 grid gap-2.5">${TRIGGERS.map(t => `
              <button type="button" data-t="${t.id}" aria-pressed="${on.has(t.id)}" class="flex items-center gap-3 rounded-2xl border px-3.5 py-3 text-start transition duration-200 ${on.has(t.id) ? 'scale-[1.02] border-sky-400 bg-sky-50 shadow-md' : 'border-slate-200 bg-white hover:border-slate-300'}">
                <span class="text-xl" aria-hidden="true">${t.emoji}</span><span class="flex-1 text-sm font-semibold text-slate-700">${t.label}</span>
                <span class="grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 text-xs font-extrabold ${on.has(t.id) ? 'border-sky-500 bg-sky-500 text-white' : 'border-slate-200'}">${on.has(t.id) ? '✓' : ''}</span>
              </button>`).join('')}</div>
          </div>
          <div class="space-y-4 lg:sticky lg:top-40">
            <div class="lesson-in rounded-3xl border border-slate-200 bg-white p-5 text-center">
              <p class="text-xs font-extrabold uppercase tracking-widest text-slate-400">Trigger score</p>
              ${gauge(score)}
              <p class="mt-1 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-extrabold ${L.bg}"><span aria-hidden="true">${L.icon}</span>${L.label}</p>
              <p class="mt-3 text-[11px] leading-relaxed text-slate-400">A simple points total of known triggers — not a medical prediction.</p>
            </div>
          </div>
        </div>
        <div class="lesson-in mt-5 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
          <p class="text-sm font-extrabold text-slate-900">🌙 Your calm plan for tonight</p>
          ${picked.length ? `<ol class="mt-3 space-y-3">${picked.map((t, i) => `<li class="flex gap-3"><span class="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-900 text-xs font-extrabold text-white">${i + 1}</span><span class="text-sm leading-relaxed text-slate-700">${t.plan} <a href="${SRC[t.src].url}" target="_blank" rel="noopener" class="whitespace-nowrap text-xs font-semibold text-sky-700 underline">source</a></span></li>`).join('')}</ol>`
            : '<p class="mt-2 text-sm text-slate-500">Tick anything that happened today and your plan appears here. Nothing ticked? Keep doing what you’re doing 💗</p>'}
        </div>`;
      if (picked.length) markDone('risk');
    };
    box.addEventListener('click', e => { const b = e.target.closest('[data-t]'); if (!b) return; const id = b.dataset.t; on.has(id) ? on.delete(id) : on.add(id); draw(); });
    draw();
  }

  /* ════════════════════════════════════════════════════════════
     CARDS · Flare-Up First Aid (swipe or use the arrows)
     ════════════════════════════════════════════════════════════ */
  const AID = [
    { emoji: '🛑', title: 'Pause. Hands off.', tint: 'from-rose-50', text: 'You just saw a new spot and school starts soon. First: don’t squeeze it. Picking can cause scars or dark blotches (NIAMS) — and it usually looks worse, not better.' },
    { emoji: '🫧', title: 'Gentle care, 2 minutes', tint: 'from-sky-50', text: 'Wash with a mild cleanser and lukewarm water. Skip harsh soaps and rough scrubs. If you use products, choose ones labelled “noncomedogenic” (they don’t clog pores), plus sunscreen (NIAMS).' },
    { emoji: '🌬️', title: '60-second belly breath', tint: 'from-violet-50', breath: true, text: 'Slow belly breathing may help lower stress (NCCIH says early research looks promising). Breathe in for 4, out for 6. Tap start and follow the circle.' },
    { emoji: '💭', title: 'A kind reality check', tint: 'from-amber-50', text: 'Ask yourself: “Would I judge a friend for this spot?” Almost 3 in 4 high-schoolers in one study had acne. You are not the only one walking into school with a breakout today.' },
    { emoji: '🚪', title: 'Go — you’ve got this', tint: 'from-emerald-50', text: 'Focus on your first plan for the day: who you’ll sit with, what you’ll say first. Tonight, stick to your sleep routine and talk to someone if it’s still on your mind (NIMH).' }
  ];

  function aidMount(box) {
    let i = 0, timer = null;
    box.innerHTML = `
      <div class="relative">
        <div data-track class="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3" style="scrollbar-width:none">
          ${AID.map((c, k) => `
            <article class="lesson-in w-[86%] shrink-0 snap-center rounded-3xl border border-slate-200 bg-gradient-to-b ${c.tint} to-white p-6 sm:w-[70%] sm:p-8" style="animation-delay:${k * 80}ms" aria-label="Card ${k + 1} of ${AID.length}">
              <p class="text-xs font-extrabold uppercase tracking-widest text-slate-400">Card ${k + 1} of ${AID.length}</p>
              <p class="mt-4 text-4xl" aria-hidden="true">${c.emoji}</p>
              <h3 class="mt-3 text-xl font-extrabold text-slate-900">${c.title}</h3>
              <p class="mt-2 text-sm leading-relaxed text-slate-600">${c.text}</p>
              ${c.breath ? `
                <div class="mt-5 flex flex-col items-center">
                  <div class="relative grid h-36 w-36 place-items-center">
                    <span data-breath-circle class="absolute inset-0 rounded-full bg-violet-200/70" style="transform:scale(.55);transition:transform 4s ease-in-out"></span>
                    <span data-breath-label class="relative text-sm font-extrabold text-violet-900">Ready?</span>
                  </div>
                  <button type="button" data-breath class="mt-3 rounded-full bg-violet-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-700">Start 60 seconds</button>
                </div>` : ''}
            </article>`).join('')}
        </div>
        <div class="mt-3 flex items-center justify-between">
          <button type="button" data-aid="-1" class="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50">←</button>
          <div data-dots class="flex gap-1.5"></div>
          <button type="button" data-aid="1" class="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50">→</button>
        </div>
      </div>`;
    const track = box.querySelector('[data-track]'), cards = [...track.children];
    const dots = () => { box.querySelector('[data-dots]').innerHTML = AID.map((_, k) => `<span class="h-2 rounded-full transition-all ${k === i ? 'w-6 bg-slate-900' : 'w-2 bg-slate-300'}"></span>`).join(''); };
    const go = k => { i = Math.max(0, Math.min(AID.length - 1, k)); track.scrollTo({ left: cards[i].offsetLeft - track.offsetLeft - (track.clientWidth - cards[i].clientWidth) / 2, behavior: 'smooth' }); dots(); if (i === AID.length - 1) markDone('first-aid'); };
    track.addEventListener('scroll', () => { const mid = track.scrollLeft + track.clientWidth / 2; const k = cards.reduce((best, c, n) => (Math.abs(c.offsetLeft - track.offsetLeft + c.clientWidth / 2 - mid) < Math.abs(cards[best].offsetLeft - track.offsetLeft + cards[best].clientWidth / 2 - mid) ? n : best), 0); if (k !== i) { i = k; dots(); if (i === AID.length - 1) markDone('first-aid'); } }, { passive: true });
    box.addEventListener('click', e => {
      const a = e.target.closest('[data-aid]');
      if (a) go(i + Number(a.dataset.aid));
      const b = e.target.closest('[data-breath]');
      if (b) {
        const circle = box.querySelector('[data-breath-circle]'), label = box.querySelector('[data-breath-label]');
        clearInterval(timer);
        let t = 0; b.disabled = true; b.textContent = '60';
        const phase = () => {
          const inCycle = t % 10, breatheIn = inCycle < 4;
          circle.style.transitionDuration = breatheIn ? '4s' : '6s';
          circle.style.transform = breatheIn ? 'scale(1)' : 'scale(.55)';
          label.textContent = breatheIn ? 'Breathe in…' : 'Breathe out…';
        };
        phase();
        timer = setInterval(() => {
          t++;
          if (t >= 60) { clearInterval(timer); label.textContent = 'Nice work 💜'; circle.style.transform = 'scale(.75)'; b.disabled = false; b.textContent = 'Again'; return; }
          b.textContent = String(60 - t);
          if (t % 10 === 0 || t % 10 === 4) phase();
        }, 1000);
      }
    });
    dots();
  }

  /* ════════════════════════════════════════════════════════════
     PRINTABLES · drawn on a <canvas>, downloaded as a PNG image
     ════════════════════════════════════════════════════════════ */
  const AFFIRMATIONS = ['My skin is not my worth.', 'Hands off, heart on.', 'Healing isn’t a straight line.', 'I am more than my reflection.', 'Be gentle. I’m growing.', 'Today I choose kindness — to me.'];
  const THEMES = [
    { id: 'blush', name: 'Blush', a: '#FFE4EC', b: '#F3E8FF', ink: '#831843' },
    { id: 'sky', name: 'Sky', a: '#E0F2FE', b: '#EDE9FE', ink: '#0C4A6E' },
    { id: 'sun', name: 'Sunny', a: '#FEF3C7', b: '#FFE4E6', ink: '#78350F' },
    { id: 'mint', name: 'Mint', a: '#DCFCE7', b: '#E0F2FE', ink: '#14532D' }
  ];
  const FORMATS = {
    wallpaper: { name: 'Phone wallpaper', w: 1080, h: 1920, file: 'kindskin-wallpaper.png' },
    note: { name: 'Mirror sticky note', w: 1200, h: 1200, file: 'kindskin-mirror-note.png' },
    tracker: { name: '30-day hands-off tracker', w: 1240, h: 1754, file: 'kindskin-30-day-tracker.png' },
    stickers: { name: 'Kumi sticker sheet 🎁', w: 1240, h: 1754, file: 'kumi-sticker-sheet.png' }
  };
  const HEART = 'M12 21s-7.5-4.6-9.6-9.1C.9 8.6 2.9 4.5 6.6 4.5c2.1 0 3.6 1.1 4.4 2.6.8-1.5 2.3-2.6 4.4-2.6 3.7 0 5.7 4.1 4.2 7.4C19.5 16.4 12 21 12 21z';

  function wrapLines(ctx, text, maxW) {
    const words = text.split(' '), lines = [];
    let line = '';
    words.forEach(w => { const test = line ? line + ' ' + w : w; if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else line = test; });
    if (line) lines.push(line);
    return lines;
  }
  function drawPrintable(canvas, fmt, theme, text) {
    if (fmt === 'stickers') return root.KindSkinArt && root.KindSkinArt.drawStickerSheet(canvas);
    const F = FORMATS[fmt], T = THEMES.find(t => t.id === theme), ctx = canvas.getContext('2d');
    canvas.width = F.w; canvas.height = F.h;
    const g = ctx.createLinearGradient(0, 0, F.w, F.h); g.addColorStop(0, T.a); g.addColorStop(1, T.b);
    ctx.fillStyle = g; ctx.fillRect(0, 0, F.w, F.h);
    const font = (px, weight = 800) => `${weight} ${px}px "Plus Jakarta Sans", system-ui, sans-serif`;
    const heart = (x, y, s, color) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = color; ctx.fill(new Path2D(HEART)); ctx.restore(); };
    // soft circles
    ctx.globalAlpha = .35; ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(F.w * .85, F.h * .12, F.w * .25, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(F.w * .1, F.h * .9, F.w * .3, 0, 7); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    if (fmt === 'tracker') {
      ctx.fillStyle = T.ink; ctx.font = font(72); ctx.fillText('30-Day Hands-Off Tracker', F.w / 2, 170);
      ctx.font = font(32, 600); ctx.globalAlpha = .8; ctx.fillText('Colour in a heart for every day you kept your hands off your skin.', F.w / 2, 235); ctx.globalAlpha = 1;
      const cols = 5, size = 150, gapX = (F.w - cols * size) / (cols + 1), top = 320;
      for (let d = 0; d < 30; d++) {
        const c = d % cols, r = Math.floor(d / cols), x = gapX + c * (size + gapX) + size / 2, y = top + r * 190 + size / 2;
        ctx.save(); ctx.translate(x - 72, y - 78); ctx.scale(6, 6); ctx.strokeStyle = T.ink; ctx.lineWidth = .35; ctx.fillStyle = 'rgba(255,255,255,.75)'; const p = new Path2D(HEART); ctx.fill(p); ctx.stroke(p); ctx.restore();
        ctx.fillStyle = T.ink; ctx.font = font(34, 700); ctx.fillText(String(d + 1), x, y + 8);
      }
      ctx.font = font(36, 800); ctx.fillText('When the urge shows up:', F.w / 2, 1530);
      ctx.font = font(30, 600); ctx.fillText('1. Notice it   2. Keep your hands busy   3. Reward yourself', F.w / 2, 1585);
      ctx.font = font(24, 600); ctx.globalAlpha = .6; ctx.fillText('Habit reversal steps · Grant & Chamberlain, 2021 (NIH PMC) · kindskin', F.w / 2, 1680); ctx.globalAlpha = 1;
      return;
    }
    const big = fmt === 'wallpaper' ? 104 : 96, maxW = F.w * .78;
    ctx.font = font(big);
    const lines = wrapLines(ctx, text, maxW), lh = big * 1.18, startY = F.h / 2 - ((lines.length - 1) * lh) / 2 + (fmt === 'wallpaper' ? 60 : 30);
    heart(F.w / 2 - 60, startY - lh - (fmt === 'wallpaper' ? 170 : 130), 5, T.ink);
    ctx.fillStyle = T.ink;
    lines.forEach((l, k) => ctx.fillText(l, F.w / 2, startY + k * lh));
    ctx.font = font(30, 700); ctx.globalAlpha = .55; ctx.fillText('KindSkin · be kind to your mind', F.w / 2, F.h - (fmt === 'wallpaper' ? 160 : 80)); ctx.globalAlpha = 1;
  }

  function printablesMount(box) {
    const st = { fmt: 'wallpaper', theme: 'blush', text: AFFIRMATIONS[0] };
    const seg = (key, items, cur) => items.map(([v, l]) => `<button type="button" data-p="${key}" data-v="${v}" aria-pressed="${v === cur}" class="rounded-full border px-3.5 py-2 text-xs font-bold transition duration-200 ${v === cur ? 'scale-105 border-slate-900 bg-slate-900 text-white shadow' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}">${l}</button>`).join('');
    const draw = () => {
      box.innerHTML = `
        <div class="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div class="lesson-in space-y-5 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6">
            <div><p class="text-sm font-extrabold text-slate-900">1 · What do you want to make?</p><div class="mt-2 flex flex-wrap gap-2">${seg('fmt', Object.entries(FORMATS).map(([k, f]) => [k, f.name]), st.fmt)}</div></div>
            ${st.fmt === 'stickers' ? '<p class="text-sm text-slate-600">Your Premium welcome gift — six Kumi stickers to cut out.</p>' : ''}
            ${st.fmt !== 'tracker' && st.fmt !== 'stickers' ? `<div><p class="text-sm font-extrabold text-slate-900">2 · Pick your words</p><div class="mt-2 flex flex-wrap gap-2">${seg('text', AFFIRMATIONS.map(a => [a, a]), st.text)}</div></div>` : ''}
            ${st.fmt === 'stickers' ? '' : `<div><p class="text-sm font-extrabold text-slate-900">${st.fmt !== 'tracker' ? '3' : '2'} · Choose colours</p><div class="mt-2 flex flex-wrap gap-2">${seg('theme', THEMES.map(t => [t.id, t.name]), st.theme)}</div></div>`}
            <button type="button" data-p="download" class="w-full rounded-full bg-pink-500 px-5 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-pink-600 active:scale-95">⬇ Download ${FORMATS[st.fmt].name.toLowerCase()}</button>
            <p class="text-[11px] text-slate-400">Saves a PNG image to your device. ${st.fmt === 'tracker' ? 'Print it on A4 paper.' : st.fmt === 'note' ? 'Print it small and stick it on your mirror.' : 'Set it as your lock screen.'}</p>
          </div>
          <div class="lesson-in grid place-items-center rounded-3xl border border-slate-200 bg-slate-50 p-5">
            <canvas data-preview class="h-auto max-h-[460px] w-auto max-w-full rounded-2xl shadow-lg" aria-label="Preview"></canvas>
          </div>
        </div>`;
      const c = box.querySelector('[data-preview]');
      const paint = () => drawPrintable(c, st.fmt, st.theme, st.text);
      paint();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(paint);
    };
    box.addEventListener('click', async e => {
      const b = e.target.closest('[data-p]');
      if (!b) return;
      if (b.dataset.p === 'download') {
        const c = document.createElement('canvas');
        await drawPrintable(c, st.fmt, st.theme, st.text);
        c.toBlob(blob => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = FORMATS[st.fmt].file; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); });
        markDone('printables');
        return;
      }
      st[b.dataset.p] = b.dataset.v;
      draw();
    });
    draw();
  }

  /* ════════════════════════════════════════════════════════════
     7 · SLEEP & YOUR SKIN — bedtime calculator + CDC numbers
     ════════════════════════════════════════════════════════════ */
  function sleepMount(box) {
    let wake = 6.5;   // hours, e.g. 6.5 = 6:30 am
    const t = h => { h = ((h % 24) + 24) % 24; const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return new Date(2000, 0, 1, hh, mm).toLocaleTimeString(root.KindSkinI18n && root.KindSkinI18n.locale || [], { hour: 'numeric', minute: '2-digit' }); };
    const pos = h => { let x = ((h % 24) + 24) % 24; if (x < 12) x += 24; return ((x - 18) / 18) * 100; };   // 6 pm → noon
    const bars = [['All high-school students', 24, '#6366F1'], ['9th grade', 31, '#818CF8'], ['12th grade', 20, '#4F46E5']];
    box.innerHTML = `
      <div class="grid items-start gap-5 lg:grid-cols-2">
        <div class="lesson-in rounded-3xl bg-gradient-to-br from-indigo-100 via-violet-50 to-sky-50 p-5 sm:p-7">
          <label for="slWake" class="text-sm font-extrabold text-slate-900">⏰ What time do you wake up on school days?</label>
          <p data-o="wake" class="mt-2 text-4xl font-extrabold tracking-tight text-indigo-900"></p>
          <input id="slWake" type="range" min="5" max="9" step="0.25" value="${wake}" class="mt-3 w-full accent-indigo-600">
          <p class="mt-6 text-sm font-semibold text-slate-700">To get the <b>8–10 hours</b> teens need, aim to be asleep between</p>
          <p data-o="window" class="mt-1 text-2xl font-extrabold text-indigo-700"></p>
          <div class="relative mt-6 h-12" aria-hidden="true">
            <div class="absolute inset-x-0 top-4 h-4 rounded-full bg-white/80"></div>
            <div data-o="band" class="absolute top-4 h-4 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-300"></div>
            <span class="absolute left-0 top-9 text-[10px] font-bold text-slate-500">6 pm</span><span class="absolute left-1/3 top-9 -translate-x-1/2 text-[10px] font-bold text-slate-500">midnight</span><span class="absolute right-0 top-9 text-[10px] font-bold text-slate-500">noon</span>
            <span class="absolute -top-1 text-lg" style="left:calc(${pos(21)}% - 9px)">🌙</span>
          </div>
        </div>
        <div class="lesson-in rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-7">
          <p class="text-sm font-extrabold text-slate-900">How many U.S. high-schoolers get 8+ hours on a school night?</p>
          <div class="mt-5 space-y-4">${bars.map(([l, v, c]) => `
            <div><div class="flex justify-between text-xs font-bold text-slate-600"><span>${l}</span><span>${v}%</span></div>
              <div class="mt-1.5 h-3 overflow-hidden rounded-full bg-slate-100"><div class="bar-in h-full rounded-full" style="width:${v}%;background:${c}"></div></div></div>`).join('')}
          </div>
          <p class="mt-4 text-sm leading-relaxed text-slate-600">Only about <b>1 in 4</b> get enough — and it drops as students get older. Short sleep keeps stress hormones up, so sleep is skincare too.</p>
          <p class="mt-5 text-sm font-extrabold text-slate-900">Wind-down ideas</p>
          <ul class="mt-2 space-y-1.5 text-sm text-slate-700">
            <li>🌙 Stick to a sleep routine — same bedtime most nights (NIMH)</li>
            <li>📱 Phone across the room 30 minutes before sleep</li>
            <li>📓 Write tomorrow’s worries down so your brain can let go</li>
          </ul>
        </div>
      </div>`;
    const update = () => {
      box.querySelector('[data-o="wake"]').textContent = t(wake);
      box.querySelector('[data-o="window"]').textContent = `${t(wake - 10)} – ${t(wake - 8)}`;
      const band = box.querySelector('[data-o="band"]'), a = pos(wake - 10), b = pos(wake);
      band.style.left = a + '%'; band.style.width = (b - a) + '%';
    };
    box.querySelector('#slWake').addEventListener('input', e => { wake = Number(e.target.value); update(); markDone('sleep'); });
    update();
  }

  /* ════════════════════════════════════════════════════════════
     8 · GENTLE SKINCARE: DO OR DON'T? — a sorting game
     ════════════════════════════════════════════════════════════ */
  const SKIN_CARDS = [
    { text: 'Wash with a mild cleanser in the morning, at night, and after heavy exercise.', emoji: '🫧', ok: true, why: 'NIAMS recommends exactly this — gentle and regular.', src: 'niamsCare', when: 'Morning & night' },
    { text: 'Scrub hard with a rough pad to “clean out” pores.', emoji: '🧽', ok: false, why: 'Scrubbing too hard can make acne worse. Skip rough scrub pads.', src: 'niams' },
    { text: 'Squeeze a pimple so it heals faster.', emoji: '🤏', ok: false, why: 'Squeezing or picking can cause scars or dark blotches.', src: 'niamsCare' },
    { text: 'Choose products labelled “noncomedogenic”.', emoji: '🏷️', ok: true, why: 'Noncomedogenic means they don’t clog pores.', src: 'niamsCare', when: 'When you shop' },
    { text: 'Use sunscreen and avoid sunburn.', emoji: '🧴', ok: true, why: 'NIAMS lists sunscreen as one of the steps to take.', src: 'niamsCare', when: 'Every morning' },
    { text: 'Dry out spots with strong soaps or astringents.', emoji: '🧪', ok: false, why: 'Strong soaps and astringents are on NIAMS’s “try to avoid” list.', src: 'niamsCare' },
    { text: 'Rub or scratch spots when they itch.', emoji: '✋', ok: false, why: 'MedlinePlus says try not to squeeze, scratch, pick or rub pimples.', src: 'medline' },
    { text: 'Give skin a break from tight helmet straps and heavy backpacks.', emoji: '🎒', ok: true, why: 'Pressure from helmets, tight clothes or backpacks can make acne worse.', src: 'niams', when: 'After sports & school' }
  ];
  function skincareMount(box) {
    const st = { i: 0, score: 0, answered: null };
    const draw = () => {
      if (st.i >= SKIN_CARDS.length) {
        markDone('skincare');
        const dos = SKIN_CARDS.filter(c => c.ok);
        box.innerHTML = `
          <div class="lesson-in rounded-3xl bg-gradient-to-br from-cyan-50 via-white to-pink-50 p-6 sm:p-8">
            <p class="text-sm font-extrabold uppercase tracking-widest text-cyan-700">You sorted ${st.score} of ${SKIN_CARDS.length} right</p>
            <h3 class="mt-2 text-2xl font-extrabold text-slate-900">🧴 Your gentle routine</h3>
            <ol class="mt-4 space-y-3">${dos.map((c, k) => `<li class="flex gap-3"><span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-cyan-500 text-sm font-extrabold text-white">${k + 1}</span><span><span class="block text-sm font-bold text-slate-900">${c.emoji} ${c.text}</span><span class="block text-xs text-slate-500">${c.when}</span></span></li>`).join('')}</ol>
            <p class="mt-5 text-sm text-slate-600">And the golden rule: <b>hands off</b>. If acne is painful, leaving marks, or getting you down, a doctor can help.</p>
            <button type="button" data-g="again" class="mt-6 rounded-full bg-slate-900 px-6 py-3 text-sm font-bold text-white hover:bg-slate-800">Play again</button>
          </div>`;
        return;
      }
      const c = SKIN_CARDS[st.i], ans = st.answered, right = ans != null && ans === c.ok;
      box.innerHTML = `
        <div class="lesson-in rounded-3xl bg-gradient-to-br from-cyan-50 to-white p-5 shadow-sm ring-1 ring-cyan-100 sm:p-8">
          <div class="flex gap-1" aria-hidden="true">${SKIN_CARDS.map((_, k) => `<span class="h-1.5 flex-1 rounded-full ${k < st.i ? 'bg-cyan-400' : k === st.i ? 'bg-slate-900' : 'bg-slate-200'}"></span>`).join('')}</div>
          <p class="mt-6 text-center text-6xl" aria-hidden="true">${c.emoji}</p>
          <p class="mx-auto mt-4 max-w-md text-center text-lg font-extrabold leading-snug text-slate-900">${c.text}</p>
          <div class="mx-auto mt-6 grid max-w-sm grid-cols-2 gap-3">
            ${[[true, '👍 Do'], [false, '🙅 Don’t']].map(([v, l]) => {
              const isCorrect = ans != null && v === c.ok, picked = ans === v;
              return `<button type="button" data-g="pick" data-v="${v}" ${ans != null ? 'disabled' : ''} class="rounded-2xl border-2 px-4 py-4 text-base font-extrabold transition duration-200 ${isCorrect ? 'scale-105 border-emerald-400 bg-emerald-50 text-emerald-800 shadow-md' : picked ? 'scale-105 border-rose-300 bg-rose-50 text-rose-800' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'}">${l}</button>`;
            }).join('')}
          </div>
          ${ans != null ? `
            <p class="mt-5 text-center text-sm font-extrabold ${right ? 'text-emerald-700' : 'text-rose-700'}">${right ? '✓ Nice!' : 'Not quite —'} ${c.ok ? 'this one helps.' : 'this one can make acne worse.'}</p>
            <p class="mx-auto mt-1 max-w-md text-center text-sm text-slate-600">${c.why} <a href="${SRC[c.src].url}" target="_blank" rel="noopener" class="text-xs font-semibold text-sky-700 underline">source</a></p>
            <div class="mt-6 text-center"><button type="button" data-g="next" class="rounded-full bg-slate-900 px-6 py-3 text-sm font-bold text-white hover:bg-slate-800">${st.i === SKIN_CARDS.length - 1 ? 'See my routine' : 'Next card →'}</button></div>` : ''}
        </div>`;
    };
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-g]');
      if (!b || b.disabled) return;
      if (b.dataset.g === 'pick') { st.answered = b.dataset.v === 'true'; if (st.answered === SKIN_CARDS[st.i].ok) st.score++; }
      if (b.dataset.g === 'next') { st.i++; st.answered = null; }
      if (b.dataset.g === 'again') Object.assign(st, { i: 0, score: 0, answered: null });
      draw();
    });
    draw();
  }

  /* ════════════════════════════════════════════════════════════
     9 · YOUR STRESS TOOLKIT — pick 3 tools + a private journal
     ════════════════════════════════════════════════════════════ */
  const TOOLS = [
    { id: 'journal', emoji: '📓', title: 'Keep a journal', text: 'Write what’s stressing you and how you handled it.', src: 'nimh' },
    { id: 'sleep', emoji: '🌙', title: 'Stick to a sleep routine', text: 'Same bedtime most nights, and enough sleep.', src: 'nimh' },
    { id: 'people', emoji: '🫂', title: 'Reach out', text: 'Talk to friends or family who help you cope in a positive way.', src: 'nimh' },
    { id: 'move', emoji: '🏃', title: 'Get moving', text: 'Regular exercise — a walk, a game, dancing in your room.', src: 'nimh' },
    { id: 'breathe', emoji: '🌬️', title: 'Belly breathing', text: 'Slow breaths in for 4, out for 6. Early research says it may lower stress.', src: 'nccih' }
  ];
  const JOURNAL_KEY = 'kindSkinJournal';
  function stressMount(box) {
    const picked = new Set();
    let journal = {};
    try { journal = JSON.parse(localStorage.getItem(JOURNAL_KEY) || '{}') || {}; } catch { journal = {}; }
    const prompts = [['stress', 'What stressed me today?'], ['win', 'One thing I handled well'], ['kind', 'One kind thing I’ll do for myself tomorrow']];
    const draw = () => {
      box.innerHTML = `
        <div class="lesson-in rounded-3xl bg-gradient-to-br from-orange-50 via-white to-amber-50 p-5 shadow-sm ring-1 ring-orange-100 sm:p-7">
          <p class="text-sm font-extrabold text-slate-900">1 · Pick up to 3 tools for your kit</p>
          <div class="mt-4 grid gap-2.5 sm:grid-cols-2">${TOOLS.map(tl => {
            const on = picked.has(tl.id);
            return `<button type="button" data-k="${tl.id}" aria-pressed="${on}" class="flex items-start gap-3 rounded-2xl border px-4 py-3.5 text-start transition duration-200 ${on ? 'scale-[1.03] border-orange-400 bg-white shadow-md' : 'border-orange-100 bg-white/70 hover:border-orange-200'}">
              <span class="text-2xl" aria-hidden="true">${tl.emoji}</span>
              <span class="min-w-0 flex-1"><span class="block text-sm font-bold text-slate-900">${tl.title}</span><span class="block text-xs leading-relaxed text-slate-500">${tl.text}</span></span>
              <span class="grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 text-xs font-extrabold ${on ? 'border-orange-500 bg-orange-500 text-white' : 'border-orange-200'}">${on ? '✓' : ''}</span>
            </button>`;
          }).join('')}</div>
          ${picked.size ? `<p class="mt-4 text-sm font-semibold text-orange-800">🧰 Your kit: ${[...picked].map(id => TOOLS.find(x => x.id === id).emoji + ' ' + TOOLS.find(x => x.id === id).title).join(' · ')}</p>` : ''}
        </div>
        <div class="lesson-in mt-5 rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-7">
          <p class="text-sm font-extrabold text-slate-900">2 · Try a 2-minute journal <span class="font-semibold text-slate-400">· saved only on this device</span></p>
          <div class="mt-4 space-y-4">${prompts.map(([k, l]) => `
            <label class="block"><span class="text-sm font-bold text-slate-700">${l}</span>
              <textarea data-j="${k}" rows="2" maxlength="300" class="mt-1.5 w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 focus:border-orange-300 focus:outline-none focus:ring-4 focus:ring-orange-100">${esc(journal[k] || '')}</textarea></label>`).join('')}
          </div>
          <p class="mt-4 text-xs leading-relaxed text-slate-500">If stress ever feels like too much, tell a trusted adult or your school counsellor. In danger? Call <b>112</b> (Kuwait) or <b>988</b> (US).</p>
        </div>`;
    };
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-k]');
      if (!b) return;
      const id = b.dataset.k;
      if (picked.has(id)) picked.delete(id); else if (picked.size < 3) picked.add(id);
      if (picked.size) markDone('stress-kit');
      draw();
    });
    box.addEventListener('input', e => {
      const k = e.target.dataset.j;
      if (!k) return;
      journal[k] = e.target.value;
      try { localStorage.setItem(JOURNAL_KEY, JSON.stringify(journal)); } catch { /* storage blocked */ }
    });
    draw();
  }

  /* ════════════════════════════════════════════════════════════
     10 · SOCIAL MEDIA & YOUR MOOD — 100-dot picture + feed check
     ════════════════════════════════════════════════════════════ */
  const FEED = [
    'Mute or unfollow accounts that make you compare your skin',
    'Remember: filters and editing aren’t real skin',
    'Phone out of the bedroom 30 minutes before sleep',
    'Set an app-time reminder for after school',
    'Follow a few accounts that make you feel good'
  ];
  function socialMount(box) {
    const on = new Set();
    const dots = Array.from({ length: 100 }, (_, k) => `<span class="h-3 w-3 rounded-full sm:h-3.5 sm:w-3.5 ${k < 77 ? 'bg-fuchsia-500' : 'bg-slate-200'}" style="animation:lessonIn .4s ${k * 6}ms both"></span>`).join('');
    const draw = () => {
      box.innerHTML = `
        <div class="grid items-start gap-5 lg:grid-cols-2">
          <div class="lesson-in rounded-3xl bg-gradient-to-br from-fuchsia-50 via-white to-violet-50 p-5 shadow-sm ring-1 ring-fuchsia-100 sm:p-7">
            <p class="text-sm font-extrabold text-slate-900">Out of 100 U.S. high-school students…</p>
            <div class="mt-4 grid w-fit grid-cols-10 gap-1.5" role="img" aria-label="77 out of 100 dots coloured">${dots}</div>
            <p class="mt-4 text-3xl font-extrabold tracking-tight text-fuchsia-700">77 <span class="text-base font-bold text-slate-600">use social media at least several times a day</span></p>
            <p class="mt-3 text-sm leading-relaxed text-slate-600">Students who used it most often were more likely to say they often felt sad or hopeless.</p>
            <p class="mt-3 border-s-4 border-fuchsia-300 ps-3 text-sm leading-relaxed text-slate-600"><b>Link, not proof.</b> This shows two things happen together — not that one causes the other. Maybe scrolling affects mood, maybe low mood leads to more scrolling, or both.</p>
          </div>
          <div class="lesson-in rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 sm:p-7">
            <p class="text-sm font-extrabold text-slate-900">Your 5-step feed check</p>
            <div class="mt-4 space-y-2.5">${FEED.map((f, k) => `
              <button type="button" data-f="${k}" aria-pressed="${on.has(k)}" class="flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-start transition duration-200 ${on.has(k) ? 'scale-[1.02] border-fuchsia-400 bg-fuchsia-50 shadow-md' : 'border-slate-200 bg-white hover:border-slate-300'}">
                <span class="grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 text-xs font-extrabold ${on.has(k) ? 'border-fuchsia-500 bg-fuchsia-500 text-white' : 'border-slate-200'}">${on.has(k) ? '✓' : ''}</span>
                <span class="text-sm font-semibold text-slate-700">${f}</span>
              </button>`).join('')}</div>
            <p class="mt-4 text-sm font-bold ${on.size >= 3 ? 'text-emerald-700' : 'text-slate-500'}">${on.size >= 3 ? '🌷 That’s a kinder feed. Nice work.' : `Tick ${3 - on.size} more to finish.`}</p>
          </div>
        </div>`;
    };
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-f]');
      if (!b) return;
      const k = Number(b.dataset.f);
      on.has(k) ? on.delete(k) : on.add(k);
      if (on.size >= 3) markDone('social');
      draw();
    });
    draw();
  }

  /* ════════════════════════════════════════════════════════════
     TODAY'S LESSON WITH KUMI — a new short role-play every day.
     Each day picks the next story from DAILY (it loops after the
     last one). Every fact links to a .gov / NIH source above.
     ════════════════════════════════════════════════════════════ */
  const DAILY = [
    { emoji: '📝', prop: '📝', mood: 'worried', tint: '#EDE9FE', title: 'Kumi’s test-week breakout',
      story: [['Kumi', 'My chemistry test is tomorrow and I can feel a spot coming. Why now?! 😩'], ['You', 'Stress can show up on skin, Kumi. It’s not your fault.'], ['Kumi', 'So my skin can tell I’m nervous?']],
      fact: 'Yes — stress hormones like cortisol and CRH attach to receptors in your skin and can change how oil glands make oil. NIAMS lists stress as something that can make acne worse.', src: 'hormones',
      quiz: { q: 'When might a stress breakout show up?', options: ['During the test', 'A day or two later', 'Never — stress can’t affect skin'], answer: 1, explain: 'Oil and inflammation build up over time, so a flare often appears a day or two after the stressful moment.' },
      step: 'Write down one worry, then one thing you’ve already done to get ready.' },
    { emoji: '🧽', prop: '🧽', mood: 'wow', tint: '#E0F2FE', title: 'Kumi and the scrubbing brush',
      story: [['Kumi', 'I’m going to scrub my face SO hard tonight. That’ll clear it!'], ['You', 'Wait, Kumi — that might make it worse.'], ['Kumi', 'Really? But scrubbing feels like cleaning…']],
      fact: 'NIAMS says scrubbing your skin too hard can make acne worse. They suggest a mild cleanser and avoiding rough scrub pads, strong soaps and astringents.', src: 'niamsCare',
      quiz: { q: 'What’s the gentlest way for Kumi to wash?', options: ['A rough scrub pad, twice', 'A mild cleanser and lukewarm water', 'Strong soap to dry it out'], answer: 1, explain: 'Gentle beats harsh: a mild cleanser in the morning, at night and after heavy exercise.' },
      step: 'Tonight, wash with a mild cleanser and pat your face dry — no scrubbing.' },
    { emoji: '🤏', prop: '🎉', mood: 'worried', tint: '#FFE4EC', title: 'Kumi before the party',
      story: [['Kumi', 'Party in an hour and there’s a big spot on my chin. I’ll just squeeze it…'], ['You', 'Hands off, Kumi! 🙅'], ['Kumi', 'But it’ll be gone faster!']],
      fact: 'Squeezing or picking a pimple can cause scars or dark blotches, says NIAMS. It often looks redder afterwards, not better.', src: 'niamsCare',
      quiz: { q: 'What should Kumi do?', options: ['Squeeze it quickly', 'Leave it and use gentle care', 'Scratch at it'], answer: 1, explain: 'Leaving it alone gives it the best chance to heal without a mark.' },
      step: 'When the urge to pick hits, keep your hands busy: clasp them or squeeze a soft ball.' },
    { emoji: '🌙', prop: '📱', mood: 'calm', tint: '#E0E7FF', title: 'Kumi’s 1 a.m. scroll',
      story: [['Kumi', 'It’s 1 a.m. and I’m still watching videos. School is at 7…'], ['You', 'How many hours of sleep is that?'], ['Kumi', 'Um… not many. 😴']],
      fact: 'The CDC says teens need 8–10 hours of sleep a night — but only about 1 in 4 U.S. high-schoolers get 8 hours on school nights.', src: 'cdcSleep',
      quiz: { q: 'How much sleep do teens need?', options: ['6–7 hours', '8–10 hours', '12+ hours'], answer: 1, explain: '8–10 hours. Short sleep keeps stress hormones higher the next day.' },
      step: 'Set a bedtime alarm 30 minutes before you want to be asleep.' },
    { emoji: '🏈', prop: '⛑️', mood: 'smile', tint: '#DCFCE7', title: 'Kumi’s helmet chin',
      story: [['Kumi', 'I love football, but my chin always breaks out after practice.'], ['You', 'Maybe it’s your helmet strap?'], ['Kumi', 'A helmet can do that?']],
      fact: 'Pressure from sports helmets, tight clothes or backpacks can make acne worse (NIAMS). Washing with a mild cleanser after heavy exercise helps.', src: 'niams',
      quiz: { q: 'What might help Kumi’s chin?', options: ['Wear the helmet even tighter', 'Clean pads, loosen straps, wash after', 'Stop playing sports'], answer: 1, explain: 'Less pressure and a gentle wash after practice — and keep playing!' },
      step: 'After sport or a long day with a backpack, wash gently and change into dry clothes.' },
    { emoji: '☀️', prop: '☀️', mood: 'wow', tint: '#FEF3C7', title: 'Kumi’s Kuwait summer',
      story: [['Kumi', 'It’s SO hot today. I’m sweaty and my forehead feels oily.'], ['You', 'Heat and sweat can be tough on skin.'], ['Kumi', 'So what do I do — just wait?']],
      fact: 'MedlinePlus lists heavy sweating and humidity as things that can trigger breakouts.', src: 'medline',
      quiz: { q: 'After a sweaty day, Kumi should…', options: ['Rinse and change into dry clothes', 'Leave the sweat to dry', 'Scrub hard'], answer: 0, explain: 'A gentle rinse and clean, dry clothes help skin recover.' },
      step: 'On hot days, rinse your face gently after heavy sweating.' },
    { emoji: '🩸', prop: '📅', mood: 'calm', tint: '#FCE7F3', title: 'Kumi’s period week',
      story: [['Kumi', 'Every month my chin breaks out right before my period. Is that weird?'], ['You', 'Not weird at all, Kumi.'], ['Kumi', 'Phew. But why does it happen?']],
      fact: 'Hormone changes — including around menstrual periods — can make skin oilier and lead to breakouts (MedlinePlus).', src: 'medline',
      quiz: { q: 'Why might Kumi’s skin flare before her period?', options: ['She did something wrong', 'Hormone changes', 'Bad luck only'], answer: 1, explain: 'It’s hormones, not her fault. Tracking it helps her plan gentle care for that week.' },
      step: 'If you have periods, turn on cycle tracking in your profile to spot your own pattern.' },
    { emoji: '🛍️', prop: '🧴', mood: 'smile', tint: '#E0F2FE', title: 'Kumi at the pharmacy',
      story: [['Kumi', 'There are a hundred creams here. How do I choose?!'], ['You', 'Look at the label first.'], ['Kumi', 'What am I looking for?']],
      fact: 'NIAMS suggests choosing products labelled “noncomedogenic”, which means they don’t clog pores.', src: 'niamsCare',
      quiz: { q: 'Which label does Kumi look for?', options: ['Noncomedogenic', 'Extra-strength scrub', 'Astringent'], answer: 0, explain: 'Noncomedogenic = won’t clog pores. Simple is good.' },
      step: 'Check the label on one product you already use.' },
    { emoji: '🧴', prop: '🌞', mood: 'happy', tint: '#FEF3C7', title: 'Kumi and the sunscreen',
      story: [['Kumi', 'Sunscreen is just for the beach, right?'], ['You', 'Actually it’s part of acne care too!'], ['Kumi', 'Wait, really?']],
      fact: 'NIAMS lists using sunscreen and avoiding sunburn as one of the steps to take when you have acne.', src: 'niamsCare',
      quiz: { q: 'True or false: sunscreen is part of everyday acne care.', options: ['True', 'False'], answer: 0, explain: 'True — choose one that’s noncomedogenic so it won’t clog pores.' },
      step: 'Put your sunscreen next to your toothbrush so you remember tomorrow.' },
    { emoji: '📱', prop: '📱', mood: 'worried', tint: '#FAE8FF', title: 'Kumi and the perfect-skin feed',
      story: [['Kumi', 'Everyone online has perfect skin. Why don’t I?'], ['You', 'Lots of those pictures are filtered, Kumi.'], ['Kumi', 'I scroll so much though… is that bad for me?']],
      fact: '77 out of 100 U.S. high-schoolers use social media several times a day, and frequent users were more likely to feel sad or hopeless — a link, not proof that one causes the other (CDC).', src: 'cdcSocial',
      quiz: { q: 'What does “linked” mean here?', options: ['Social media definitely causes sadness', 'The two often happen together', 'There’s no connection at all'], answer: 1, explain: 'Linked means they show up together. It doesn’t prove which one causes the other.' },
      step: 'Mute one account that makes you compare your skin.' },
    { emoji: '📓', prop: '📓', mood: 'calm', tint: '#FFEDD5', title: 'Kumi’s worry journal',
      story: [['Kumi', 'My head is full of worries tonight.'], ['You', 'Want to try writing them down?'], ['Kumi', 'Does that actually help?']],
      fact: 'The NIMH suggests keeping a journal as one way to cope with stress.', src: 'nimh',
      quiz: { q: 'Which of these does the NIMH suggest for stress?', options: ['Keep it all inside', 'Keep a journal', 'Stay up later'], answer: 1, explain: 'Writing things down can help you see them more clearly.' },
      step: 'Write three lines: what stressed you, what went okay, and one kind thing for tomorrow.' },
    { emoji: '🫂', prop: '💬', mood: 'sad', tint: '#E0F2FE', title: 'Kumi feels alone',
      story: [['Kumi', 'I don’t want to tell anyone my skin is bothering me.'], ['You', 'Is there someone who always makes you feel better?'], ['Kumi', 'My cousin Sara, I guess…']],
      fact: 'The NIMH suggests reaching out to friends or family who help you cope in a positive way.', src: 'nimh',
      quiz: { q: 'What could help Kumi most?', options: ['Hide it from everyone', 'Talk to someone who helps her feel better', 'Post about it angrily'], answer: 1, explain: 'Sharing with someone kind makes heavy things lighter.' },
      step: 'Send one message to someone who makes you feel good.' },
    { emoji: '🌬️', prop: '🎈', mood: 'calm', tint: '#EDE9FE', title: 'Kumi’s balloon breath',
      story: [['Kumi', 'My heart is racing before my presentation.'], ['You', 'Let’s breathe like a balloon — slowly into your belly.'], ['Kumi', 'In… and out…']],
      fact: 'The NCCIH says early research suggests slow belly (diaphragmatic) breathing may help reduce stress.', src: 'nccih',
      quiz: { q: 'Belly breathing means…', options: ['Fast breaths into your chest', 'Slow breaths that fill your belly', 'Holding your breath'], answer: 1, explain: 'Slow breaths: in for about 4, out for about 6.' },
      step: 'Try 5 slow breaths right now: in for 4, out for 6.' },
    { emoji: '👯', prop: '🏫', mood: 'happy', tint: '#DCFCE7', title: 'Kumi is not the only one',
      story: [['Kumi', 'I feel like I’m the only one at school with acne.'], ['You', 'Want to guess how common it is?'], ['Kumi', 'Maybe… a few people?']],
      fact: 'In a study of 730 high-school students, about 3 in 4 (74.9%) had acne on their face.', src: 'teenAcne',
      quiz: { q: 'About how many teens in that study had acne?', options: ['1 in 10', '1 in 2', '3 in 4'], answer: 2, explain: 'Most teens deal with acne. You are definitely not alone.' },
      step: 'Next time you feel like the only one, remember: most of your classmates have been there too.' },
    { emoji: '🪞', prop: '⏲️', mood: 'worried', tint: '#FFE4EC', title: 'Kumi’s mirror loop',
      story: [['Kumi', 'I keep going back to the mirror to check my spot.'], ['You', 'Does checking make you feel better?'], ['Kumi', 'For a second… then worse.']],
      fact: 'For skin-picking, “habit reversal training” is the first-choice therapy: notice the urge, do something else with your hands, then reward yourself (NIH research).', src: 'picking',
      quiz: { q: 'The first step of habit reversal is…', options: ['Notice the urge', 'Check faster', 'Avoid mirrors forever'], answer: 0, explain: 'Noticing is the first step to changing a habit.' },
      step: 'Set a 2-minute timer at the mirror. When it rings, walk away and do something with your hands.' },
    { emoji: '💜', prop: '🫶', mood: 'sad', tint: '#F3E8FF', title: 'When Kumi feels down',
      story: [['Kumi', 'My skin has made me feel sad for weeks now.'], ['You', 'That sounds really hard, Kumi.'], ['Kumi', 'Is it normal to feel this way about skin?']],
      fact: 'Yes — research on 3,775 teens found acne was linked to more mental distress, especially in girls. Your feelings are real, and help is available.', src: 'distress',
      quiz: { q: 'If acne makes Kumi feel down for weeks, she should…', options: ['Keep it secret', 'Talk to a parent, counsellor or doctor', 'Just try harder'], answer: 1, explain: 'Talking to a trusted adult is a strong move. If you ever feel unsafe, call 112 (Kuwait) or 988 (US).' },
      step: 'Name one adult you could talk to if things ever feel heavy.' },
    { emoji: '🏃', prop: '🎧', mood: 'happy', tint: '#DCFCE7', title: 'Kumi gets moving',
      story: [['Kumi', 'Exercise makes me sweaty — isn’t that bad for acne?'], ['You', 'Moving is great for stress. Just wash after!'], ['Kumi', 'So I can still dance in my room? 💃']],
      fact: 'The NIMH suggests regular exercise to cope with stress, and NIAMS suggests washing with a mild cleanser after heavy exercise.', src: 'nimh',
      quiz: { q: 'Which is true?', options: ['Exercise is bad for acne', 'Moving helps stress — just wash after', 'Only the gym counts'], answer: 1, explain: 'A walk, a game or dancing all count. Rinse off after.' },
      step: 'Take a 10-minute walk or dance to two songs today.' },
    { emoji: '✋', prop: '✋', mood: 'wow', tint: '#FEF3C7', title: 'Kumi’s chin-in-hands habit',
      story: [['Kumi', 'I always rest my chin in my hands during class.'], ['You', 'Have you noticed spots there?'], ['Kumi', 'Oh… yes, actually!']],
      fact: 'MedlinePlus says try not to squeeze, scratch, pick or rub pimples — rubbing can irritate them.', src: 'medline',
      quiz: { q: 'Why might Kumi switch up that habit?', options: ['Rubbing can irritate spots', 'It’s rude', 'No reason'], answer: 0, explain: 'Less rubbing = less irritation.' },
      step: 'Today, just notice each time your hands touch your face.' },
    { emoji: '🔬', prop: '🔬', mood: 'wow', tint: '#E0F2FE', title: 'Kumi meets her oil glands',
      story: [['Kumi', 'What is actually happening inside my skin when I’m stressed?'], ['You', 'Let’s zoom in!'], ['Kumi', 'Ooh, science time 🔬']],
      fact: 'Research found more of the stress hormone CRH in the oil-gland cells of acne-affected skin than in clear skin (NIH research).', src: 'crh',
      quiz: { q: 'Which part of your skin reacts to stress hormones?', options: ['Oil glands', 'Only freckles', 'Nothing does'], answer: 0, explain: 'Oil glands have receptors for stress hormones — that’s the mind–skin link.' },
      step: 'Pick one calming thing to do after school today.' },
    { emoji: '🛏️', prop: '⏰', mood: 'calm', tint: '#E0E7FF', title: 'Kumi’s bedtime routine',
      story: [['Kumi', 'I go to bed at a different time every night.'], ['You', 'What if bedtime was the same most nights?'], ['Kumi', 'Like a routine? Hmm…']],
      fact: 'The NIMH suggests sticking to a sleep routine and making sure you get enough sleep.', src: 'nimh',
      quiz: { q: 'A good sleep routine means…', options: ['A different bedtime every night', 'A similar bedtime most nights', 'Phone in bed until you fall asleep'], answer: 1, explain: 'Same-ish bedtime helps your body know when to rest.' },
      step: 'Choose tonight’s bedtime and tell someone at home.' }
  ];
  const DAILY_DONE_KEY = 'kindSkinDailyDone';
  const dayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const todayKey = () => dayKey(new Date());
  const keyToDate = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const addDaysKey = (k, n) => { const d = keyToDate(k); d.setDate(d.getDate() + n); return dayKey(d); };

  /* ── The daily schedule: stories and interactive lessons take turns (30-day loop) ──
     Day pattern: story, story, interactive, story, story, interactive, …            */
  const LIB_ART = {
    'brain-skin': ['wow', '🧠', '#EDE9FE'], 'pick-loop': ['worried', '🤏', '#FFE4EC'], 'myth-math': ['wow', '📊', '#E0F2FE'],
    risk: ['smile', '🧮', '#FEF3C7'], 'first-aid': ['calm', '🩹', '#FFE4E6'], printables: ['happy', '🖨️', '#DCFCE7'],
    sleep: ['calm', '😴', '#E0E7FF'], skincare: ['happy', '🧴', '#CFFAFE'], 'stress-kit': ['smile', '🧰', '#FFEDD5'], social: ['worried', '📱', '#FAE8FF']
  };
  const CYCLE = DAILY.length + LESSONS.length;
  function lessonForDay(key) {
    const n = Math.floor((keyToDate(key).getTime() - new Date(2026, 0, 1, 12).getTime()) / 86400000);
    const slot = ((n % CYCLE) + CYCLE) % CYCLE;
    if (slot % 3 === 2) {
      const L = LESSONS[Math.floor(slot / 3) % LESSONS.length], [mood, prop, tint] = LIB_ART[L.id] || ['smile', L.emoji, '#FCE7F3'];
      return { type: 'library', key, dayNumber: n + 1, id: L.id, emoji: L.emoji, title: L.title, kind: L.kind, mins: L.mins, blurb: L.blurb, mood, prop, tint, lesson: L };
    }
    const S = DAILY[(slot - Math.floor((slot + 1) / 3)) % DAILY.length];
    return { type: 'story', key, dayNumber: n + 1, id: 'story', emoji: S.emoji, title: S.title, kind: 'Story with Kumi', mins: 2, blurb: S.story[0][1], mood: S.mood, prop: S.prop, tint: S.tint, story: S };
  }
  const todaysLesson = () => lessonForDay(todayKey());

  const dailyDone = () => { try { const v = JSON.parse(localStorage.getItem(DAILY_DONE_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };
  function markDayDone(key) { const d = dailyDone(); if (!d.includes(key)) { d.push(key); try { localStorage.setItem(DAILY_DONE_KEY, JSON.stringify(d.slice(-400))); } catch { /* ignore */ } } }
  function dailyStreak() {
    const done = new Set(dailyDone()); let n = 0, k = todayKey();
    if (!done.has(k)) k = addDaysKey(k, -1);
    while (done.has(k)) { n++; k = addDaysKey(k, -1); }
    return n;
  }
  function dailyArt(L, cls) {
    const A = root.KindSkinArt;
    if (!A) return '';
    return `<svg viewBox="0 0 200 160" class="${cls}" aria-hidden="true"><circle cx="100" cy="84" r="66" fill="${L.tint}"/>
      <g class="ks-bob">${A.kumi(88, 94, 1.3, L.mood)}</g>
      <g class="ks-sway"><text x="160" y="66" text-anchor="middle" font-size="36">${L.prop}</text></g>
      ${sparkle(36, 40, 7, '#FCD34D')}${sparkle(170, 118, 5, '#F9A8D4')}</svg>`;
  }
  // "7h 12m" until midnight, when the next lesson unlocks
  const untilTomorrow = () => { const now = new Date(), mid = new Date(now); mid.setHours(24, 0, 0, 0); const m = Math.max(0, Math.round((mid - now) / 60000)); return `${Math.floor(m / 60)}h ${m % 60}m`; };
  const shortDay = k => keyToDate(k).toLocaleDateString(root.KindSkinI18n ? root.KindSkinI18n.locale : undefined, { weekday: 'short', day: 'numeric' });

  // Can this day's lesson be opened? (today: free days or Premium · past: Premium or one of your free days)
  function canOpen(key) {
    const Pm = P();
    if (!Pm) return { ok: true };
    if (Pm.dailyOpen(key)) return { ok: true };
    if (key === todayKey() && Pm.dailyFreeLeft() > 0) return { ok: true, claim: true };
    return { ok: false };
  }

  /* ════════════════════════════════════════════════════════════
     LESSONS TAB · today's lesson + the lesson path
     ════════════════════════════════════════════════════════════ */
  function dailyMount(box) {
    let timer = null;
    const draw = () => {
      const t = todayKey(), L = todaysLesson(), Pm = P(), premium = isPremium(), done = new Set(dailyDone());
      const access = canOpen(t), freeLeft = Pm ? Pm.dailyFreeLeft() : 10, freeTotal = Pm ? Pm.FREE.dailyLessonDays : 10;
      const streak = dailyStreak(), next = lessonForDay(addDaysKey(t, 1));
      const badge = premium ? '<span class="pill bg-slate-900 text-white">✨ Premium</span>'
        : access.ok && !access.claim ? `<span class="pill bg-white/80 text-pink-700">Free day ${freeTotal - freeLeft} of ${freeTotal}</span>`
        : freeLeft ? `<span class="pill bg-white/80 text-pink-700">🎁 ${freeLeft} free day${freeLeft === 1 ? '' : 's'} left</span>` : '<span class="pill bg-slate-900 text-white">🔒 Premium</span>';
      const path = Array.from({ length: 8 }, (_, i) => addDaysKey(t, i - 3)).map(k => {
        const it = lessonForDay(k), isToday = k === t, future = k > t, isDone = done.has(k), open = !future && canOpen(k).ok && !canOpen(k).claim;
        const ring = isToday ? 'bg-pink-500 text-white ring-4 ring-pink-200 animate-[lessonPulse_2s_ease-in-out_infinite]' : isDone ? 'bg-emerald-500 text-white' : future ? 'bg-white/70 text-slate-400' : 'bg-white text-slate-500';
        return `
          <li class="flex w-24 shrink-0 flex-col items-center text-center sm:w-28">
            <button type="button" data-path="${k}" class="grid h-14 w-14 place-items-center rounded-full text-2xl shadow-sm transition duration-200 hover:scale-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300 ${ring}" aria-label="${shortDay(k)}: ${esc(it.title)}${future ? ' (locked)' : isDone ? ' (done)' : ''}">
              ${isDone && !isToday ? '✓' : future ? '🔒' : it.emoji}</button>
            <span class="mt-1.5 text-[11px] font-extrabold ${isToday ? 'text-pink-700' : 'text-slate-500'}">${isToday ? 'Today' : k === addDaysKey(t, 1) ? 'Tomorrow' : shortDay(k)}</span>
            <span class="line-clamp-2 text-[10px] leading-tight ${future ? 'text-slate-400' : 'text-slate-600'}">${future && k !== addDaysKey(t, 1) ? 'Surprise ✨' : esc(it.title)}</span>
            ${!future && !isToday && !open && !isDone ? '<span class="text-[10px] text-slate-400">🔒</span>' : ''}
          </li>`;
      }).join('');
      box.innerHTML = `
        <section class="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-pink-100 via-rose-50 to-violet-100 p-5 sm:p-8">
          <div aria-hidden="true" class="pointer-events-none absolute -end-20 -top-20 h-64 w-64 rounded-full bg-white/50 blur-2xl"></div>
          <div class="relative flex flex-wrap items-center justify-between gap-2">
            <p class="text-xs font-extrabold uppercase tracking-[0.16em] text-pink-600">🌸 Today’s lesson with Kumi · Day ${L.dayNumber}</p>
            <div class="flex items-center gap-2">${streak ? `<span class="pill bg-white/80 text-amber-700">🔥 ${streak}-day streak</span>` : ''}${badge}</div>
          </div>
          <div class="relative mt-4 flex flex-col items-center gap-6 sm:flex-row sm:items-center">
            <div class="lesson-in shrink-0">${dailyArt(L, 'h-44 w-56 sm:h-52 sm:w-64')}</div>
            <div class="min-w-0 flex-1 text-center sm:text-start">
              <span class="pill bg-white/80 text-slate-700">${L.kind} · ⏱️ ${L.mins} min</span>
              <h2 class="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">${L.emoji} ${esc(L.title)}</h2>
              <p class="mt-1.5 text-sm leading-relaxed text-slate-600">${L.type === 'story' ? `“${esc(L.blurb)}”` : esc(L.blurb)}</p>
              <div class="mt-5 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
                ${access.ok
                  ? `<button type="button" data-open="${t}" class="rounded-full ${done.has(t) ? 'bg-white text-slate-800 ring-1 ring-pink-200' : 'bg-pink-500 text-white shadow-md hover:bg-pink-600'} px-7 py-3.5 text-base font-extrabold transition hover:-translate-y-0.5 active:scale-95">${done.has(t) ? '✓ Done · play again' : access.claim ? `Start · free day ${freeTotal - freeLeft + 1} of ${freeTotal}` : 'Start today’s lesson →'}</button>`
                  : `<button type="button" data-upgrade class="rounded-full bg-slate-900 px-7 py-3.5 text-base font-extrabold text-white hover:bg-slate-800">✨ Try Premium</button>`}
                <span class="text-xs font-semibold text-slate-500">Next lesson in <b data-countdown>${untilTomorrow()}</b></span>
              </div>
              ${!access.ok ? '<p class="mt-2 text-xs text-slate-600">You’ve used your ' + freeTotal + ' free days. Premium gives you a new lesson with Kumi every single day.</p>' : ''}
            </div>
          </div>
          <div class="relative mt-8">
            <p class="text-sm font-extrabold text-slate-800">Your lesson path</p>
            <div class="relative mt-3 overflow-x-auto pb-2 [scrollbar-width:none]">
              <div aria-hidden="true" class="absolute start-12 end-12 top-7 border-t-2 border-dashed border-pink-300/70"></div>
              <ol class="relative flex min-w-max justify-between gap-1">${path}</ol>
            </div>
            <p class="mt-3 text-xs text-slate-600"><span>Tomorrow:</span> <span class="font-bold">${next.emoji} ${esc(next.title)}</span> · <span>come back to keep your streak</span> 🔥</p>
          </div>
        </section>`;
    };
    box.addEventListener('click', e => {
      const o = e.target.closest('[data-open]'), pth = e.target.closest('[data-path]'), up = e.target.closest('[data-upgrade]');
      if (up && P()) P().showUpgrade('daily');
      const key = o ? o.dataset.open : pth ? pth.dataset.path : null;
      if (!key) return;
      if (key > todayKey()) { const n = Math.round((keyToDate(key) - keyToDate(todayKey())) / 86400000); toast(`🌙 This one unlocks in ${n} day${n === 1 ? '' : 's'} — see you then!`); return; }
      const acc = canOpen(key);
      if (!acc.ok) { if (P()) P().showUpgrade('daily'); return; }
      if (acc.claim && P() && !P().claimDaily(key)) { P().showUpgrade('daily'); return; }
      openPlayer(lessonForDay(key), draw);
    });
    if (P()) P().onChange(draw);
    clearInterval(timer);
    timer = setInterval(() => { const c = box.querySelector('[data-countdown]'); if (c) c.textContent = untilTomorrow(); }, 30000);
    draw();
  }

  // Tiny toast for the lessons page (works without the app's toast)
  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'fixed inset-x-0 bottom-6 z-[80] mx-auto w-fit rounded-full bg-slate-800 px-5 py-3 text-sm font-semibold text-white shadow-lg';
    el.style.animation = 'lessonIn .3s both';
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2600);
  }

  /* ════════════════════════════════════════════════════════════
     LESSON PLAYER · full screen, step by step (same style as the profile)
     ════════════════════════════════════════════════════════════ */
  function confetti(host) {
    const colors = ['#F9A8D4', '#FCD34D', '#7DD3FC', '#C4B5FD', '#86EFAC', '#FB7185'];
    const wrap = document.createElement('div');
    wrap.className = 'pointer-events-none fixed inset-0 z-[90] overflow-hidden';
    wrap.innerHTML = Array.from({ length: 46 }, (_, i) => `<span style="position:absolute;top:-12px;left:${Math.random() * 100}%;width:${6 + Math.random() * 6}px;height:${10 + Math.random() * 8}px;border-radius:3px;background:${colors[i % colors.length]};animation:confettiFall ${1.6 + Math.random() * 1.2}s ${Math.random() * 0.4}s cubic-bezier(.2,.7,.4,1) forwards;transform:rotate(${Math.random() * 360}deg)"></span>`).join('');
    (host || document.body).appendChild(wrap);
    setTimeout(() => wrap.remove(), 3400);
  }

  function openPlayer(L, onClose) {
    const isStory = L.type === 'story', S = L.story, LIB = L.lesson;
    const steps = isStory
      ? [{ name: 'Kumi’s story', q: 'What’s going on with Kumi?', emoji: '💬' }, { name: 'The science', q: 'What the research says', emoji: '📖' },
         { name: 'Help Kumi', q: S.quiz.q, emoji: '🤔' }, { name: 'Your tiny step', q: 'Your tiny step for today', emoji: '🌱' }]
      : [{ name: 'Get ready', q: 'In this lesson…', emoji: '✨' }, { name: LIB.kind, q: LIB.title, emoji: LIB.emoji }, { name: 'All done', q: 'Lesson complete!', emoji: '🎉' }];
    let step = 0, answer = null, finished = false;
    const overlay = document.createElement('div');
    overlay.className = 'fixed inset-0 z-[60] overflow-y-auto bg-white';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'lpTitle');
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
    const close = () => { overlay.remove(); document.body.style.overflow = ''; if (onClose) onClose(); };
    const finish = () => {
      if (!finished) { finished = true; markDayDone(L.key); if (!isStory) markDone(LIB.id); confetti(); }
    };

    const body = () => {
      if (isStory) {
        if (step === 0) return `<div class="space-y-3">${S.story.map(([who, t], i) => `
          <div class="lesson-in flex ${who === 'You' ? 'justify-end' : 'justify-start'}" style="animation-delay:${200 + i * 450}ms">
            <div class="max-w-[85%] rounded-3xl px-5 py-3 text-[15px] leading-relaxed shadow-sm ${who === 'You' ? 'rounded-ee-lg bg-sky-500 text-white' : 'rounded-es-lg bg-white text-slate-700'}">
              <p class="text-[11px] font-bold ${who === 'You' ? 'text-sky-100' : 'text-pink-500'}">${who === 'Kumi' ? '🌸 Kumi' : 'You'}</p><p>${t}</p></div></div>`).join('')}</div>`;
        if (step === 1) { const src = SRC[S.src]; return `
          <div class="lesson-in rounded-3xl bg-white/85 p-6 shadow-sm">
            <p class="text-5xl" aria-hidden="true">📖</p>
            <p class="mt-3 text-lg font-bold leading-relaxed text-slate-800">${S.fact}</p>
            <a href="${src.url}" target="_blank" rel="noopener" class="mt-4 inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-800 hover:bg-sky-100">🔗 ${esc(src.name)}</a>
          </div>`; }
        if (step === 2) return `
          <div class="grid gap-2.5">${S.quiz.options.map((o, i) => {
            const picked = answer === i, right = answer != null && i === S.quiz.answer;
            return `<button type="button" data-lp="answer" data-i="${i}" ${answer != null ? 'disabled' : ''} class="lesson-in rounded-2xl border-2 px-5 py-4 text-start text-base font-bold transition duration-200 ${right ? 'scale-[1.03] border-emerald-400 bg-emerald-50 text-emerald-800 shadow-lg' : picked ? 'scale-[1.03] border-rose-300 bg-rose-50 text-rose-800' : 'border-white bg-white/85 text-slate-700 hover:-translate-y-0.5 hover:border-pink-200 hover:shadow-md'}" style="animation-delay:${i * 90}ms">${right ? '✓ ' : ''}${o}</button>`;
          }).join('')}</div>
          ${answer != null ? `<p class="lesson-in mt-4 rounded-2xl bg-white/80 px-4 py-3 text-sm leading-relaxed text-slate-700"><b>${answer === S.quiz.answer ? '🎉 Yes! Kumi says thank you.' : '💭 Not quite —'}</b> ${S.quiz.explain}</p>` : ''}`;
        return finished ? celebrate() : `
          <div class="lesson-in rounded-3xl bg-white/85 p-6 text-center shadow-sm">
            <p class="text-5xl" aria-hidden="true">🌱</p>
            <p class="mt-3 text-xl font-extrabold leading-snug text-slate-900">${S.step}</p>
            <p class="mt-2 text-sm text-slate-500">Small steps add up. Kumi’s trying it too!</p>
          </div>`;
      }
      if (step === 0) return `
        <div class="lesson-in rounded-3xl bg-white/85 p-6 shadow-sm">
          <p class="text-[15px] leading-relaxed text-slate-700">${LIB.blurb}</p>
          <p class="mt-5 text-xs font-extrabold uppercase tracking-widest text-pink-600">You’ll learn</p>
          <ul class="mt-2 space-y-2">${LIB.learn.map((x, i) => `<li class="lesson-in flex gap-2.5 text-sm font-semibold text-slate-800" style="animation-delay:${200 + i * 150}ms"><span class="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-100 text-xs text-emerald-700">✓</span>${x}</li>`).join('')}</ul>
          <p class="mt-5 text-xs text-slate-500">⏱️ About ${LIB.mins} minute${LIB.mins === 1 ? '' : 's'}</p>
        </div>`;
      if (step === 1) return '<div data-lp-activity></div>';
      return celebrate() + `<div class="mt-6">${sourcesHTML(LIB.sources)}</div>`;
    };
    const celebrate = () => { const nxt = lessonForDay(addDaysKey(todayKey(), 1)); return `
      <div class="lesson-in rounded-3xl bg-white/85 p-6 text-center shadow-sm">
        <div class="mx-auto w-fit">${root.KindSkinArt ? root.KindSkinArt.scene('done', 'h-32 w-40') : '🎉'}</div>
        <p class="mt-2 text-2xl font-extrabold text-slate-900">Lesson complete! 🎉</p>
        <p class="mt-1 text-sm font-bold text-amber-700">🔥 ${Math.max(1, dailyStreak())}-day lesson streak</p>
        <div class="mx-auto mt-5 max-w-sm rounded-2xl bg-gradient-to-r from-pink-50 to-violet-50 px-4 py-3">
          <p class="text-[11px] font-extrabold uppercase tracking-widest text-violet-600">Tomorrow · unlocks in ${untilTomorrow()}</p>
          <p class="mt-1 text-sm font-bold text-slate-800">${nxt.emoji} ${esc(nxt.title)}</p>
        </div>
      </div>`; };

    const render = () => {
      const st = steps[step], last = step === steps.length - 1;
      const canNext = !(isStory && step === 2 && answer == null);
      overlay.innerHTML = `
        <div class="flex min-h-[100dvh] flex-col lg:grid lg:grid-cols-[minmax(0,25rem)_minmax(0,1fr)]">
          <aside class="relative overflow-hidden px-5 pb-5 pt-5 sm:px-8 lg:min-h-[100dvh] lg:px-10 lg:py-10" style="background:linear-gradient(145deg, ${L.tint}, #FFF7FB 70%)">
            <div aria-hidden="true" class="pointer-events-none absolute -end-16 -top-16 h-56 w-56 rounded-full bg-white/50 blur-2xl"></div>
            <div class="relative flex items-center justify-between gap-3">
              <p class="text-sm font-extrabold text-slate-800">🌸 Day ${L.dayNumber} · ${esc(L.kind)}</p>
              <button type="button" data-lp="close" class="grid h-9 w-9 place-items-center rounded-full bg-white/70 text-slate-500 hover:bg-white hover:text-slate-800" aria-label="Close lesson">✕</button>
            </div>
            <div class="relative mt-4 flex items-center gap-4 lg:mt-10 lg:flex-col lg:items-start lg:gap-6">
              <div class="shrink-0">${dailyArt(L, 'h-24 w-28 sm:h-28 sm:w-32 lg:h-56 lg:w-64')}</div>
              <div class="min-w-0">
                <p class="text-xs font-extrabold uppercase tracking-[0.16em] text-slate-500">Step ${step + 1} of ${steps.length}</p>
                <h2 id="lpTitle" class="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 lg:text-3xl">${L.emoji} ${esc(L.title)}</h2>
              </div>
            </div>
            <div class="relative mt-5 flex gap-1.5 lg:hidden" aria-hidden="true">${steps.map((_, k) => `<span class="h-1.5 flex-1 rounded-full transition-colors duration-500 ${k <= step ? 'bg-pink-500' : 'bg-white/70'}"></span>`).join('')}</div>
            <ol class="relative mt-10 hidden space-y-1 lg:block">${steps.map((x, k) => `
              <li class="flex items-center gap-3 rounded-2xl px-3 py-2.5 ${k === step ? 'bg-white shadow-sm' : ''}">
                <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-extrabold ${k < step || (finished && k === step) ? 'bg-emerald-500 text-white' : k === step ? 'bg-pink-500 text-white' : 'bg-white/80 text-slate-500'}">${k < step || (finished && k === step) ? '✓' : k + 1}</span>
                <span class="text-sm font-bold ${k === step ? 'text-slate-900' : 'text-slate-600'}">${x.emoji} ${esc(x.name)}</span></li>`).join('')}</ol>
          </aside>
          <div class="flex min-w-0 flex-1 flex-col" style="background:linear-gradient(160deg, #FFF7FB, ${L.tint})">
            <div class="flex-1 px-5 py-7 sm:px-10 lg:flex lg:items-center lg:px-14 lg:py-14">
              <div class="mx-auto w-full max-w-xl">
                <h3 class="lesson-in mb-6 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">${esc(st.q)}</h3>
                <div class="slide-step">${body()}</div>
              </div>
            </div>
            <div class="sticky bottom-0 border-t border-white/80 bg-white/80 px-5 py-4 backdrop-blur sm:px-10 lg:px-14">
              <div class="mx-auto flex max-w-xl items-center gap-2">
                ${step > 0 && !finished ? '<button type="button" data-lp="back" class="rounded-full px-4 py-2.5 text-sm font-semibold text-slate-500 hover:bg-slate-100">← Back</button>' : ''}
                <span class="ms-auto"></span>
                ${finished || (!isStory && last)
                  ? '<button type="button" data-lp="close" class="rounded-full bg-slate-900 px-7 py-3 text-sm font-bold text-white hover:bg-slate-800 active:scale-95">See you tomorrow 💗</button>'
                  : isStory && last
                    ? '<button type="button" data-lp="finish" class="rounded-full bg-pink-500 px-7 py-3 text-sm font-bold text-white shadow-md hover:bg-pink-600 active:scale-95">I’ll try it! ✓</button>'
                    : `<button type="button" data-lp="next" ${canNext ? '' : 'disabled'} class="rounded-full bg-pink-500 px-7 py-3 text-sm font-bold text-white shadow-md transition hover:bg-pink-600 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40">${!isStory && step === 1 ? 'I’m done →' : 'Next →'}</button>`}
              </div>
            </div>
          </div>
        </div>`;
      if (!isStory && step === 1) {
        const box = overlay.querySelector('[data-lp-activity]');
        if (COMICS[LIB.id]) box.innerHTML = comicHTML(LIB.id);
        else ({ 'myth-math': quizMount, risk: riskMount, 'first-aid': aidMount, printables: printablesMount, sleep: sleepMount, skincare: skincareMount, 'stress-kit': stressMount, social: socialMount })[LIB.id](box);
      }
      overlay.scrollTop = 0;
    };

    overlay.addEventListener('click', e => {
      const b = e.target.closest('[data-lp]');
      if (!b || b.disabled) return;
      const a = b.dataset.lp;
      if (a === 'close') return close();
      if (a === 'back') step = Math.max(0, step - 1);
      if (a === 'next') { step = Math.min(steps.length - 1, step + 1); if (!isStory && step === steps.length - 1) finish(); }
      if (a === 'answer') answer = Number(b.dataset.i);
      if (a === 'finish') finish();
      render();
    });
    overlay.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    render();
    overlay.querySelector('[data-lp="close"]').focus();
  }

  /* ════════════════════════════════════════════════════════════
     LESSON LIBRARY + one lesson at a time
     ════════════════════════════════════════════════════════════ */
  function mount(el, dailyEl) {
    if (!document.getElementById('ksLessonStyle')) {
      const st = document.createElement('style');
      st.id = 'ksLessonStyle';
      st.textContent = '@keyframes lessonIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}.lesson-in{animation:lessonIn .5s cubic-bezier(.22,1,.36,1) both}'
        + '@keyframes barIn{from{width:0}}.bar-in{animation:barIn .9s cubic-bezier(.22,1,.36,1) both}[data-track]::-webkit-scrollbar{display:none}'
        + '@keyframes lessonPulse{0%,100%{box-shadow:0 0 0 0 rgba(236,72,153,.35)}50%{box-shadow:0 0 0 10px rgba(236,72,153,0)}}'
        + '@keyframes confettiFall{to{transform:translateY(105vh) rotate(540deg);opacity:.9}}'
        + '.slide-step{animation:lessonIn .45s cubic-bezier(.22,1,.36,1) both}';
      document.head.appendChild(st);
    }
    dailyMount(dailyEl || el);
    if (el && dailyEl && el !== dailyEl) el.innerHTML = '';
  }

  root.KindSkinLessons = { mount, LESSONS, DAILY, SOURCES: SRC, today: todaysLesson, lessonForDay, dailyStreak, openPlayer };
})(typeof globalThis !== 'undefined' ? globalThis : this);
