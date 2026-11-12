/* ════════════════════════════════════════════════════════════
   KindSkin · Opening heart animation               js/ks-splash.js
   ────────────────────────────────────────────────────────────
   The logo heart draws itself, beats and sends up little hearts,
   then the screen fades away. Tap anywhere to skip.

   It plays once per visit (per browser tab session), so going from
   the home page into the app doesn't replay it.

   Load it as the FIRST thing inside <body>:
     <script src="js/ks-splash.js"></script>
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var seen = false;
  try { seen = sessionStorage.getItem('kindSkinSplash') === '1'; sessionStorage.setItem('kindSkinSplash', '1'); } catch (e) { /* private mode: just play it */ }
  if (seen || !document.body) return;

  var HEART = 'M12 21s-7.5-4.6-9.6-9.1C.9 8.6 2.9 4.5 6.6 4.5c2.1 0 3.6 1.1 4.4 2.6.8-1.5 2.3-2.6 4.4-2.6 3.7 0 5.7 4.1 4.2 7.4C19.5 16.4 12 21 12 21z';
  var css = [
    '#splash{position:fixed;inset:0;z-index:100;display:grid;place-items:center;cursor:pointer;background:linear-gradient(160deg,#FFF7FA 0%,#F7F4FF 50%,#F1F7FF 100%);transition:opacity .55s ease,visibility .55s}',
    '#splash.splash-out{opacity:0;visibility:hidden}',
    '#splash.splash-out .splash-logo{transform:scale(1.25)}',
    '.splash-inner{display:flex;flex-direction:column;align-items:center;font-family:"Plus Jakarta Sans",system-ui,sans-serif}',
    '.splash-logo{position:relative;width:116px;height:116px;transition:transform .55s cubic-bezier(.22,1,.36,1)}',
    '.splash-ring{position:absolute;inset:0;border-radius:36px;border:3px solid #F9A8D4;opacity:0;animation:splashRing 1.6s ease-out .9s infinite}',
    '.splash-badge{position:absolute;inset:0;display:grid;place-items:center;border-radius:36px;background:linear-gradient(135deg,#F9A8D4,#FB7185);box-shadow:0 20px 44px -16px rgba(219,39,119,.6);animation:splashPop .7s cubic-bezier(.34,1.56,.64,1) both}',
    '.splash-heart{width:62px;height:62px;overflow:visible;animation:splashBeat 1.6s ease-in-out .9s infinite}',
    '.splash-heart .sp-line{fill:none;stroke:#fff;stroke-width:1.6;stroke-linejoin:round;stroke-dasharray:100;stroke-dashoffset:100;animation:splashDraw .8s ease-out .25s forwards}',
    '.splash-heart .sp-fill{fill:#fff;opacity:0;animation:splashFade .4s ease .85s forwards}',
    '.splash-mini{position:absolute;bottom:40%;left:50%;width:16px;height:16px;opacity:0;fill:var(--c);animation:splashFloat 2.2s ease-out var(--d) infinite}',
    '.splash-name{margin:26px 0 0;font-size:30px;font-weight:800;letter-spacing:-.02em;color:#1e293b;animation:splashRise .6s cubic-bezier(.22,1,.36,1) .55s both}',
    '.splash-tag{margin:4px 0 0;font-size:14px;font-weight:600;color:#94a3b8;animation:splashRise .6s cubic-bezier(.22,1,.36,1) .75s both}',
    '@keyframes splashPop{from{opacity:0;transform:scale(.3) rotate(-14deg)}to{opacity:1;transform:none}}',
    '@keyframes splashDraw{to{stroke-dashoffset:0}}',
    '@keyframes splashFade{to{opacity:1}}',
    '@keyframes splashRise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}',
    '@keyframes splashBeat{0%,60%,100%{transform:scale(1)}14%{transform:scale(1.18)}28%{transform:scale(.96)}42%{transform:scale(1.1)}}',
    '@keyframes splashRing{0%{opacity:.7;transform:scale(1)}100%{opacity:0;transform:scale(1.55)}}',
    '@keyframes splashFloat{0%{opacity:0;transform:translate(-50%,0) scale(.5)}20%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--x)),-120px) scale(1.1) rotate(var(--r))}}',
    '@media (prefers-reduced-motion:reduce){#splash *{animation-duration:.01ms!important;animation-iteration-count:1!important}}',
    '@media print{#splash{display:none}}'
  ].join('\n');

  // Little hearts that float up: [sideways drift, tilt, delay, colour]
  var minis = [['-58px', '-18deg', '1s', '#F472B6'], ['54px', '16deg', '1.35s', '#A78BFA'], ['-22px', '8deg', '1.7s', '#38BDF8'], ['30px', '-10deg', '2s', '#FB7185'], ['72px', '24deg', '2.3s', '#FCD34D']]
    .map(function (m) { return '<svg class="splash-mini" viewBox="0 0 24 24" style="--x:' + m[0] + ';--r:' + m[1] + ';--d:' + m[2] + ';--c:' + m[3] + '"><path d="' + HEART + '"/></svg>'; }).join('');

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);
  document.body.insertAdjacentHTML('afterbegin',
    '<div id="splash" aria-hidden="true"><div class="splash-inner"><div class="splash-logo">' +
      '<span class="splash-ring"></span>' +
      '<span class="splash-badge"><svg class="splash-heart" viewBox="0 0 24 24"><path class="sp-fill" d="' + HEART + '"/><path class="sp-line" pathLength="100" d="' + HEART + '"/></svg></span>' +
      minis +
    '</div><p class="splash-name">KindSkin</p><p class="splash-tag">Skin &amp; mind, tracked kindly</p></div></div>');

  // Hide once the page has loaded (at least ~2.2 s so it can play, at most 4 s).
  var splash = document.getElementById('splash'), start = Date.now(), gone = false;
  var minTime = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 400 : 2200;
  function hide() {
    if (gone) return;
    gone = true;
    splash.classList.add('splash-out');
    setTimeout(function () { splash.remove(); }, 600);
  }
  window.addEventListener('load', function () { setTimeout(hide, Math.max(0, minTime - (Date.now() - start))); });
  setTimeout(hide, 4000);
  splash.addEventListener('click', hide);
})();
