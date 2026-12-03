/* ════════════════════════════════════════════════════════════
   KindSkin · Prediction & advice engines            js/ks-engines.js
   ────────────────────────────────────────────────────────────
   Pure logic — no buttons, no HTML. Give it saved data, get back
   forecasts and supportive messages. app.html draws them.

     predictMood()      → 3-day mood & confidence forecast + coach note
     runAdviceRules()   → "why your skin might be doing this" cards
     lifestyleLinks()   → report comparisons (sleep, food, stress, cycle)
     routineStats()     → AM/PM routine consistency
     estimateCyclePhase()

   Every message is written to normalise and to move blame AWAY from
   the teen's self-worth. Nothing here diagnoses or interprets labs.
   ════════════════════════════════════════════════════════════ */
(function (root, factory) {
  const isNode = typeof module === 'object' && module.exports;
  const api = factory(isNode ? require('./ks-schema.js') : root.KindSkinSchema);
  if (isNode) module.exports = api;
  root.KindSkinEngines = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (S) {
  'use strict';

  const { addDays, diffDays, fromKey } = S.dates;
  const T = S.TAXONOMY;
  const HIGH_STRESS = 7, ACTIVE_FLARE = 6;

  const NEGATIVE = new Set(T.emotions.filter(e => e.valence < 0).map(e => e.label));
  const POSITIVE = new Set(T.emotions.filter(e => e.valence > 0).map(e => e.label));
  const dietGroup = g => new Set(T.diet.filter(d => d.group === g).map(d => d.id));
  const HIGH_GI = dietGroup('highGI'), DAIRY = dietGroup('dairy');
  const FACE = new Set(['forehead', 'nose', 'cheeks', 'chin', 'jawline']);
  const BODY = new Set(['neck', 'chest', 'shoulders', 'back', 'arms']);

  const avg = xs => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
  const round1 = n => Math.round(n * 10) / 10;
  const hasAny = (arr, set) => arr.some(x => set.has(x));
  const sortByDate = logs => [...logs].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const maxBy = (arr, f) => arr.reduce((best, x) => (f(x) > f(best) ? x : best), arr[0]);
  const loggedV2 = e => e.sleep && e.sleep.hours != null;   // the Body step always records sleep
  const poorSleep = e => loggedV2(e) && (e.sleep.hours < 7 || (e.sleep.quality ?? 3) <= 2);
  const phaseName = id => (T.cyclePhases.find(p => p.id === id) || {}).name || id;

  /* ── Cycle estimate ─────────────────────────────────────────
     Counts days since the last period start. Approximate on purpose:
     teen cycles are often irregular, so the UI always lets the user correct it. */
  function estimateCyclePhase(profile, dateKey) {
    if (!S.cycleEnabled(profile) || !profile.lastPeriodStart) return null;
    const len = profile.cycleLength || 28;
    const since = diffDays(dateKey, profile.lastPeriodStart);
    if (since < 0 || since > len * 2) return null;          // too old to guess safely
    const day = (since % len) + 1;
    const ovulation = len - 14;
    const phase = day <= 5 ? 'menstruation' : day < ovulation - 1 ? 'follicular' : day <= ovulation + 1 ? 'ovulation' : 'luteal';
    return { phase, cycleDay: day, estimated: true };
  }

  function phaseOn(dateKey, map, profile) {
    if (!S.cycleEnabled(profile)) return null;   // cycle tracking off → never use cycle data
    const e = map.get(dateKey);
    if (e && e.cycle && e.cycle.phase && e.cycle.phase !== 'unsure') return { phase: e.cycle.phase, estimated: false };
    return estimateCyclePhase(profile, dateKey);
  }

  /* ── Routine consistency ─────────────────────────────────── */
  // The "Treat" step only counts for people who actually use an acne product or medicine.
  const usesTreatment = profile => !!profile && (profile.care === 'otc' || profile.care === 'prescribed');
  const routineSteps = (slot, profile) => T.routine[slot].filter(s => s.id !== 'treat' || usesTreatment(profile));

  function routineStats(logs, refKey, days = 7, profile = null) {
    const recent = logs.filter(l => loggedV2(l) && l.date <= refKey && diffDays(refKey, l.date) < days);
    if (!recent.length) return null;
    const share = test => recent.filter(test).length / recent.length;
    return {
      days: recent.length,
      amRate: share(l => routineSteps('am', profile).every(s => l.routine.am.includes(s.id))),
      pmRate: share(l => routineSteps('pm', profile).every(s => l.routine.pm.includes(s.id))),
      treatRate: usesTreatment(profile) ? share(l => l.routine.am.includes('treat') || l.routine.pm.includes('treat')) : null,
      spfRate: share(l => l.routine.am.includes('spf')),
      anyRate: share(l => l.routine.am.length + l.routine.pm.length > 0)
    };
  }

  /* ── Personal sensitivity ───────────────────────────────────
     Learns from history: do heavy feelings show up much more on flare days
     for THIS person? If so, skin signals get a little more weight. */
  function personalSensitivity(logs) {
    const hi = logs.filter(l => l.flare >= ACTIVE_FLARE), lo = logs.filter(l => l.flare < ACTIVE_FLARE);
    if (hi.length < 3 || lo.length < 3) return 1;
    const heavyShare = arr => arr.filter(l => hasAny(l.emotions, NEGATIVE)).length / arr.length;
    const gap = heavyShare(hi) - heavyShare(lo);
    return gap >= 0.3 ? 1.3 : gap >= 0.15 ? 1.15 : 1;
  }

  /* ════════════════════════════════════════════════════════════
     MOOD & CONFIDENCE FORECAST
     Adds up "drivers" (things that make a day harder) and subtracts
     "protective" signals. Score 0–100:
       ≥ 50 → vulnerable ("go gently")   25–49 → heads-up   < 25 → steady
     ════════════════════════════════════════════════════════════ */
  const EVENT_WEIGHT = { exam: 25, school: 22, social: 20, photo: 18, sports: 12, other: 10 };
  const LEVELS = { vulnerable: 50, headsUp: 25 };

  function describeSkin(e) {
    const t = e.acne.types;
    if (t.includes('severe')) return 'Deep or painful breakout logged';
    if (t.includes('inflammatory')) return 'Inflammatory breakout logged';
    if (t.includes('comedonal')) return 'Blackheads / whiteheads logged';
    return `Flare at ${e.flare}/10`;
  }

  function predictMood({ logs, events = [], profile, refKey, days = 3, cdlqi = [] }) {
    const past = sortByDate(logs.filter(l => l.date <= refKey));
    if (!past.length) return [];
    const map = new Map(past.map(l => [l.date, l]));
    const latest = past[past.length - 1];
    const latestAge = diffDays(refKey, latest.date);
    const sensitivity = personalSensitivity(past);
    const recent2 = past.slice(-2);
    const routine = routineStats(past, refKey, 7, profile);
    const evWeight = ev => EVENT_WEIGHT[ev.kind] || 10;
    // A CDLQI from the last 10 days where skin weighed on feelings (question 2 = "quite a lot" or more).
    const recentQoL = sortByDate(cdlqi.filter(r => r.date <= refKey && diffDays(refKey, r.date) <= 10)).pop();
    const out = [];

    for (let i = 0; i < days; i++) {
      const day = addDays(refKey, i);
      const drivers = [], protective = [];
      const add = (id, label, w) => drivers.push({ id, label, weight: Math.round(w) });
      const protect = (id, label, w) => protective.push({ id, label, weight: Math.round(w) });

      // 1 · Special events on this day, or the day after (the night-before nerves)
      const onDay = events.filter(e => e.date === day);
      const dayAfter = events.filter(e => e.date === addDays(day, 1));
      let event = null;
      if (onDay.length) {
        event = maxBy(onDay, evWeight);
        add('event', `${event.title} ${i === 0 ? 'today' : 'that day'}`, evWeight(event) + 5 * (onDay.length - 1));
      } else if (dayAfter.length) {
        event = maxBy(dayAfter, evWeight);
        add('event', `${event.title} the next day`, evWeight(event) * 0.8);
      }

      // 2 · Skin state — the latest breakout, fading over the following days
      let skinW = 0;
      if (latestAge <= 1) {
        const fade = [1, 0.8, 0.6][Math.min(2, i + latestAge)];
        const t = latest.acne.types;
        skinW = t.includes('severe') ? 25 : t.includes('inflammatory') ? 15 : t.includes('comedonal') ? 5 : latest.flare >= ACTIVE_FLARE ? 12 : 0;
        if (skinW) {
          skinW += latest.acne.severity === 'severe' ? 10 : latest.acne.severity === 'moderate' ? 5 : 0;
          skinW *= fade * sensitivity;
          add('skin', describeSkin(latest) + (sensitivity > 1 ? ' (your logs show flares hit your mood harder)' : ''), skinW);
          if (event) add('combo', 'Breakout + a big day together', 15 * fade);
          if (event && ['social', 'school', 'photo'].includes(event.kind) && hasAny(latest.acne.zones, FACE)) add('visible', 'Breakout on your face on a day you’ll be seen', 6 * fade);
        }
      }

      // 3 · Stress-lag (stress two days earlier) and today's stress
      const lag = map.get(addDays(day, -2));
      if (lag && lag.stress >= HIGH_STRESS) add('stressLag', `High stress (${lag.stress}/10) two days earlier`, 15);
      if (i === 0 && latestAge === 0 && latest.stress >= HIGH_STRESS) add('stress', `Stress at ${latest.stress}/10 today`, 8);

      // 4 · Hormonal phase
      const ph = phaseOn(day, map, profile);
      if (ph && ph.phase === 'luteal') add('cycle', ph.estimated ? 'Likely in the days before your period' : 'Luteal phase (before your period)', 10);
      else if (ph && ph.phase === 'menstruation') add('cycle', 'On your period', 6);

      // 5 · Sleep (only meaningful for today and tomorrow)
      if (i <= 1 && latestAge <= 1 && poorSleep(latest)) add('sleep', `Short or rough sleep (${latest.sleep.hours}h)`, 10);

      // 6 · Recent feelings
      if (latestAge <= 2) {
        const heavy = recent2.reduce((n, e) => n + e.emotions.filter(t => NEGATIVE.has(t)).length, 0);
        if (heavy >= 2) add('feelings', 'Heavy feelings in your last check-ins', i === 0 ? 10 : 7);
        if (recent2.some(e => hasAny(e.emotions, POSITIVE))) protect('positive', 'You felt confident or hopeful recently', 10);
      }

      // 7 · Your latest CDLQI questionnaire
      if (recentQoL && recentQoL.answers[1] >= 2) add('lifeImpact', 'Your Mood Check showed your skin weighing on your feelings this week', i === 0 ? 8 : 6);

      // 8 · Protective habits
      if (routine && routine.anyRate >= 0.7) protect('routine', 'Your skincare routine has been consistent', 5);
      if (latestAge <= 1 && loggedV2(latest) && latest.sleep.hours >= 8 && (latest.sleep.quality ?? 3) >= 4) protect('sleepGood', 'Good sleep recently', 5);

      const raw = drivers.reduce((s, d) => s + d.weight, 0) - protective.reduce((s, d) => s + d.weight, 0);
      const score = Math.max(0, Math.min(100, raw));
      const level = score >= LEVELS.vulnerable ? 'vulnerable' : score >= LEVELS.headsUp ? 'heads-up' : 'steady';
      drivers.sort((a, b) => b.weight - a.weight);
      const pred = { date: day, offset: i, score, level, drivers, protective, event };
      pred.message = buildCoachMessage(pred);
      out.push(pred);
    }
    return out;
  }

  /* ── Proactive coaching messages ────────────────────────────
     Template-based on purpose: every sentence is pre-written and
     reviewable, so a forecast can never produce something unkind. */
  function whenLabel(p) {
    if (p.offset === 0) return 'today';
    if (p.offset === 1) return 'tomorrow';
    return 'on ' + fromKey(p.date).toLocaleDateString((globalThis.KindSkinI18n || {}).locale, { weekday: 'long' });
  }

  function buildCoachMessage(p) {
    const when = whenLabel(p);
    const ids = new Set(p.drivers.map(d => d.id));
    const ev = p.event ? p.event.title : 'a big day';

    if (p.level === 'steady') {
      return { title: 'Looking steady 🌤️', body: `No big storms on the radar ${when}. Notice what's helping — sleep, routine, people — and keep it going.`, action: '' };
    }
    if (ids.has('event') && ids.has('skin')) {
      return { title: 'A gentle heads-up 💙',
        body: `Hey, your skin might feel a bit reactive ${when} with ${ev} coming up. That's a really normal stress–skin combo, and your worth isn't defined by a breakout. You've got this!`,
        action: 'Tonight: get your things ready, do your usual routine, and put your phone away 30 minutes before bed.' };
    }
    if (ids.has('event')) {
      return { title: 'Big day ahead ⭐',
        body: `${ev} is coming up. Nerves before something that matters are normal — they mean you care. Your skin doesn't decide how this goes; you do.`,
        action: 'Try two slow breaths before you walk in: in for 4, out for 6.' };
    }
    if (ids.has('cycle') && (ids.has('skin') || ids.has('feelings') || ids.has('sleep'))) {
      return { title: 'Hormones doing their thing 🍂',
        body: `You may be in the days before your period, when lots of people notice more breakouts and lower moods. That's biology, not something you did wrong — be extra kind to yourself ${when}.`,
        action: 'Keep your routine simple and plan one small comfort (a walk, a show, a friend).' };
    }
    if (ids.has('stressLag')) {
      return { title: 'The stress echo 🌊',
        body: `Stress from a couple of days ago can show up on skin about 48 hours later. If your skin feels louder ${when}, it's your body catching up — not a sign you're failing.`,
        action: 'Hands off, gentle routine, early night if you can.' };
    }
    if (ids.has('sleep')) {
      return { title: 'Running on low sleep 😴',
        body: `Short sleep makes skin and feelings both feel heavier. That's not a character flaw — tonight is a fresh chance to recharge.`,
        action: 'Screens off 30 minutes before bed tonight.' };
    }
    if (ids.has('feelings') || ids.has('lifeImpact')) {
      return { title: 'Carrying a lot lately 💛',
        body: `The last couple of days have felt heavy. You don't have to push through alone — Sky is there to talk it through, and so are the people who care about you.`,
        action: 'Text one person you trust, even just "rough day".' };
    }
    if (ids.has('skin')) {
      return { title: 'A louder skin day',
        body: `Your skin's having a louder day ${when}. That's biology — hormones, oil and inflammation — not a verdict on you.`,
        action: 'Be gentle: no picking, no scrubbing, no new products today.' };
    }
    return { title: 'A little heads-up',
      body: `A few small things are stacking up ${when}. Nothing to fix — just go gently with yourself.`,
      action: 'Pick one kind thing to do for yourself today.' };
  }

  /* ════════════════════════════════════════════════════════════
     PSYCHO-DERM ADVICE ENGINE
     Rules look at the latest check-in (+ the last 7 days) for known
     clusters and explain the biology behind them — always ending
     with a reframe that separates the breakout from self-worth.
     ════════════════════════════════════════════════════════════ */
  const FOOD_NOTE = 'Food isn’t “good” or “bad”, and skipping meals never helps skin. If you want to test a food pattern, a doctor or dietitian can help you do it safely.';

  function adviceContext({ logs, profile, refKey, cdlqi = [] }) {
    const past = sortByDate(logs.filter(l => l.date <= refKey));
    const latest = past[past.length - 1];
    if (!latest || diffDays(refKey, latest.date) > 1) return null;
    const map = new Map(past.map(l => [l.date, l]));
    const last7 = past.filter(l => diffDays(refKey, l.date) < 7);
    const ph = phaseOn(latest.date, map, profile);
    let heavyRun = 0;
    for (let i = past.length - 1; i >= 0 && past[i].emotions.some(t => t === 'Self-conscious' || t === 'Isolated'); i--) heavyRun++;
    return {
      latest,
      phase: ph ? ph.phase : null,
      highGI: hasAny(latest.diet, HIGH_GI),
      dairyDays: last7.filter(l => hasAny(l.diet, DAIRY)).length,
      highStress: latest.stress >= HIGH_STRESS,
      poorSleep: poorSleep(latest),
      inflamed: latest.acne.types.includes('inflammatory') || latest.acne.types.includes('severe') || latest.flare >= ACTIVE_FLARE,
      zones: new Set(latest.acne.zones),
      env: new Set(latest.environment),
      picking: latest.emotions.includes('Urge to Pick Skin'),
      qol: sortByDate(cdlqi.filter(r => r.date <= refKey && diffDays(refKey, r.date) <= 14)).pop() || null,
      heavyRun
    };
  }

  // Order = priority. `covers` hides smaller rules that a bigger one already explains.
  const ADVICE_RULES = [
    {
      id: 'triple-overlap', covers: ['gi-stress', 'cycle-breakout', 'stress-sleep'],
      when: c => c.highGI && c.highStress && c.phase === 'luteal',
      card: () => ({
        title: 'Three things lined up today — none of them are your fault',
        body: 'Sugary or refined-carb foods raise blood sugar and insulin, which can nudge oil glands to work harder. Stress hormones like cortisol can do the same and add inflammation. And in the luteal phase (the days before a period), hormone shifts make many people more breakout-prone. When all three overlap, a flare is your body’s chemistry adding up.',
        reframe: 'Your skin is reacting to biology. It is not grading your worth.',
        tip: 'Pick ONE gentle thing — water, an earlier night, or your usual routine. Care, not punishment.',
        note: FOOD_NOTE
      })
    },
    {
      id: 'gi-stress', covers: [],
      when: c => c.highGI && c.highStress,
      card: () => ({
        title: 'Stress + sugar: a very common combo',
        body: 'When stress is high, many people reach for quick-energy foods — that’s a normal brain response, not a lack of willpower. Research suggests high-sugar foods and stress hormones can both push oil and inflammation up, so together they can show up on skin.',
        reframe: 'Craving comfort when you’re stressed is human. Your skin’s reaction isn’t a moral score.',
        tip: 'Pair something sweet with water and a proper meal rather than cutting anything out.',
        note: FOOD_NOTE
      })
    },
    {
      id: 'cycle-breakout', covers: [],
      when: c => (c.phase === 'luteal' || c.phase === 'menstruation') && c.inflamed,
      card: c => ({
        title: c.zones.has('jawline') || c.zones.has('chin') ? 'Jaw and chin breakouts around your period are really common' : 'Your cycle can show up on your skin',
        body: 'In the days before and during a period, shifting hormones can make oil glands more active — many people notice it most along the jaw and chin. These flares often calm down again after the period starts or ends.',
        reframe: 'This is a hormone rhythm, not a hygiene problem and not something you caused.',
        tip: 'Keep your routine steady; avoid squeezing — hormonal spots are often deeper and scar more easily.',
        note: ''
      })
    },
    {
      id: 'stress-sleep', covers: [],
      when: c => c.highStress && c.poorSleep,
      card: () => ({
        title: 'Short sleep + high stress',
        body: 'Sleep is when skin repairs itself. Short or broken sleep keeps stress hormones higher the next day, which can mean more oil, more inflammation and a lower mood.',
        reframe: 'Feeling worse after a bad night is your body being tired — not you being weak.',
        tip: 'Tonight: same bedtime as usual, phone across the room, and let “good enough” be enough.',
        note: ''
      })
    },
    {
      id: 'sweat-friction', covers: [],
      when: c => (c.env.has('sweat') || c.env.has('friction')) && ([...c.zones].some(z => BODY.has(z)) || c.env.has('friction')),
      card: () => ({
        title: 'Sweat and friction can trigger breakouts',
        body: 'Sweat trapped under tight clothes, helmets, straps or masks — plus rubbing — can block pores. Dermatologists call it “acne mechanica”, and it’s very common in athletes.',
        reframe: 'Being active is great for you. This is just about what happens after.',
        tip: 'Rinse or change out of sweaty clothes soon after sport, and wash straps or pads regularly.',
        note: ''
      })
    },
    {
      id: 'climate-tzone', covers: [],
      when: c => (c.env.has('humidity') || c.env.has('dust') || c.env.has('pollution') || c.env.has('heat')) && (c.zones.has('forehead') || c.zones.has('nose')),
      card: () => ({
        title: 'Heat, humidity and dust love the T-zone',
        body: 'Your forehead and nose have the most oil glands. Heat, humidity, dust and pollution can mix with that oil and clog pores faster.',
        reframe: 'The weather is doing a lot of the work here — not you.',
        tip: 'A gentle cleanse at the end of the day is enough. Scrubbing harder usually makes irritation worse.',
        note: ''
      })
    },
    {
      id: 'dairy-pattern', covers: [],
      when: c => c.dairyDays >= 3 && c.inflamed,
      card: c => ({
        title: 'Noticing a possible dairy pattern',
        body: `You tagged dairy on ${c.dairyDays} of your last 7 days. Some studies link milk (especially skim milk) with acne in some teens, but the evidence is mixed and it doesn’t apply to everyone.`,
        reframe: 'A pattern in your log is a clue, not a rule — and never a reason to feel guilty about eating.',
        tip: 'Bring this to a doctor or dietitian before cutting out any food group — growing bodies need calcium and protein.',
        note: FOOD_NOTE
      })
    },
    {
      id: 'pick-inflamed', covers: [],
      when: c => c.picking && c.inflamed,
      card: () => ({
        title: 'The urge to pick is strongest on inflamed days',
        body: 'Red, sore spots can feel like they need “fixing”. Picking usually pushes inflammation deeper, so spots last longer and are more likely to leave marks.',
        reframe: 'The urge is incredibly common and is not a weakness. Noticing it is already a win.',
        tip: 'Try the 60-second tactile reset in your forecast, or cover the spot with a hydrocolloid patch so it’s harder to reach.',
        note: ''
      })
    },
    {
      id: 'new-product', covers: [],
      when: c => c.env.has('newProduct'),
      card: () => ({
        title: 'New product? Give it time',
        body: 'Skin often needs several weeks — commonly 6–12 — to show whether a treatment is working, and some products cause a little irritation at first.',
        reframe: 'Slow progress is still progress. It doesn’t mean you’re doing it wrong.',
        tip: 'Add one new product at a time so you can tell what’s helping. If it stings or burns, check with a pharmacist or doctor.',
        note: ''
      })
    },
    {
      id: 'cdlqi-high', covers: ['heavy-feelings'],
      when: c => c.qol && c.qol.total >= 13,
      card: c => ({
        title: 'Your skin has been affecting a lot of your life',
        body: `Your latest Mood Check score was ${c.qol.total} out of 30 — in the “very large” range or higher. That’s not about how your skin looks; it’s about how much it’s getting in the way of your week.`,
        reframe: 'A high score isn’t a failure. It’s a clear, useful signal that you deserve more support.',
        tip: 'Show your score and your KindSkin report to a parent and a doctor — it helps them understand quickly. Your school counselor can help too.',
        note: ''
      })
    },
    {
      id: 'heavy-feelings', covers: [],
      when: c => c.heavyRun >= 3,
      card: c => ({
        title: 'You’ve felt self-conscious or alone for a few days',
        body: `That’s ${c.heavyRun} check-ins in a row. Acne affects how people feel, not just how skin looks — and feelings this heavy deserve support.`,
        reframe: 'Needing support is not dramatic or weak. It’s what people do when something matters.',
        tip: 'Talk it through with Sky, or tell a trusted adult or your school counselor how things have been.',
        note: ''
      })
    }
  ];

  function runAdviceRules({ logs, profile, refKey, limit = 3, cdlqi = [] }) {
    const c = adviceContext({ logs, profile, refKey, cdlqi });
    if (!c) return [];
    const hits = [], hidden = new Set();
    for (const rule of ADVICE_RULES) {
      if (hidden.has(rule.id) || !rule.when(c)) continue;
      hits.push({ id: rule.id, ...rule.card(c) });
      rule.covers.forEach(id => hidden.add(id));
      if (hits.length >= limit) break;
    }
    return hits;
  }

  /* ── Report comparisons ────────────────────────────────────
     Average flare on days WITH a factor vs days WITHOUT it.
     Needs at least 2 days on each side to show anything. */
  function lifestyleLinks(entries) {
    const v2 = entries.filter(loggedV2);
    const withPhase = entries.filter(e => e.cycle.phase && e.cycle.phase !== 'unsure');
    const groups = [
      { id: 'highGI', label: 'Sugary or refined-carb days', pool: v2, test: e => hasAny(e.diet, HIGH_GI) },
      { id: 'dairy', label: 'Dairy days', pool: v2, test: e => hasAny(e.diet, DAIRY) },
      { id: 'shortSleep', label: 'Nights under 7 hours', pool: v2, test: e => e.sleep.hours < 7 },
      { id: 'highStress', label: `Stress ${HIGH_STRESS}+ days`, pool: entries, test: e => e.stress >= HIGH_STRESS },
      { id: 'luteal', label: 'Luteal phase days', pool: withPhase, test: e => e.cycle.phase === 'luteal' }
    ];
    return groups.map(g => {
      const yes = g.pool.filter(g.test), no = g.pool.filter(e => !g.test(e));
      const enough = yes.length >= 2 && no.length >= 2;
      return {
        id: g.id, label: g.label, nWith: yes.length, nWithout: no.length, enough,
        withAvg: enough ? round1(avg(yes.map(e => e.flare))) : null,
        withoutAvg: enough ? round1(avg(no.map(e => e.flare))) : null
      };
    });
  }

  return {
    estimateCyclePhase, routineStats, routineSteps, usesTreatment, predictMood, buildCoachMessage,
    runAdviceRules, lifestyleLinks, ADVICE_RULES, LEVELS, phaseName
  };
});
