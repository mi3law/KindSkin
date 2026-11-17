/* ════════════════════════════════════════════════════════════
   KindSkin · Reminders                              js/ks-reminders.js
   ────────────────────────────────────────────────────────────
   Works out which reminders are due right now:
     • daily check-in   — after your chosen time, if you haven't checked in
     • medication       — at each time you set (prescribed medication only)
     • monthly report   — on the last 2 days of a month and the first 3 of the next

   A website can only remind you while it's open. For reminders that
   work even when KindSkin is closed, buildICS() makes a calendar file
   the phone's own Calendar app can import (it then does the alerting).

   Works in the browser (window.KindSkinReminders) and in Node.
   ════════════════════════════════════════════════════════════ */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.KindSkinReminders = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const pad = n => String(n).padStart(2, '0');
  const dateKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const hhmm = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const monthKeyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  const monthName = mk => { const [y, m] = mk.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString((globalThis.KindSkinI18n || {}).locale, { month: 'long' }); };

  // Which month's report should we nudge about today (or null)?
  function reportMonthDue(now) {
    const last = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    if (now.getDate() >= last - 1) return monthKeyOf(now);                                  // last 2 days of this month
    if (now.getDate() <= 3) return monthKeyOf(new Date(now.getFullYear(), now.getMonth() - 1, 1));   // first 3 days of next month
    return null;
  }

  /* state = { done: { 'YYYY-MM-DD': ['checkin', 'med-08:00'] }, reportSeen: ['2026-10'] } */
  function dueReminders({ now = new Date(), profile, loggedToday, state = {} }) {
    const today = dateKey(now), time = hhmm(now);
    const doneToday = new Set((state.done && state.done[today]) || []);
    const r = profile.reminders || {};
    const out = [];

    if (r.checkin && !loggedToday && time >= r.checkinTime && !doneToday.has('checkin')) {
      out.push({ id: 'checkin', emoji: '✍️', tone: 'pink', title: 'Today’s check-in is waiting',
        body: 'About a minute — it keeps your forecast accurate.', action: 'go-checkin', actionLabel: 'Check in' });
    }
    if (profile.care === 'prescribed' && r.meds) {
      const med = profile.medication || {};
      (med.times || []).forEach(t => {
        const id = `med-${t}`;
        if (time >= t && !doneToday.has(id)) {
          out.push({ id, emoji: '💊', tone: 'violet', title: `Time for ${med.name || 'your medication'} (${t})`,
            body: 'Use it the way your doctor told you. Tap ✓ once you have.', action: 'reminder-done', actionLabel: '✓ Done' });
        }
      });
    }
    const mk = r.monthly ? reportMonthDue(now) : null;
    if (mk && !(state.reportSeen || []).includes(mk)) {
      out.push({ id: `report-${mk}`, month: mk, emoji: '📊', tone: 'sky', title: `Your ${monthName(mk)} report is ready`,
        body: 'See what your month says about stress, sleep and your skin.', action: 'report-open', actionLabel: 'Open report' });
    }
    return out;
  }

  // Keep only the last 7 days of "done" ticks so storage stays small.
  function markDone(state, id, now = new Date()) {
    const today = dateKey(now), cutoff = dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7));
    const done = {};
    Object.keys(state.done || {}).filter(k => k > cutoff).forEach(k => { done[k] = state.done[k]; });
    done[today] = [...new Set([...(done[today] || []), id])];
    return { ...state, done };
  }
  const markReportSeen = (state, mk) => ({ ...state, reportSeen: [...new Set([...(state.reportSeen || []), mk])].slice(-12) });

  /* ── Calendar file (.ics) ─────────────────────────────────
     Repeating events with an alert, using local "floating" times. */
  const icsText = s => String(s).replace(/[\\,;]/g, m => '\\' + m).replace(/\n/g, '\\n');
  const icsDate = (d, t) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${t.replace(':', '')}00`;

  function buildICS(profile, now = new Date()) {
    const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const r = profile.reminders || {};
    const events = [];
    const add = (uid, start, rrule, summary, description) => events.push([
      'BEGIN:VEVENT', `UID:${uid}@kindskin.app`, `DTSTAMP:${stamp}`, `DTSTART:${start}`, 'DURATION:PT5M',
      `RRULE:${rrule}`, `SUMMARY:${icsText(summary)}`, `DESCRIPTION:${icsText(description)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0M', `DESCRIPTION:${icsText(summary)}`, 'END:VALARM', 'END:VEVENT'
    ].join('\r\n'));

    if (r.checkin) add('checkin', icsDate(now, r.checkinTime), 'FREQ=DAILY', '✍️ KindSkin check-in', 'A 1-minute check-in. Already done today? Ignore this one.');
    if (profile.care === 'prescribed' && r.meds) {
      const med = profile.medication || {};
      (med.times || []).forEach(t => add(`med-${t.replace(':', '')}`, icsDate(now, t), 'FREQ=DAILY',
        `💊 ${med.name || 'Skin medication'}`, 'Use it the way your doctor told you.'));
    }
    if (r.monthly) {
      const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      add('report', icsDate(last, '18:00'), 'FREQ=MONTHLY;BYMONTHDAY=-1', '📊 Check your KindSkin monthly report', 'Open KindSkin → Monthly Report.');
    }
    if (!events.length) return null;
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KindSkin//Reminders//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:KindSkin', ...events, 'END:VCALENDAR'].join('\r\n') + '\r\n';
  }

  return { dueReminders, markDone, markReportSeen, reportMonthDue, buildICS, dateKey };
});
