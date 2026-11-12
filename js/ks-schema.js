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

  const SCHEMA_VERSION = 3;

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
    emotions: [
      { label: 'Self-conscious',      emoji: '😳', valence: -1 },
      { label: 'Avoiding Mirrors',    emoji: '🪞', valence: -1 },
      { label: 'Social Discomfort',   emoji: '🫣', valence: -1 },
      { label: 'Isolated',            emoji: '🌧️', valence: -1 },
      { label: 'Anxious/Overwhelmed', emoji: '🌊', valence: -1 },
      { label: 'Frustrated',          emoji: '😤', valence: -1 },
      { label: 'Angry',               emoji: '😠', valence: -1 },
      { label: 'Urge to Pick Skin',   emoji: '🤏', valence: -1 },
      { label: 'Feeling Confident',   emoji: '🌤️', valence: 1 },
      { label: 'Hopeful',             emoji: '🌱', valence: 1 }
    ],
    // v2 fields store short ids.
    acneTypes: [
      { id: 'comedonal',    label: 'Comedonal',    sub: 'Blackheads & whiteheads',                       emoji: '⚫' },
      { id: 'inflammatory', label: 'Inflammatory', sub: 'Red bumps (papules) & pus-filled spots (pustules)', emoji: '🔴' },
      { id: 'severe',       label: 'Severe',       sub: 'Deep, painful nodules or cysts',                 emoji: '🟣' }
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
    careTypes: [
      { id: 'tracking',   label: 'Just tracking',         emoji: '📒', sub: 'No acne products or medicine right now' },
      { id: 'otc',        label: 'Shop-bought products',  emoji: '🧴', sub: 'Washes, gels or creams from a pharmacy or shop' },
      { id: 'prescribed', label: 'Prescribed medication', emoji: '💊', sub: 'Something a doctor prescribed for my skin' }
    ],
    skinTypes: [
      { id: 'oily',        label: 'Oily',        emoji: '✨' },
      { id: 'dry',         label: 'Dry',         emoji: '🏜️' },
      { id: 'combination', label: 'Combination', emoji: '🌗' },
      { id: 'sensitive',   label: 'Sensitive',   emoji: '🌸' },
      { id: 'normal',      label: 'Normal',      emoji: '🙂' }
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

  function normalizeProfile(p) {
    p = p && typeof p === 'object' ? p : {};
    return {
      schemaVersion: SCHEMA_VERSION,
      skinType: oneOf(p.skinType, TAXONOMY.skinTypes),
      sex: ['female', 'male', 'unspecified'].includes(p.sex) ? p.sex : 'unspecified',
      trackCycle: typeof p.trackCycle === 'boolean' ? p.trackCycle : null,
      cycleLength: clamp(Math.round(Number(p.cycleLength)) || 28, 21, 45),
      lastPeriodStart: isDateKey(p.lastPeriodStart) ? p.lastPeriodStart : null,
      labsEnabled: !!p.labsEnabled,
      care: oneOf(p.care, TAXONOMY.careTypes),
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

  // Hormonal-phase tracking is shown for female profiles (unless switched off),
  // hidden for male profiles, and opt-in for "prefer not to say".
  function cycleEnabled(profile) {
    if (!profile) return false;
    if (profile.sex === 'male') return false;
    if (profile.sex === 'female') return profile.trackCycle !== false;
    return profile.trackCycle === true;
  }

  function normalizeEvent(ev) {
    if (!ev || !isDateKey(ev.date)) return null;
    const title = String(ev.title || '').trim().slice(0, 60);
    if (!title) return null;
    return {
      id: ev.id || newId('ev'),
      date: ev.date,
      title,
      kind: oneOf(ev.kind, TAXONOMY.eventKinds) || 'other',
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
    cycleEnabled, migrate
  };
});
