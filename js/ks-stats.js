/* ════════════════════════════════════════════════════════════
   KindSkin · Site counters                          js/ks-stats.js
   ────────────────────────────────────────────────────────────
   Counts two things for EVERYONE who uses the site (not just you):
     • page views        — each time the home page or the app is opened
     • check-ins started — each tap on a "Check in" button

   Counts are kept on KindSkin's own server (chatbot/worker.js, the
   same Cloudflare Worker as the Vent chat), so no visitor data goes
   to an outside company. Nothing personal is sent — only the word
   "view" or "checkin".

   Until the server is set up (window.KINDSKIN_CONFIG.statsEndpoint
   or chatEndpoint), nothing is counted and the home page simply
   hides the live numbers. Setup: docs/INTEGRATION.md → "Site counters".
   ════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';
  const CONFIG = root.KINDSKIN_CONFIG || {};
  const BASE = String(CONFIG.statsEndpoint || CONFIG.chatEndpoint || '').trim().replace(/\/+$/, '');

  // text/plain keeps it a "simple" request (no extra preflight); keepalive lets it finish while the page changes.
  function hit(event) {
    if (!BASE) return;
    try { fetch(`${BASE}/hit`, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ event }), keepalive: true }).catch(() => {}); }
    catch { /* offline or blocked — counting is optional */ }
  }

  async function get() {
    if (!BASE) return null;
    try {
      const res = await fetch(`${BASE}/stats`, { cache: 'no-store' });
      if (!res.ok) return null;
      const data = await res.json();
      return { views: Number(data.views) || 0, checkins: Number(data.checkins) || 0 };
    } catch { return null; }
  }

  // One page view per page load
  hit('view');

  // Every tap on a check-in button (in the app, or a home-page link to the check-in)
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-action="go-checkin"], [data-action="go-checkin-skip"], [data-action="startup-go"], a[href$="#checkin"]');
    if (el) hit('checkin');
  }, true);

  root.KindSkinStats = { enabled: !!BASE, hit, get };
})(typeof globalThis !== 'undefined' ? globalThis : this);
