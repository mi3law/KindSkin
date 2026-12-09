/* ════════════════════════════════════════════════════════════
   KindSkin · CDLQI questionnaire & scoring             js/ks-cdlqi.js
   ────────────────────────────────────────────────────────────
   A 10-question "how much is my skin affecting my life?" check,
   built on the structure of the Children's Dermatology Life
   Quality Index (CDLQI, Lewis-Jones & Finlay 1995):
     • the same 10 life areas, asked about the LAST 7 DAYS
     • each answer scored 0–3, total 0–30 (higher = bigger impact)
     • the published CDLQI score bands (Waters et al. 2010)

   The question WORDING below is student-written, not the official
   CDLQI text. The CDLQI is copyrighted (© M.S. Lewis-Jones &
   A.Y. Finlay); to use the official wording, ask permission via
   Cardiff University's Department of Dermatology, then paste it
   into ITEMS[].text — nothing else needs to change.

   TWO VERSIONS, picked by age (from the profile):
     • ages 13–16 → the teen CDLQI (below)
     • ages 17–18 → the adult DLQI (Finlay & Khan 1994), also 10
       questions scored 0–3, with its own score bands (Hongbo et al.
       2005). Wording is student-written here too.
   The app calls setKind('cdlqi' | 'dlqi'); every result remembers
   which version it was (result.kind), so old scores keep their bands.

   Works in the browser (window.KindSkinCDLQI) and in Node.
   ════════════════════════════════════════════════════════════ */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.KindSkinCDLQI = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  /* ── Answers ─────────────────────────────────────────────── */
  const OPTIONS = [
    { score: 3, label: 'Very much',   emoji: '😣' },
    { score: 2, label: 'Quite a lot', emoji: '😕' },
    { score: 1, label: 'A little',    emoji: '🙂' },
    { score: 0, label: 'Not at all',  emoji: '😌' }
  ];
  // Question 7 asks about school OR the holidays, depending on the week.
  const SCHOOL_OPTIONS = [
    { score: 3, label: 'It kept me from going to school', emoji: '🚫' },
    { score: 2, label: 'A lot',      emoji: '😕' },
    { score: 1, label: 'A little',   emoji: '🙂' },
    { score: 0, label: 'Not at all', emoji: '😌' }
  ];

  /* ── The 10 questions (TODO: official wording once permission is granted) ── */
  const ITEMS = [
    { id: 'q1',  domain: 'symptoms',      emoji: '🩹', text: 'How much has your skin felt sore, painful, itchy or tender?' },
    { id: 'q2',  domain: 'symptoms',      emoji: '💭', text: 'How much has your skin made you feel embarrassed, self-conscious, upset or down?' },
    { id: 'q3',  domain: 'relationships', emoji: '👯', text: 'How much has your skin affected your friendships?' },
    { id: 'q4',  domain: 'leisure',       emoji: '👕', text: 'How much have you changed what you wear because of your skin?' },
    { id: 'q5',  domain: 'leisure',       emoji: '🎨', text: 'How much has your skin got in the way of going out, hanging out or your hobbies?' },
    { id: 'q6',  domain: 'leisure',       emoji: '🏊', text: 'How much have you avoided swimming or other sports because of your skin?' },
    { id: 'q7',  domain: 'school',        emoji: '🏫', text: 'How much has your skin affected your schoolwork?',
      holidayText: 'How much has your skin got in the way of enjoying your break?', holidayEmoji: '🏖️' },
    { id: 'q8',  domain: 'relationships', emoji: '🗯️', text: 'How much have people teased you, stared, asked awkward questions or avoided you because of your skin?' },
    { id: 'q9',  domain: 'sleep',         emoji: '😴', text: 'How much has your skin affected your sleep?' },
    { id: 'q10', domain: 'treatment',     emoji: '🧴', text: 'How much of a hassle has looking after or treating your skin been?' }
  ];

  /* ── Life areas (the CDLQI's six subscales) ─────────────── */
  const DOMAINS = [
    { id: 'symptoms',      label: 'Body & feelings', emoji: '💗', items: ['q1', 'q2'],
      tips: ['Sore spots: hands off, and a cool, clean cloth can calm the sting.', 'Feeling down about your skin is common and valid — try the Vent chat or tell someone you trust.'] },
    { id: 'leisure',       label: 'Fun & activities', emoji: '🎨', items: ['q4', 'q5', 'q6'],
      tips: ['Pick one thing you skipped this week and plan a low-pressure version of it.', 'Sport and swimming are good for skin and mood — shower and change soon after.'] },
    { id: 'school',        label: 'School or holidays', emoji: '🏫', items: ['q7'],
      tips: ['Practise the “presentation day” scenario in the Scenarios tab.', 'If skin is making school hard, your school counselor can help — that’s exactly their job.'] },
    { id: 'relationships', label: 'Friends & people', emoji: '👯', items: ['q3', 'q8'],
      tips: ['Have a short line ready for comments: “It’s acne, it’s not contagious.”', 'Teasing that keeps happening is worth telling a trusted adult about.'] },
    { id: 'sleep',         label: 'Sleep', emoji: '😴', items: ['q9'],
      tips: ['Same bedtime each night and phone across the room 30 minutes before.', 'Itchy or sore at night? Ask a pharmacist or doctor what can help.'] },
    { id: 'treatment',     label: 'Skincare & treatment', emoji: '🧴', items: ['q10'],
      tips: ['Keep it simple: gentle cleanser, moisturizer, sunscreen — one new product at a time.', 'If your treatment stings, dries you out or isn’t helping, a doctor can adjust it.'] }
  ];

  /* ── Score bands (Waters et al., 2010) ──────────────────── */
  const BANDS = [
    { id: 'none',     min: 0,  max: 1,  label: 'No effect',             emoji: '🌤️', tone: 'emerald',
      meaning: 'Your skin barely touched your life this week. Nice — keep doing what’s working.' },
    { id: 'small',    min: 2,  max: 6,  label: 'Small effect',          emoji: '🌥️', tone: 'sky',
      meaning: 'Your skin is noticeable in a few areas, but most of your week is still yours.' },
    { id: 'moderate', min: 7,  max: 12, label: 'Moderate effect',       emoji: '🌦️', tone: 'amber',
      meaning: 'Your skin is getting in the way of several parts of your life. That deserves some support.' },
    { id: 'large',    min: 13, max: 18, label: 'Very large effect',     emoji: '🌧️', tone: 'orange',
      meaning: 'Your skin is affecting a lot of your life right now. A doctor and a trusted adult can really help — you don’t have to manage this alone.' },
    { id: 'extreme',  min: 19, max: 30, label: 'Extremely large effect', emoji: '⛈️', tone: 'rose',
      meaning: 'This is a really heavy week. Please talk to a parent, your school counselor or a doctor soon — showing them this score is a great way to start.' }
  ];

  /* ── Adult version (DLQI) for ages 17–18 ─────────────────── */
  // Same 0–3 answers. Question 7 asks if skin stopped you from school, studying or work.
  const ADULT_SCHOOL_OPTIONS = [
    { score: 3, label: 'Yes, it kept me from school or work', emoji: '🚫' },
    { score: 2, label: 'No, but it was a big problem', emoji: '😕' },
    { score: 1, label: 'No, but a small problem', emoji: '🙂' },
    { score: 0, label: 'Not at all', emoji: '😌' }
  ];
  const ADULT_ITEMS = [
    { id: 'q1',  domain: 'symptoms',      emoji: '🩹', text: 'How itchy, sore, painful or stinging has your skin been?' },
    { id: 'q2',  domain: 'symptoms',      emoji: '💭', text: 'How embarrassed or self-conscious have you felt because of your skin?' },
    { id: 'q3',  domain: 'daily',         emoji: '🛍️', text: 'How much has your skin got in the way of shopping, chores or jobs at home?', notApplicable: true },
    { id: 'q4',  domain: 'daily',         emoji: '👕', text: 'How much has your skin changed what you wear?', notApplicable: true },
    { id: 'q5',  domain: 'leisure',       emoji: '🎉', text: 'How much has your skin affected going out, seeing friends or your free time?', notApplicable: true },
    { id: 'q6',  domain: 'leisure',       emoji: '🏊', text: 'How much has your skin made sport or exercise hard?', notApplicable: true },
    { id: 'q7',  domain: 'school',        emoji: '🏫', text: 'Has your skin stopped you from going to school, studying or working?', notApplicable: true,
      holidayText: 'Has your skin got in the way of studying, work or your plans on your break?', holidayEmoji: '🏖️' },
    { id: 'q8',  domain: 'relationships', emoji: '👯', text: 'How much has your skin caused problems with friends, family or someone close to you?', notApplicable: true },
    { id: 'q9',  domain: 'relationships', emoji: '🤝', text: 'How much has your skin made you uncomfortable being physically close to someone, like hugs?', notApplicable: true },
    { id: 'q10', domain: 'treatment',     emoji: '🧴', text: 'How much of a hassle has your skin treatment been (mess, time or side effects)?', notApplicable: true }
  ];
  const tipsOf = id => DOMAINS.find(d => d.id === id).tips;
  const ADULT_DOMAINS = [
    { id: 'symptoms',      label: 'Body & feelings', emoji: '💗', items: ['q1', 'q2'], tips: tipsOf('symptoms') },
    { id: 'daily',         label: 'Daily life', emoji: '🏠', items: ['q3', 'q4'],
      tips: ['Pick a few comfy outfits you like for flare days, so getting ready is easy.', 'Low on energy? Break chores into small 10-minute jobs.'] },
    { id: 'leisure',       label: 'Fun & activities', emoji: '🎨', items: ['q5', 'q6'], tips: tipsOf('leisure') },
    { id: 'school',        label: 'School or work', emoji: '🏫', items: ['q7'],
      tips: ['If skin is making school or work hard, a counselor or doctor can help you plan around it.', 'Practise the “presentation day” scenario in the Scenarios tab.'] },
    { id: 'relationships', label: 'People close to you', emoji: '👯', items: ['q8', 'q9'], tips: tipsOf('relationships') },
    { id: 'treatment',     label: 'Skincare & treatment', emoji: '🧴', items: ['q10'], tips: tipsOf('treatment') }
  ];
  // DLQI score bands (Hongbo et al., 2005)
  const ADULT_BANDS = [
    { ...BANDS[0], min: 0,  max: 1 },
    { ...BANDS[1], min: 2,  max: 5 },
    { ...BANDS[2], min: 6,  max: 10 },
    { ...BANDS[3], min: 11, max: 20 },
    { ...BANDS[4], min: 21, max: 30 }
  ];

  const VERSIONS = {
    cdlqi: { kind: 'cdlqi', name: 'CDLQI', ages: '13–16', ITEMS, OPTIONS, SCHOOL_OPTIONS, DOMAINS, BANDS, gentleFrom: 13, highFrom: 19,
      about: 'Children’s Dermatology Life Quality Index (Lewis-Jones & Finlay, 1995); score bands from Waters et al. (2010)' },
    dlqi:  { kind: 'dlqi', name: 'DLQI', ages: '17–18', ITEMS: ADULT_ITEMS, OPTIONS, SCHOOL_OPTIONS: ADULT_SCHOOL_OPTIONS, DOMAINS: ADULT_DOMAINS, BANDS: ADULT_BANDS, gentleFrom: 11, highFrom: 21,
      about: 'Dermatology Life Quality Index (Finlay & Khan, 1994); score bands from Hongbo et al. (2005)' }
  };
  let current = 'cdlqi';
  const V = kind => VERSIONS[kind] || VERSIONS[current];
  // 13–16 → teen CDLQI, 17+ → adult DLQI. No age yet → the teen version.
  const kindForAge = age => (Number(age) >= 17 ? 'dlqi' : 'cdlqi');
  function setKind(kind) { if (VERSIONS[kind]) current = kind; return current; }

  /* ── Small helpers ──────────────────────────────────────── */
  const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
  const diffDays = (a, b) => Math.round((fromKey(a) - fromKey(b)) / 86400000);
  const avg = xs => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
  const round1 = x => (x == null ? null : Math.round(x * 10) / 10);
  const byDate = (a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0);
  const itemIndex = (id, kind) => V(kind).ITEMS.findIndex(i => i.id === id);

  const total = answers => answers.reduce((a, b) => a + (Number(b) || 0), 0);
  // Pass the result's kind for an old result, so it keeps the bands of the version it was taken with.
  const band = (score, kind) => { const bands = V(kind).BANDS; return bands.find(b => score >= b.min && score <= b.max) || bands[bands.length - 1]; };

  // Each life area as a share of its maximum (0–1), so areas with 1 or 3 questions compare fairly.
  function domainScores(answers, kind) {
    return V(kind).DOMAINS.map(d => {
      const score = d.items.reduce((s, id) => s + (answers[itemIndex(id, kind)] || 0), 0);
      const max = d.items.length * 3;
      return { id: d.id, label: d.label, emoji: d.emoji, tips: d.tips, score, max, share: score / max };
    });
  }
  const topDomains = (answers, n = 2, kind) => domainScores(answers, kind).filter(d => d.score > 0).sort((a, b) => b.share - a.share || b.score - a.score).slice(0, n);

  /* ── Linking to check-ins ───────────────────────────────── */
  // The CDLQI asks about the last 7 days, so compare it with the check-ins from those same days.
  function weekContext(logs, dateKey) {
    const week = logs.filter(l => l.date <= dateKey && diffDays(dateKey, l.date) < 7);
    if (!week.length) return { days: 0 };
    const counts = {};
    week.forEach(l => (l.emotions || []).forEach(t => { counts[t] = (counts[t] || 0) + 1; }));
    const topEmotion = Object.keys(counts).sort((a, b) => counts[b] - counts[a])[0] || null;
    const sleeps = week.map(l => l.sleep && l.sleep.hours).filter(h => h != null);
    return {
      days: week.length,
      avgFlare: round1(avg(week.map(l => l.flare))),
      avgStress: round1(avg(week.map(l => l.stress))),
      avgSleep: round1(avg(sleeps)),
      topEmotion
    };
  }

  function pearson(xs, ys) {
    const n = xs.length, mx = avg(xs), my = avg(ys);
    let num = 0, dx = 0, dy = 0;
    for (let i = 0; i < n; i++) { num += (xs[i] - mx) * (ys[i] - my); dx += (xs[i] - mx) ** 2; dy += (ys[i] - my) ** 2; }
    return dx && dy ? num / Math.sqrt(dx * dy) : 0;
  }
  const strength = r => (Math.abs(r) >= 0.6 ? 'strong' : Math.abs(r) >= 0.3 ? 'moderate' : 'weak');

  // Do weeks with more flare (or stress) line up with higher scores? Needs 3+ results with 3+ check-ins that week.
  function linkToLogs(results, logs) {
    const pairs = results.map(r => ({ r, w: weekContext(logs, r.date) })).filter(p => p.w.days >= 3);
    if (pairs.length < 3) return { enough: false, have: pairs.length, need: 3 };
    const scores = pairs.map(p => p.r.total);
    const links = [
      { id: 'flare', label: 'skin flare', r: pearson(scores, pairs.map(p => p.w.avgFlare)) },
      { id: 'stress', label: 'stress', r: pearson(scores, pairs.map(p => p.w.avgStress)) }
    ].map(l => ({ ...l, r: Math.round(l.r * 100) / 100, strength: strength(l.r), direction: l.r >= 0 ? 'together' : 'opposite' }));
    return { enough: true, n: pairs.length, links };
  }

  /* ── Change over time & reminders ──────────────────────── */
  function trend(results) {
    const sorted = [...results].sort(byDate);
    const latest = sorted[sorted.length - 1] || null, previous = sorted[sorted.length - 2] || null;
    const delta = latest && previous ? latest.total - previous.total : null;
    return { latest, previous, delta, direction: delta == null ? null : delta < 0 ? 'better' : delta > 0 ? 'harder' : 'same', count: sorted.length };
  }

  // Retake once a week, since every question asks about "the last 7 days".
  function dueStatus(results, todayKey) {
    const { latest } = trend(results);
    if (!latest) return { due: true, never: true, daysSince: null, inDays: 0 };
    const daysSince = diffDays(todayKey, latest.date);
    return { due: daysSince >= 7, never: false, daysSince, inDays: Math.max(0, 7 - daysSince) };
  }

  // Gentle support flag: heavy feelings, repeated teasing, or a very large overall impact.
  function supportLevel(result) {
    const a = result.answers, v = V(result.kind);
    if (result.total >= v.highFrom) return 'high';
    if (result.total >= v.gentleFrom || a[itemIndex('q2', result.kind)] === 3 || a[itemIndex('q8', result.kind)] === 3) return 'gentle';
    return null;
  }

  // ITEMS, BANDS… always give the version in use right now (see setKind).
  const api = {
    total, band, domainScores, topDomains, weekContext, linkToLogs, trend, dueStatus, supportLevel, itemIndex,
    setKind, kindForAge, VERSIONS
  };
  ['ITEMS', 'OPTIONS', 'SCHOOL_OPTIONS', 'DOMAINS', 'BANDS', 'kind', 'name', 'ages', 'about']
    .forEach(k => Object.defineProperty(api, k, { get: () => V()[k], enumerable: true }));
  return api;
});
