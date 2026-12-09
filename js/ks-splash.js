/* ════════════════════════════════════════════════════════════
   KindSkin · Opening animation                      js/ks-splash.js
   ────────────────────────────────────────────────────────────
   The KindSkin heart draws itself, fills in, then gently beats while
   soft hearts float up. Colours are the logo's soft blush pinks.
   Tap anywhere to skip.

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

  var LINE = '#FFFFFF', HEART_FILL = '#FFFFFF';
  var HEART = 'M0 -3 C-3 -8 -10 -6 -9 0 C-8 4 0 9 0 9 C0 9 8 4 9 0 C10 -6 3 -8 0 -3 Z';
  // The logo's lines, drawn in this order (same drawing as icons/logo.svg)
  var LINES = ['M24 38.4 C24 38.4 9 29.4 9 18.9 C9 13.4 13 9.9 17.6 9.9 C20.6 9.9 22.8 11.6 24 13.8 C25.2 11.6 27.4 9.9 30.4 9.9 C35 9.9 39 13.4 39 18.9 C39 29.4 24 38.4 24 38.4 Z'];   // the KindSkin heart (same as icons/logo.svg)
  var HEARTS = [];

  var css = [
    '#splash{position:fixed;inset:0;z-index:100;display:grid;place-items:center;cursor:pointer;background:radial-gradient(40rem 30rem at 50% 40%,#FFF4F8 0%,#FFE9F1 45%,#FBEFFA 100%);transition:opacity .55s ease,visibility .55s}',
    '#splash.splash-out{opacity:0;visibility:hidden}',
    '#splash.splash-out .splash-logo{transform:scale(1.15)}',
    '.splash-inner{display:flex;flex-direction:column;align-items:center;font-family:"Plus Jakarta Sans",system-ui,sans-serif}',
    '.splash-logo{position:relative;width:128px;height:128px;transition:transform .55s cubic-bezier(.22,1,.36,1)}',
    '.splash-ring{position:absolute;inset:0;border-radius:40px;border:3px solid #F9C3D7;opacity:0;animation:spRing 1.8s ease-out 1.5s infinite}',
    '.splash-badge{position:absolute;inset:0;display:grid;place-items:center;border-radius:40px;background:linear-gradient(145deg,#FBC4DA 0%,#F9A8D4 45%,#FB7FA0 100%);box-shadow:0 18px 40px -18px rgba(219,79,134,.5),inset 0 0 0 1.5px rgba(255,255,255,.55);animation:spPop .7s cubic-bezier(.34,1.56,.64,1) both}',
    '.splash-mark{width:84px;height:84px;overflow:visible;animation:spBeat 2s ease-in-out 1.3s infinite}',
    '.splash-mark .hf{fill:' + HEART_FILL + ';opacity:0;animation:spFill .45s ease-out 1s forwards}',
    '.splash-mark .ln{fill:none;stroke:' + LINE + ';stroke-width:2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;animation:spDraw .5s ease-out forwards}',
    '.splash-mark .ht{transform-box:fill-box;transform-origin:center;opacity:0;animation:spHeart .45s cubic-bezier(.34,1.56,.64,1) forwards}',
    '.splash-mini{position:absolute;bottom:42%;left:50%;width:15px;height:15px;opacity:0;fill:var(--c);animation:spFloat 2.6s ease-out var(--d) infinite}',
    '.splash-name{margin:24px 0 0;font-size:30px;font-weight:800;letter-spacing:-.02em;color:#A8336A;animation:spRise .6s cubic-bezier(.22,1,.36,1) .9s both}',
    '.splash-tag{margin:4px 0 0;font-size:14px;font-weight:600;color:#C48AA6;animation:spRise .6s cubic-bezier(.22,1,.36,1) 1.05s both}',
    '@keyframes spPop{from{opacity:0;transform:scale(.4) rotate(-10deg)}to{opacity:1;transform:none}}',
    '@keyframes spDraw{to{stroke-dashoffset:0}}',
    '@keyframes spFill{to{opacity:1}}',
    '@keyframes spHeart{0%{opacity:0;transform:scale(0)}70%{opacity:1;transform:scale(1.35)}100%{opacity:1;transform:scale(1)}}',
    '@keyframes spRise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}',
    '@keyframes spBeat{0%,60%,100%{transform:scale(1)}15%{transform:scale(1.07)}30%{transform:scale(.98)}45%{transform:scale(1.04)}}',
    '@keyframes spRing{0%{opacity:.8;transform:scale(1)}100%{opacity:0;transform:scale(1.45)}}',
    '@keyframes spFloat{0%{opacity:0;transform:translate(-50%,0) scale(.5)}20%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--x)),-120px) scale(1.1) rotate(var(--r))}}',
    '@media (prefers-reduced-motion:reduce){#splash *{animation-duration:.01ms!important;animation-delay:0s!important;animation-iteration-count:1!important}}',
    '@media print{#splash{display:none}}'
  ].join('\n');

  // Lines draw one after another; hearts pop in after the face is drawn.
  var lines = LINES.map(function (d, i) {
    return '<path class="hf" d="' + d + '"/><path class="ln" pathLength="1" d="' + d + '" style="animation-delay:.3s;animation-duration:.8s"/>';
  }).join('');
  var hearts = HEARTS.map(function (h, i) {
    return '<g class="ht" style="animation-delay:' + (1.15 + i * 0.16).toFixed(2) + 's"><path transform="translate(' + h[0] + ' ' + h[1] + ') scale(' + h[2] + ')" d="' + HEART + '" fill="' + HEART_FILL + '"/></g>';
  }).join('');
  // Soft hearts floating up: [sideways drift, tilt, delay, colour]
  var minis = [['-60px', '-18deg', '1.6s', '#F9A8C9'], ['56px', '16deg', '1.9s', '#E9C6F5'], ['-24px', '8deg', '2.2s', '#FBC4D4'], ['30px', '-10deg', '2.5s', '#F7B2C8'], ['74px', '24deg', '2.8s', '#FFD3DE']]
    .map(function (m) { return '<svg class="splash-mini" viewBox="-10 -9 20 19" style="--x:' + m[0] + ';--r:' + m[1] + ';--d:' + m[2] + ';--c:' + m[3] + '"><path d="' + HEART + '"/></svg>'; }).join('');

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);
  document.body.insertAdjacentHTML('afterbegin',
    '<div id="splash" aria-hidden="true"><div class="splash-inner"><div class="splash-logo">' +
      '<span class="splash-ring"></span>' +
      '<span class="splash-badge"><svg class="splash-mark" viewBox="0 0 48 48">' + lines + hearts + '</svg></span>' +
      minis +
    '</div><p class="splash-name">KindSkin</p><p class="splash-tag">Skin &amp; mind, tracked kindly</p></div></div>');

  // Hide once the page is ready (at least ~1.4 s so the heart can draw, at most 3 s).
  var splash = document.getElementById('splash'), start = Date.now(), gone = false;
  var minTime = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 400 : 1400;
  function hide() {
    if (gone) return;
    gone = true;
    splash.classList.add('splash-out');
    setTimeout(function () { splash.remove(); }, 600);
  }
  function ready() { setTimeout(hide, Math.max(0, minTime - (Date.now() - start))); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
  setTimeout(hide, 3000);
  splash.addEventListener('click', hide);
})();
