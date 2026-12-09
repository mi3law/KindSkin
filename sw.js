/* KindSkin service worker — lets the home-screen app open without internet.
   "Network first": always try for the newest files, and fall back to the
   last saved copy only when offline (so updates are never stuck). */
const CACHE = 'kindskin-v49';
const SHELL = [
  './', 'index.html', 'app.html', 'manifest.json',
  'js/ks-schema.js', 'js/ks-engines.js', 'js/ks-cdlqi.js', 'js/ks-reminders.js',
  'js/ks-safety.js', 'js/ks-illustrations.js', 'js/ks-charts.js', 'js/ks-preview.js','js/ks-splash.js', 'js/ks-premium.js', 'js/ks-recap.js', 'js/ks-wardrobe.js', 'js/ks-meet-sky.js', 'js/ks-lessons.js', 'js/ks-stats.js', 'js/ks-i18n.js', 'js/ks-icons.js', 'js/ks-i18n-ar.js', 'js/ks-i18n-fr.js', 'js/ks-sky-brain.js', 'js/vent-chat.js', 'js/ks-tour.js', 'js/ks-account.js',
  'css/dark.css', 'icons/icon-192.png', 'icons/apple-touch-icon.png', 'icons/logo.svg'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith('http')) return;
  if (/\/(chat|hit|stats|data|auth|account|billing|_debug)\b/.test(new URL(req.url).pathname)) return;   // never cache the server: counters, accounts, saved data
  if (req.headers.has('Authorization')) return;                                                  // anything logged-in stays private, never cached
  // Same-site files: always ask the server if there's a newer copy (so updates show up right away).
  const fresh = new URL(req.url).origin === self.location.origin ? new Request(req, { cache: 'no-cache' }) : req;
  e.respondWith(
    fetch(fresh).then(res => {
      if (res.ok || res.type === 'opaque') {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('./')))
  );
});

// Tapping a reminder notification opens (or focuses) KindSkin.
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then(list => (list[0] ? list[0].focus() : self.clients.openWindow('./'))));
});
