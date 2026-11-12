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
      sources: ['picking', 'niamsCare'] }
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
  // Kindie, KindSkin's mascot: mood = happy | worried | sad | calm
  function kindie(cx, cy, s, mood = 'happy', fill = '#FECDD3') {
    const e = {
      happy: `<path d="M${cx - 9 * s} ${cy - 2 * s} q${4 * s} -${5 * s} ${8 * s} 0 M${cx + 1 * s} ${cy - 2 * s} q${4 * s} -${5 * s} ${8 * s} 0" stroke="${INK}" stroke-width="${2.2 * s}" fill="none" stroke-linecap="round"/>`,
      calm: `<path d="M${cx - 9 * s} ${cy - 3 * s} q${4 * s} ${4 * s} ${8 * s} 0 M${cx + 1 * s} ${cy - 3 * s} q${4 * s} ${4 * s} ${8 * s} 0" stroke="${INK}" stroke-width="${2.2 * s}" fill="none" stroke-linecap="round"/>`,
      worried: `<circle cx="${cx - 5 * s}" cy="${cy - 2 * s}" r="${2.6 * s}" fill="${INK}"/><circle cx="${cx + 5 * s}" cy="${cy - 2 * s}" r="${2.6 * s}" fill="${INK}"/><path d="M${cx - 10 * s} ${cy - 7 * s} l${6 * s} -${3 * s} M${cx + 10 * s} ${cy - 7 * s} l-${6 * s} -${3 * s}" stroke="${INK}" stroke-width="${1.8 * s}" stroke-linecap="round"/>`,
      sad: `<circle cx="${cx - 5 * s}" cy="${cy - 2 * s}" r="${2.4 * s}" fill="${INK}"/><circle cx="${cx + 5 * s}" cy="${cy - 2 * s}" r="${2.4 * s}" fill="${INK}"/>`
    }[mood];
    const mouth = { happy: `<path d="M${cx - 5 * s} ${cy + 5 * s} q${5 * s} ${5 * s} ${10 * s} 0" stroke="${INK}" stroke-width="${2.2 * s}" fill="none" stroke-linecap="round"/>`,
      calm: `<path d="M${cx - 4 * s} ${cy + 6 * s} q${4 * s} ${3 * s} ${8 * s} 0" stroke="${INK}" stroke-width="${2 * s}" fill="none" stroke-linecap="round"/>`,
      worried: `<path d="M${cx - 4 * s} ${cy + 8 * s} q${4 * s} -${4 * s} ${8 * s} 0" stroke="${INK}" stroke-width="${2 * s}" fill="none" stroke-linecap="round"/>`,
      sad: `<path d="M${cx - 5 * s} ${cy + 9 * s} q${5 * s} -${5 * s} ${10 * s} 0" stroke="${INK}" stroke-width="${2 * s}" fill="none" stroke-linecap="round"/>` }[mood];
    return `<path d="M${cx} ${cy - 24 * s} C${cx + 20 * s} ${cy - 24 * s} ${cx + 26 * s} ${cy - 6 * s} ${cx + 25 * s} ${cy + 6 * s} C${cx + 24 * s} ${cy + 20 * s} ${cx + 14 * s} ${cy + 26 * s} ${cx} ${cy + 26 * s} C${cx - 14 * s} ${cy + 26 * s} ${cx - 24 * s} ${cy + 20 * s} ${cx - 25 * s} ${cy + 6 * s} C${cx - 26 * s} ${cy - 6 * s} ${cx - 20 * s} ${cy - 24 * s} ${cx} ${cy - 24 * s} Z" fill="${fill}"/>
      <ellipse cx="${cx - 12 * s}" cy="${cy + 5 * s}" rx="${4.5 * s}" ry="${2.6 * s}" fill="#FB7185" opacity=".35"/><ellipse cx="${cx + 12 * s}" cy="${cy + 5 * s}" rx="${4.5 * s}" ry="${2.6 * s}" fill="#FB7185" opacity=".35"/>
      <circle cx="${cx - 9 * s}" cy="${cy - 13 * s}" r="${1.6 * s}" fill="#FDA4AF"/><circle cx="${cx + 11 * s}" cy="${cy - 11 * s}" r="${1.3 * s}" fill="#FDA4AF"/>${e}${mouth}`;
  }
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
          <circle cx="166" cy="30" r="14" fill="#fff" stroke="#C4B5FD" stroke-width="2"/><path d="M166 22 v8 l6 4" stroke="${INK}" stroke-width="2" fill="none" stroke-linecap="round"/>`, 'Kindie looks worried at a test paper'),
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
          ${sparkle(150, 112, 6, '#F9A8D4')}${sparkle(40, 112, 5, '#FCD34D')}`, 'Kindie calm, with a moon and a journal'),
        text: 'You can’t avoid all stress, but you can soften it: sleep 8–10 hours (CDC), keep your hands off spots (NIAMS), and write it out or talk to someone you trust (NIMH).' }
    ],
    'pick-loop': [
      { title: 'The urge', art: svg(`${bg('#FFF1F2')}
          <rect x="108" y="18" width="70" height="104" rx="34" fill="#E0F2FE" stroke="#BAE6FD" stroke-width="3"/>
          <g opacity=".7">${kindie(143, 72, .9, 'worried', '#FDE2E7')}</g>
          <g class="ks-bob">${kindie(62, 82, 1.1, 'worried')}</g>
          <g class="ks-sway"><circle cx="96" cy="46" r="9" fill="none" stroke="${INK}" stroke-width="3"/><path d="M102 52 l8 8" stroke="${INK}" stroke-width="4" stroke-linecap="round"/></g>`, 'Kindie checks the mirror up close'),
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
          <circle cx="132" cy="84" r="8" fill="#FCA5A5" opacity=".6"/><circle cx="132" cy="84" r="5" fill="#EF4444"/>`, 'Kindie feels sad, the spot is redder'),
        text: 'Then comes the regret: the spot looks redder and you feel worse — which makes the next urge stronger. That’s the loop.' },
      { title: 'Notice, swap, reward', art: svg(`${bg('#F0FDF4')}
          <g class="ks-bob">${kindie(76, 84, 1.15, 'happy')}</g>
          <g class="ks-beat"><circle cx="118" cy="104" r="12" fill="#A78BFA"/><path d="M110 100 q8 -6 16 0" stroke="#fff" stroke-width="2" fill="none"/></g>
          <g transform="translate(156 46)"><circle r="18" fill="#fff" stroke="#34D399" stroke-width="3"/><path d="M0 -10 v10 l7 5" stroke="${INK}" stroke-width="2.5" fill="none" stroke-linecap="round"/></g>
          ${sparkle(40, 40, 6, '#FCD34D')}${sparkle(170, 110, 5, '#F9A8D4')}`, 'Kindie holds a stress ball, a timer nearby'),
        text: '“Habit reversal training” is the first treatment therapists use for skin-picking: 1) notice the urge, 2) do something else with your hands (squeeze a ball, clasp your hands), 3) reward yourself.' }
    ]
  };

  function comicHTML(id) {
    const panels = COMICS[id];
    return `
      <ol class="grid gap-4 sm:grid-cols-2">${panels.map((p, i) => `
        <li class="lesson-in overflow-hidden rounded-3xl border border-slate-200 bg-white" style="animation-delay:${i * 120}ms">
          <div class="relative">${p.art}<span class="absolute left-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-slate-900 text-xs font-extrabold text-white">${i + 1}</span></div>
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
              <button type="button" data-t="${t.id}" aria-pressed="${on.has(t.id)}" class="flex items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition duration-200 ${on.has(t.id) ? 'scale-[1.02] border-sky-400 bg-sky-50 shadow-md' : 'border-slate-200 bg-white hover:border-slate-300'}">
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
    tracker: { name: '30-day hands-off tracker', w: 1240, h: 1754, file: 'kindskin-30-day-tracker.png' }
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
            ${st.fmt !== 'tracker' ? `<div><p class="text-sm font-extrabold text-slate-900">2 · Pick your words</p><div class="mt-2 flex flex-wrap gap-2">${seg('text', AFFIRMATIONS.map(a => [a, a]), st.text)}</div></div>` : ''}
            <div><p class="text-sm font-extrabold text-slate-900">${st.fmt !== 'tracker' ? '3' : '2'} · Choose colours</p><div class="mt-2 flex flex-wrap gap-2">${seg('theme', THEMES.map(t => [t.id, t.name]), st.theme)}</div></div>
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
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-p]');
      if (!b) return;
      if (b.dataset.p === 'download') {
        const c = document.createElement('canvas');
        drawPrintable(c, st.fmt, st.theme, st.text);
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
     LESSON LIBRARY + one lesson at a time
     ════════════════════════════════════════════════════════════ */
  function mount(el) {
    if (!document.getElementById('ksLessonStyle')) {
      const st = document.createElement('style');
      st.id = 'ksLessonStyle';
      st.textContent = '@keyframes lessonIn{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}.lesson-in{animation:lessonIn .5s cubic-bezier(.22,1,.36,1) both}@keyframes barIn{from{width:0}}.bar-in{animation:barIn .9s cubic-bezier(.22,1,.36,1) both}[data-track]::-webkit-scrollbar{display:none}';
      document.head.appendChild(st);
    }
    let open = null;
    const render = () => {
      const premium = isPremium(), done = readDone();
      if (open && premium) {
        const L = LESSONS.find(l => l.id === open);
        el.innerHTML = `
          <section class="card p-5 sm:p-8">
            <button type="button" data-lesson-back class="-ml-2 rounded-full px-3 py-2 text-sm font-semibold text-slate-500 hover:bg-slate-100">← All lessons</button>
            <div class="mt-2 flex flex-wrap items-center gap-2 text-xs font-bold"><span class="rounded-full bg-slate-900 px-2.5 py-1 text-white">${L.kind}</span><span class="rounded-full bg-slate-100 px-2.5 py-1 text-slate-600">⏱️ ${L.mins} min</span></div>
            <h2 class="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"><span aria-hidden="true">${L.emoji}</span> ${L.title}</h2>
            <p class="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">${L.blurb}</p>
            <div data-lesson-body class="mt-6"></div>
            ${sourcesHTML(L.sources)}
          </section>`;
        const body = el.querySelector('[data-lesson-body]');
        if (COMICS[L.id]) { body.innerHTML = comicHTML(L.id); markDone(L.id); }
        else ({ 'myth-math': quizMount, risk: riskMount, 'first-aid': aidMount, printables: printablesMount })[L.id](body);
        return;
      }
      el.innerHTML = `
        ${premium ? '' : `
          <div class="mb-5 flex flex-col gap-3 rounded-3xl border border-violet-200 bg-violet-50/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p class="text-sm text-slate-700"><b>Lessons are part of Premium.</b> Preview what’s inside, then unlock all 6.</p>
            <button type="button" data-lesson-upgrade class="shrink-0 rounded-full bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800">✨ Unlock lessons</button>
          </div>`}
        <div class="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
          ${LESSONS.map((L, i) => `
            <button type="button" data-lesson="${L.id}" class="card lesson-in group flex flex-col p-5 text-left transition duration-200 hover:-translate-y-1 hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 sm:p-6" style="animation-delay:${i * 60}ms">
              <div class="flex items-start justify-between gap-3">
                <span class="grid h-12 w-12 place-items-center rounded-2xl ${L.tint} text-2xl transition group-hover:scale-110" aria-hidden="true">${L.emoji}</span>
                ${premium ? (done.includes(L.id) ? '<span class="pill bg-emerald-50 text-emerald-700">✓ Done</span>' : '<span class="pill border border-slate-200 bg-white text-slate-500">New</span>') : '<span class="pill bg-slate-900 text-white">🔒 Premium</span>'}
              </div>
              <p class="mt-4 text-[11px] font-bold uppercase tracking-wider text-slate-400">${L.kind} · ${L.mins} min</p>
              <h3 class="mt-1 text-base font-extrabold leading-snug text-slate-900">${L.title}</h3>
              <p class="mt-1.5 text-sm leading-relaxed text-slate-500">${L.blurb}</p>
              <ul class="mt-3 space-y-1">${L.learn.map(x => `<li class="flex gap-2 text-xs text-slate-600"><span class="text-emerald-600" aria-hidden="true">✓</span>${x}</li>`).join('')}</ul>
              <span class="mt-4 text-sm font-bold ${premium ? 'text-pink-600' : 'text-slate-500'}">${premium ? (done.includes(L.id) ? 'Open again' : 'Start lesson') : 'Unlock with Premium'} →</span>
            </button>`).join('')}
        </div>
        <p class="mt-5 text-xs text-slate-400">Every fact comes from government health agencies (NIH, CDC) or research published on NIH PubMed Central. Sources are listed in each lesson.</p>`;
    };
    el.addEventListener('click', e => {
      const card = e.target.closest('[data-lesson]'), back = e.target.closest('[data-lesson-back]'), up = e.target.closest('[data-lesson-upgrade]');
      if (up && P()) P().showUpgrade('lesson');
      if (back) { open = null; render(); el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      if (card) {
        if (!isPremium()) { if (P()) P().showUpgrade('lesson'); return; }
        open = card.dataset.lesson; render(); el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    if (P()) P().onChange(render);
    render();
  }

  root.KindSkinLessons = { mount, LESSONS, SOURCES: SRC };
})(typeof globalThis !== 'undefined' ? globalThis : this);
