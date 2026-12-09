/* ════════════════════════════════════════════════════════════
   KindSkin · Data schema & migrations                js/ks-schema.js
   ────────────────────────────────────────────────────────────
   The ONE place that defines what KindSkin saves:
     • a daily check-in (entry)   • the skin profile
     • special events             • optional lab panels
     • CDLQI questionnaire results
   app.html and ks-engines.js both read from here, so a new tag
   added to TAXONOMY shows up everywhere automatically.

   Works in the browser (window.KindSkinSchema) and in Node
   (require('./ks-schema.js')) so the logic can be tested.
   The matching JSON Schema lives in schema/kindskin.schema.json.
   ════════════════════════════════════════════════════════════ */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.KindSkinSchema = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const SCHEMA_VERSION = 4;

  // Every localStorage key KindSkin uses.
  const KEYS = {
    logs: 'kindSkinLogs',
    profile: 'kindSkinProfile',
    events: 'kindSkinEvents',
    labs: 'kindSkinLabs',
    scenarios: 'kindSkinScenarioProgress',
    coach: 'kindSkinCoachState',
    cdlqi: 'kindSkinCdlqi',
    reminders: 'kindSkinReminders',
    schema: 'kindSkinSchemaVersion'
  };

  /* ── Tag lists (taxonomy) ─────────────────────────────────── */
  const TAXONOMY = {
    // v1 fields store the label text itself (kept for backwards compatibility).
    symptoms: [
      { label: 'Soreness/Deep Cysts',    emoji: '🔴', hint: 'Tender, deep or painful spots' },
      { label: 'Active Skin Irritation', emoji: '🔥', hint: 'Red, inflamed or angry-feeling skin' },
      { label: 'Flaking/Dryness',        emoji: '🍂', hint: 'Tight, peeling or dry patches' },
      { label: 'Itching',                emoji: '✋', hint: 'Itchy or prickly sensations' }
    ],
    // valence: -1 = heavy feeling, +1 = protective feeling (used by the mood forecast)
    // short: the name shown on the check-in chip (label is what gets saved, so don't change labels)
    emotions: [
      { label: 'Self-conscious',      emoji: '😳', valence: -1 },
      { label: 'Avoiding Mirrors',    short: 'Avoiding mirrors', emoji: '🪞', valence: -1 },
      { label: 'Social Discomfort',   short: 'Awkward around people', emoji: '🫣', valence: -1 },
      { label: 'Isolated',            short: 'Lonely', emoji: '🌧️', valence: -1 },
      { label: 'Anxious/Overwhelmed', short: 'Anxious', emoji: '🌊', valence: -1 },
      { label: 'Frustrated',          emoji: '😤', valence: -1 },
      { label: 'Angry',               emoji: '😠', valence: -1 },
      { label: 'Urge to Pick Skin',   short: 'Want to pick', emoji: '🤏', valence: -1 },
      { label: 'Feeling Confident',   short: 'Confident', emoji: '🌤️', valence: 1 },
      { label: 'Hopeful',             emoji: '🌱', valence: 1 }
    ],
    // v2 fields store short ids.
    acneTypes: [
      { id: 'comedonal',    label: 'Clogged pores', sub: 'Blackheads & whiteheads',                      emoji: '⚫' },
      { id: 'inflammatory', label: 'Red spots',    sub: 'Red or pus-filled bumps',                      emoji: '🔴' },
      { id: 'severe',       label: 'Deep lumps',   sub: 'Painful, under the skin',                      emoji: '🟣' }
    ],
    severities: [
      { id: 'mild',     label: 'Mild',     dots: 1 },
      { id: 'moderate', label: 'Moderate', dots: 2 },
      { id: 'severe',   label: 'Severe',   dots: 3 }
    ],
    // `why` = the most common, evidence-based reasons acne shows up in that spot.
    // (Old "face mapping" charts that link spots to organs aren't backed by science.)
    zones: [
      { id: 'forehead',  area: 'face', label: 'Forehead',   emoji: '🧢',
        why: 'Hair products, oily fringes/bangs, caps and helmets, and sweat along the hairline.',
        tip: 'Keep hair oils and gels off your forehead, and wash cap and helmet bands often.' },
      { id: 'nose',      area: 'face', label: 'Nose',       emoji: '👃',
        why: 'The nose has the most oil glands on your face, so blackheads and whiteheads love it.',
        tip: 'A gentle cleanser is enough. Pore strips and squeezing irritate skin and can make it worse.' },
      { id: 'cheeks',    area: 'face', label: 'Cheeks',     emoji: '🍑',
        why: 'Things that touch your face: phone screens, pillowcases, hands, masks and makeup brushes.',
        tip: 'Wipe your phone screen, change your pillowcase every few days, and try not to rest your face on your hands.' },
      { id: 'chin',      area: 'face', label: 'Chin',       emoji: '👄',
        why: 'Hormone changes (very common in teens, and often around periods), plus resting your chin on your hand.',
        tip: 'Hormonal spots are often deep — hands off. If they keep coming back, a doctor has good options.' },
      { id: 'jawline',   area: 'face', label: 'Jawline',    emoji: '📐',
        why: 'Hormones again, plus rubbing from masks, helmet straps or shaving.',
        tip: 'Clean straps and masks often. Painful lumps along the jaw are worth showing a doctor.' },
      { id: 'neck',      area: 'body', label: 'Neck',       emoji: '🧣',
        why: 'Hair products, sweat, collars and scarves, and shaving irritation.',
        tip: 'Rinse hair products off well and swap scratchy collars for softer ones on flare days.' },
      { id: 'chest',     area: 'body', label: 'Chest',      emoji: '👕',
        why: 'Sweat and heat trapped under tight or synthetic tops — very common in hot, humid weather.',
        tip: 'Loose cotton tops and changing out of sweaty clothes soon after sport help a lot.' },
      { id: 'shoulders', area: 'body', label: 'Shoulders',  emoji: '🎒',
        why: 'Friction from backpack straps and sports gear rubbing on sweaty skin.',
        tip: 'Use both straps, and wash or wipe straps and pads regularly.' },
      { id: 'back',      area: 'body', label: 'Back',       emoji: '🚿',
        why: 'Sweat under clothes, backpacks, and shampoo or conditioner rinsing down your back.',
        tip: 'Shower after sport, and wash your hair first, then your body, so conditioner doesn’t sit on your back.' },
      { id: 'arms',      area: 'body', label: 'Upper arms', emoji: '💪',
        why: 'Small rough bumps here are often keratosis pilaris — a harmless, very common skin thing, not acne.',
        tip: 'A gentle moisturizer usually helps. A doctor or pharmacist can tell you what it is.' }
    ],
    // How the person looks after their acne right now. KindSkin never assumes a treatment.
    // Summary used by the engines: tracking only · products/treatments · prescribed
    careTypes: [
      { id: 'tracking',   label: 'Just tracking',         emoji: '📒', sub: 'No acne products or medicine right now' },
      { id: 'otc',        label: 'Products or treatments', emoji: '🧴', sub: 'Acne washes, creams, gels or patches' },
      { id: 'prescribed', label: 'Prescribed medication', emoji: '💊', sub: 'Something a doctor prescribed for my skin' }
    ],
    // What people actually use — pick as many as fit. group: basic · treat · rx · other · none
    careItems: [
      { id: 'cleanser',    label: 'Gentle face wash',            emoji: '🫧', sub: 'A mild cleanser from any shop',                    group: 'basic' },
      { id: 'moisturizer', label: 'Moisturizer',                 emoji: '🧴', sub: 'A day or night cream',                              group: 'basic' },
      { id: 'sunscreen',   label: 'Sunscreen',                   emoji: '🌞', sub: 'Any SPF',                                          group: 'basic' },
      { id: 'acneWash',    label: 'Acne face wash',              emoji: '💧', sub: 'e.g. with salicylic acid or benzoyl peroxide',      group: 'treat' },
      { id: 'spot',        label: 'Spot treatment or patches',   emoji: '🩹', sub: 'Spot gels, creams or pimple patches',               group: 'treat' },
      { id: 'pharmacy',    label: 'Acne cream or gel',           emoji: '🧪', sub: 'From a pharmacy or shop, no prescription',          group: 'treat' },
      { id: 'prescribed',  label: 'Prescribed by a doctor',      emoji: '💊', sub: 'Creams, gels or tablets a doctor gave me',          group: 'rx' },
      { id: 'natural',     label: 'Home or natural remedies',    emoji: '🌿', sub: 'e.g. aloe vera',                                   group: 'other' },
      { id: 'nothing',     label: 'Nothing yet — just tracking', emoji: '📒', sub: 'Totally fine — tracking is a great start',         group: 'none' }
    ],
    // There's no such thing as "normal" skin. Sensitivity is a separate yes/no (profile.sensitiveSkin).
    skinTypes: [
      { id: 'oily',        label: 'Oily',        emoji: '✨', sub: 'Shiny all over by midday' },
      { id: 'dry',         label: 'Dry',         emoji: '🏜️', sub: 'Feels tight or flaky' },
      { id: 'combination', label: 'Combination', emoji: '🌗', sub: 'Oily in some places, dry in others' },
      { id: 'balanced',    label: 'Balanced',    emoji: '⚖️', sub: 'Not very oily or dry' }
    ],
    // For combination skin: how each face area usually feels
    skinAreas: [
      { id: 'forehead', label: 'Forehead', emoji: '🙆' },
      { id: 'nose',     label: 'Nose',     emoji: '👃' },
      { id: 'cheeks',   label: 'Cheeks',   emoji: '😊' },
      { id: 'chin',     label: 'Chin',     emoji: '🫦' },
      { id: 'jawline',  label: 'Jawline',  emoji: '🧏' }
    ],
    skinAreaStates: [
      { id: 'oily', label: 'Oily', emoji: '💧' },
      { id: 'dry', label: 'Dry', emoji: '🏜️' },
      { id: 'balanced', label: 'Balanced', emoji: '⚖️' }
    ],
    cyclePhases: [
      { id: 'menstruation', name: 'Period',     label: 'Period',                    emoji: '🩸' },
      { id: 'follicular',   name: 'Follicular', label: 'Follicular · after period', emoji: '🌱' },
      { id: 'ovulation',    name: 'Ovulation',  label: 'Ovulation · mid-cycle',     emoji: '🌕' },
      { id: 'luteal',       name: 'Luteal',     label: 'Luteal · before period',    emoji: '🍂' },
      { id: 'unsure',       name: 'Not sure',   label: 'Not sure',                  emoji: '🤷' }
    ],
    // group: highGI and processed/dairy are the inflammatory groups the advice engine watches.
    diet: [
      { id: 'sugaryDrinks', label: 'Sugary drinks',              emoji: '🥤', group: 'highGI' },
      { id: 'sweets',       label: 'Sweets & desserts',          emoji: '🍩', group: 'highGI' },
      { id: 'refinedCarbs', label: 'White bread, pasta or rice', emoji: '🍞', group: 'highGI' },
      { id: 'fastFood',     label: 'Chips & fast food',          emoji: '🍟', group: 'processed' },
      { id: 'dairy',        label: 'Milk & dairy',               emoji: '🥛', group: 'dairy' },
      { id: 'whey',         label: 'Whey protein',               emoji: '💪', group: 'dairy' },
      { id: 'water',        label: 'Plenty of water',            emoji: '💧', group: 'supportive' },
      { id: 'fruitVeg',     label: 'Fruit & veg',                emoji: '🥗', group: 'supportive' }
    ],
    environment: [
      { id: 'humidity',   label: 'High humidity',            emoji: '💦' },
      { id: 'sweat',      label: 'Post-sports sweat',        emoji: '🏃' },
      { id: 'dust',       label: 'Dust or sandstorm',        emoji: '🌪️' },
      { id: 'pollution',  label: 'Pollution or smoke',       emoji: '🏭' },
      { id: 'heat',       label: 'Extreme heat',             emoji: '☀️' },
      { id: 'friction',   label: 'Mask, helmet or strap rub', emoji: '🪖' },
      { id: 'newProduct', label: 'Tried a new product',      emoji: '🧴' }
    ],
    routine: {
      am: [
        { id: 'cleanse',    label: 'Cleanse',    emoji: '🫧', hint: 'Gentle face wash' },
        { id: 'treat',      label: 'Treat',      emoji: '💊', hint: 'Acne treatment, as advised' },
        { id: 'moisturize', label: 'Moisturize', emoji: '💧', hint: 'Light moisturizer' },
        { id: 'spf',        label: 'SPF',        emoji: '🧴', hint: 'Sunscreen' }
      ],
      pm: [
        { id: 'cleanse',    label: 'Cleanse',    emoji: '🫧', hint: 'Wash off the day' },
        { id: 'treat',      label: 'Treat',      emoji: '💊', hint: 'Acne treatment, as advised' },
        { id: 'moisturize', label: 'Moisturize', emoji: '💧', hint: 'Night moisturizer' }
      ]
    },
    // How someone feels about a big day (both excitement and stress can matter)
    eventFeelings: [
      { id: 'excited',     label: 'Excited',                emoji: '🤩' },
      { id: 'happy',       label: 'Happy',                  emoji: '😊' },
      { id: 'confident',   label: 'Confident',              emoji: '😎' },
      { id: 'calm',        label: 'Calm',                   emoji: '😌' },
      { id: 'nervous',     label: 'Nervous',                emoji: '😬' },
      { id: 'pressured',   label: 'Under pressure',         emoji: '🏋️' },
      { id: 'overwhelmed', label: 'Overwhelmed',            emoji: '🌊' },
      { id: 'skinWorry',   label: 'Worried about my skin',  emoji: '🪞' },
      { id: 'judged',      label: 'Scared of being judged', emoji: '🫣' },
      { id: 'tired',       label: 'Tired',                  emoji: '😴' }
    ],
    // Things around a big day that can affect acne (NIAMS / MedlinePlus / CDC)
    eventFactors: [
      { id: 'lessSleep',   label: 'Less sleep',                   emoji: '🌙' },
      { id: 'newProducts', label: 'New makeup or products',       emoji: '💄' },
      { id: 'sweat',       label: 'Lots of sweat or heat',        emoji: '💦' },
      { id: 'gear',        label: 'Helmet, mask or tight gear',   emoji: '⛑️' },
      { id: 'skippedCare', label: 'Skipped skincare',             emoji: '⏭️' },
      { id: 'picking',     label: 'Picking or touching my face',  emoji: '🤏' },
      { id: 'screens',     label: 'Late-night screens',           emoji: '📱' },
      { id: 'routine',     label: 'Travel or a change of routine', emoji: '✈️' }
    ],
    eventKinds: [
      { id: 'exam',   label: 'Exam or test',               emoji: '📝' },
      { id: 'school', label: 'Presentation / school event', emoji: '🎤' },
      { id: 'social', label: 'Party or social plan',       emoji: '🎉' },
      { id: 'photo',  label: 'Photos or video',            emoji: '📸' },
      { id: 'sports', label: 'Sports or competition',      emoji: '🏅' },
      { id: 'other',  label: 'Something else',             emoji: '⭐' }
    ],
    // Stored as typed in. KindSkin never interprets lab values.
    labMarkers: [
      { id: 'totalTestosterone', label: 'Total testosterone', units: ['ng/dL', 'nmol/L'] },
      { id: 'freeTestosterone',  label: 'Free testosterone',  units: ['pg/mL', 'pmol/L'] },
      { id: 'dheas',             label: 'DHEA-S',             units: ['µg/dL', 'µmol/L'] },
      { id: 'shbg',              label: 'SHBG',               units: ['nmol/L'] },
      { id: 'hsCrp',             label: 'hs-CRP (inflammation)', units: ['mg/L'] },
      { id: 'fastingInsulin',    label: 'Fasting insulin',    units: ['µIU/mL', 'pmol/L'] },
      { id: 'vitaminD',          label: 'Vitamin D (25-OH)',  units: ['ng/mL', 'nmol/L'] }
    ]
  };

  // Zones saved before v3 were bigger areas; each one is split into the new, smaller zones.
  const LEGACY_ZONES = { tzone: ['forehead', 'nose'], jawline: ['jawline', 'chin'], body: ['chest', 'back', 'shoulders'] };
  const expandZones = v => (Array.isArray(v) ? v.flatMap(z => LEGACY_ZONES[z] || [z]) : []);

  /* ── Small helpers ────────────────────────────────────────── */
  const pad = n => String(n).padStart(2, '0');
  const isDateKey = k => typeof k === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(k);
  const toKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (k, n) => { const d = fromKey(k); d.setDate(d.getDate() + n); return toKey(d); };
  const diffDays = (a, b) => Math.round((fromKey(a) - fromKey(b)) / 86400000);
  const dates = { pad, isDateKey, toKey, fromKey, addDays, diffDays };

  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const strArr = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string') : []);
  const idsOf = list => new Set(list.map(x => (typeof x === 'string' ? x : x.id)));
  const pickIds = (v, list) => { const ok = idsOf(list); return [...new Set(strArr(v))].filter(x => ok.has(x)); };
  const oneOf = (v, list) => (idsOf(list).has(v) ? v : null);
  const numOrNull = (v, a, b) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : clamp(Number(v), a, b));
  const newId = prefix => prefix + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

  /* ── Normalizers: turn anything saved into a clean, current-version object ── */
  function normalizeEntry(e) {
    const now = Date.now();
    const acne = e.acne || {}, sleep = e.sleep || {}, cycle = e.cycle || {}, routine = e.routine || {};
    const types = pickIds(acne.types, TAXONOMY.acneTypes);
    return {
      schemaVersion: SCHEMA_VERSION,
      id: e.id || 'ks_' + e.date,
      date: e.date,
      createdAt: e.createdAt || now,
      updatedAt: e.updatedAt || e.createdAt || now,
      // v1 · core check-in
      symptoms: strArr(e.symptoms),
      emotions: strArr(e.emotions),
      flare: clamp(Math.round(Number(e.flare) || 1), 1, 10),
      stress: clamp(Math.round(Number(e.stress) || 1), 1, 10),
      screenTime: numOrNull(e.screenTime, 0, 12),
      triggers: strArr(e.triggers),
      note: String(e.note || '').slice(0, 500),
      mode: e.mode || 'building',
      // v2 · acne blueprint + timeline
      breakoutDate: types.length && isDateKey(e.breakoutDate) && e.breakoutDate <= e.date ? e.breakoutDate : null,
      acne: { types, severity: oneOf(acne.severity, TAXONOMY.severities), zones: pickIds(expandZones(acne.zones), TAXONOMY.zones) },
      // v2 · biology & lifestyle
      sleep: { hours: numOrNull(sleep.hours, 0, 14), quality: sleep.quality == null ? null : clamp(Math.round(Number(sleep.quality)) || 3, 1, 5) },
      cycle: { phase: oneOf(cycle.phase, TAXONOMY.cyclePhases), estimated: !!cycle.estimated },
      diet: pickIds(e.diet, TAXONOMY.diet),
      environment: pickIds(e.environment, TAXONOMY.environment),
      environmentNote: String(e.environmentNote || '').slice(0, 200),
      routine: { am: pickIds(routine.am, TAXONOMY.routine.am), pm: pickIds(routine.pm, TAXONOMY.routine.pm) },
      demo: !!e.demo
    };
  }

  // Acne care: a list of what someone uses → one summary ('tracking' | 'otc' | 'prescribed') for the engines.
  const LEGACY_CARE = { tracking: ['nothing'], otc: ['pharmacy'], prescribed: ['prescribed'] };
  function careListOf(p) {
    const list = Array.isArray(p.careList) ? pickIds(p.careList, TAXONOMY.careItems) : (LEGACY_CARE[p.care] || []);
    return list.includes('nothing') && list.length > 1 ? list.filter(x => x !== 'nothing') : list;
  }
  function careSummary(list) {
    if (!list.length) return null;
    const group = id => (TAXONOMY.careItems.find(c => c.id === id) || {}).group;
    if (list.some(id => group(id) === 'rx')) return 'prescribed';
    if (list.some(id => group(id) === 'treat')) return 'otc';
    return 'tracking';
  }

  function normalizeProfile(p) {
    p = p && typeof p === 'object' ? p : {};
    return {
      schemaVersion: SCHEMA_VERSION,
      // older saves: "normal" → balanced, "sensitive" → its own yes/no
      skinType: oneOf(p.skinType === 'normal' ? 'balanced' : p.skinType, TAXONOMY.skinTypes),
      sensitiveSkin: typeof p.sensitiveSkin === 'boolean' ? p.sensitiveSkin : p.skinType === 'sensitive',
      skinAreas: Object.fromEntries(TAXONOMY.skinAreas
        .map(a => [a.id, oneOf(p.skinAreas && p.skinAreas[a.id], TAXONOMY.skinAreaStates)]).filter(([, v]) => v)),
      sex: ['female', 'male', 'unspecified'].includes(p.sex) ? p.sex : 'unspecified',
      birthYear: Number.isInteger(Number(p.birthYear)) && p.birthYear >= 1990 && p.birthYear <= 2020 ? Number(p.birthYear) : null,
      trackCycle: typeof p.trackCycle === 'boolean' ? p.trackCycle : null,
      cycleLength: clamp(Math.round(Number(p.cycleLength)) || 28, 21, 45),
      lastPeriodStart: isDateKey(p.lastPeriodStart) ? p.lastPeriodStart : null,
      labsEnabled: !!p.labsEnabled,
      careList: careListOf(p),
      care: careSummary(careListOf(p)),
      medication: {
        name: String((p.medication && p.medication.name) || '').trim().slice(0, 40),
        times: [...new Set(strArr(p.medication && p.medication.times).filter(t => /^([01]\d|2[0-3]):[0-5]\d$/.test(t)))].sort().slice(0, 3)
      },
      reminders: {
        checkin: !(p.reminders && p.reminders.checkin === false),
        checkinTime: p.reminders && /^([01]\d|2[0-3]):[0-5]\d$/.test(p.reminders.checkinTime) ? p.reminders.checkinTime : '20:00',
        meds: !(p.reminders && p.reminders.meds === false),
        monthly: !(p.reminders && p.reminders.monthly === false)
      },
      nudges: !!p.nudges,
      setupDone: !!p.setupDone,
      demo: !!p.demo
    };
  }

  // Age in years from the birth year (about right — off by at most a few months). null if not given.
  function ageOf(profile, today = new Date()) {
    return profile && profile.birthYear ? today.getFullYear() - profile.birthYear : null;
  }

  // Hormonal-phase tracking is shown for female profiles (unless switched off),
  // hidden for male profiles, and opt-in for "prefer not to say".
  function cycleEnabled(profile) {
    if (!profile) return false;
    if (profile.sex === 'male') return false;
    if (profile.sex === 'female') return profile.trackCycle !== false;
    return profile.trackCycle === true;
  }

  const level = v => (v == null || v === '' || !Number.isFinite(Number(v)) ? null : clamp(Math.round(Number(v)), 1, 10));

  function normalizeEvent(ev) {
    if (!ev || !isDateKey(ev.date)) return null;
    const title = String(ev.title || '').trim().slice(0, 60);
    if (!title) return null;
    return {
      id: ev.id || newId('ev'),
      date: ev.date,
      title,
      kind: oneOf(ev.kind, TAXONOMY.eventKinds) || 'other',
      // v4 · how it feels (1–10), key feelings, things around it, and countdown check-ins
      excitement: level(ev.excitement),
      stress: level(ev.stress),
      feelings: pickIds(ev.feelings, TAXONOMY.eventFeelings),
      factors: pickIds(ev.factors, TAXONOMY.eventFactors),
      checkins: Object.fromEntries(['7', '3', '1', '0']
        .filter(k => ev.checkins && ev.checkins[k] && typeof ev.checkins[k] === 'object')
        .map(k => { const c = ev.checkins[k]; return [k, c.skipped ? { skipped: true } : { excitement: level(c.excitement), stress: level(c.stress), feelings: pickIds(c.feelings, TAXONOMY.eventFeelings), at: c.at || Date.now() }]; })),
      createdAt: ev.createdAt || Date.now(),
      demo: !!ev.demo
    };
  }

  function normalizeLabPanel(p) {
    if (!p || !isDateKey(p.date)) return null;
    const markers = (Array.isArray(p.markers) ? p.markers : [])
      .filter(m => m && m.value !== '' && m.value !== null && Number.isFinite(Number(m.value)))
      .map(m => ({ id: String(m.id || 'other').slice(0, 40), label: String(m.label || m.id || '').slice(0, 40), value: Number(m.value), unit: String(m.unit || '').slice(0, 12) }));
    if (!markers.length) return null;
    return { id: p.id || newId('lab'), date: p.date, markers, note: String(p.note || '').slice(0, 200) };
  }

  // One completed CDLQI questionnaire: 10 answers, each scored 0–3 (total 0–30).
  function normalizeCdlqi(r) {
    if (!r || !isDateKey(r.date) || !Array.isArray(r.answers) || r.answers.length !== 10) return null;
    const answers = r.answers.map(a => clamp(Math.round(Number(a)) || 0, 0, 3));
    return {
      id: r.id || newId('cdlqi'),
      date: r.date,
      schoolWeek: r.schoolWeek !== false,
      kind: r.kind === 'dlqi' ? 'dlqi' : 'cdlqi',   // teen CDLQI or adult DLQI (js/ks-cdlqi.js)
      answers,
      total: answers.reduce((a, b) => a + b, 0),
      createdAt: r.createdAt || Date.now(),
      demo: !!r.demo
    };
  }

  /* ── Migrations ───────────────────────────────────────────────
     Each step upgrades saved data by ONE version. To add v4:
       1. bump SCHEMA_VERSION to 4
       2. add MIGRATIONS[4] = storage => { ...change saved data... }
     migrate() runs every missing step in order, once per browser. */
  const readArray = (storage, key) => {
    try { const v = JSON.parse(storage.getItem(key) || '[]'); return Array.isArray(v) ? v : null; }
    catch { return null; }   // corrupt data is left untouched rather than overwritten
  };

  const MIGRATIONS = {
    // v1 → v2: add acne blueprint, biology & lifestyle fields to every saved check-in,
    // and create the profile + events stores.
    2(storage) {
      const logs = readArray(storage, KEYS.logs);
      if (logs) storage.setItem(KEYS.logs, JSON.stringify(logs.filter(e => e && isDateKey(e.date)).map(normalizeEntry)));
      if (!storage.getItem(KEYS.profile)) storage.setItem(KEYS.profile, JSON.stringify(normalizeProfile({})));
      if (!storage.getItem(KEYS.events)) storage.setItem(KEYS.events, '[]');
    },
    // v2 → v3: split the 4 big zones into 10 face & body zones, and create the CDLQI store.
    3(storage) {
      const logs = readArray(storage, KEYS.logs);
      if (logs) storage.setItem(KEYS.logs, JSON.stringify(logs.filter(e => e && isDateKey(e.date)).map(normalizeEntry)));
      if (!storage.getItem(KEYS.cdlqi)) storage.setItem(KEYS.cdlqi, '[]');
    },
    // v3 → v4: skin type "normal" becomes "balanced", "sensitive" becomes a yes/no, acne care becomes a list;
    // events get excitement, stress, feelings, factors and countdown check-ins.
    4(storage) {
      try { const prof = JSON.parse(storage.getItem(KEYS.profile) || 'null'); if (prof) storage.setItem(KEYS.profile, JSON.stringify(normalizeProfile(prof))); } catch { /* leave it */ }
      const evs = readArray(storage, KEYS.events);
      if (evs) storage.setItem(KEYS.events, JSON.stringify(evs.map(normalizeEvent).filter(Boolean)));
    }
  };

  function migrate(storage) {
    const from = Number(storage.getItem(KEYS.schema)) || 1;
    for (let v = from + 1; v <= SCHEMA_VERSION; v++) {
      if (MIGRATIONS[v]) MIGRATIONS[v](storage);
      storage.setItem(KEYS.schema, String(v));
    }
    return { from, to: Math.max(from, SCHEMA_VERSION), migrated: from < SCHEMA_VERSION };
  }

  return {
    SCHEMA_VERSION, KEYS, TAXONOMY, dates, isDateKey,
    normalizeEntry, normalizeProfile, normalizeEvent, normalizeLabPanel, normalizeCdlqi,
    cycleEnabled, ageOf, migrate
  };
});
