/* ════════════════════════════════════════════════════════════
   KindSkin · Illustrations                     js/ks-illustrations.js
   ────────────────────────────────────────────────────────────
   Hand-drawn style pictures made of SVG (shapes written as code),
   so there are no image files to download or break.

   Each function returns an <svg> string. Pass Tailwind classes to
   size it, e.g. KindSkinArt.scene('report', 'h-32 w-40').

   Characters:
     • Kumi — KindSkin's mascot: a round, rosy girl with big sparkly
       eyes, cute lashes, a little bow and a heart sprout. The two soft
       spots on her face are on purpose: acne is shown as normal, not
       hidden. Daily lessons use her name in little role-play stories.
     • Sky — the Vent chat's cloud friend

   Moving parts use the ks-* animation classes defined in app.html
   and index.html (ks-bob, ks-twinkle, ks-beat, ks-sway, ks-drift…).
   Palette matches the app: blush pinks, sky blues, warm yellow.
   ════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  const INK = '#3B3355';                       // soft plum-charcoal for faces
  const svg = (viewBox, cls, body) =>
    `<svg viewBox="${viewBox}" class="${cls}" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

  /* ── Small reusable pieces ── */
  const sparkle = (x, y, s, fill) =>
    `<path d="M${x} ${y - s} L${x + s * 0.3} ${y - s * 0.3} L${x + s} ${y} L${x + s * 0.3} ${y + s * 0.3} L${x} ${y + s} L${x - s * 0.3} ${y + s * 0.3} L${x - s} ${y} L${x - s * 0.3} ${y - s * 0.3} Z" fill="${fill}"/>`;
  const heart = (x, y, s, fill) =>
    `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -3 C-3 -8 -10 -6 -9 0 C-8 4 0 9 0 9 C0 9 8 4 9 0 C10 -6 3 -8 0 -3 Z" fill="${fill}"/>`;
  const twinkle = (x, y, s, fill, d = '') => `<g class="ks-twinkle ${d}">${sparkle(x, y, s, fill)}</g>`;
  const beat = (x, y, s, fill, d = '') => `<g class="ks-beat ${d}">${heart(x, y, s, fill)}</g>`;
  const smile = (x, y, w = 12) =>
    `<path d="M${x - w / 2} ${y} q${w / 2} ${w / 2} ${w} 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  const happyEyes = (lx, rx, y) =>
    `<path d="M${lx - 5} ${y} q5 -6 10 0 M${rx - 5} ${y} q5 -6 10 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  const openEyes = (lx, rx, y, r = 4.5) =>
    `<ellipse cx="${lx}" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="${INK}"/><ellipse cx="${rx}" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="${INK}"/>` +
    `<circle cx="${lx + 1.5}" cy="${y - 2}" r="${r / 3}" fill="#fff"/><circle cx="${rx + 1.5}" cy="${y - 2}" r="${r / 3}" fill="#fff"/>`;
  const blobShape = (cx, top, bottom, w, fill) => {
    const h = bottom - top, mid = top + h * 0.55;
    return `<path d="M${cx} ${top} C${cx + w * 0.68} ${top} ${cx + w} ${top + h * 0.27} ${cx + w * 0.96} ${mid} C${cx + w * 0.92} ${bottom - h * 0.12} ${cx + w * 0.56} ${bottom} ${cx} ${bottom} C${cx - w * 0.56} ${bottom} ${cx - w * 0.92} ${bottom - h * 0.12} ${cx - w * 0.96} ${mid} C${cx - w} ${top + h * 0.27} ${cx - w * 0.68} ${top} ${cx} ${top} Z" fill="${fill}"/>`;
  };

  /* ════════════════════════════════════════════════════════════
     KUMI — draw her anywhere: kumi(centerX, centerY, size, mood, options)
       mood: smile · happy · calm · worried · sad · wow · wink
       options: { fill, wave: true (right arm up), sprout: false, bow: false, blush, girl, wear: ['oct'] }
       wear: clothes from js/ks-wardrobe.js. Left out → she wears what was picked in Kumi's wardrobe.
       girl: lashes are only drawn on girl characters. Kumi is a girl, so it's
             on by default. A character drawn with bow: false (a friend) is
             not a girl unless you also pass girl: true.
     At size 1 Kumi is about 70 wide and 76 tall.
     ════════════════════════════════════════════════════════════ */
  function kumi(cx, cy, s = 1, mood = 'smile', opt = {}) {
    if (typeof opt === 'string') opt = { fill: opt };
    const fill = opt.fill || '#FFC6D3', deep = opt.deep || '#FDA4B8';
    const X = v => (cx + v * s).toFixed(1), Y = v => (cy + v * s).toFixed(1), S = v => (v * s).toFixed(2);
    const girl = opt.girl ?? opt.bow !== false;
    // Clothes (js/ks-wardrobe.js). Only Kumi herself dresses up, not her friends in other colours, and
    // hats are skipped when the scene already gives her something on her head (sprout: false).
    const W = root.KindSkinWardrobe;
    const wear = !W ? [] : (opt.wear || (opt.fill || opt.bow === false ? [] : W.worn())).filter(id => !(opt.sprout === false && W.layerOf(id) === 'head'));
    const hat = !!W && wear.some(W.hidesSprout);
    const dress = layer => wear.filter(id => W.layerOf(id) === layer).map(id => W.draw(id, { X, Y, S })).join('');
    const side = x => (x < 0 ? -1 : 1);   // which way the lashes flick: outwards
    const lash = d => (girl ? `<path d="${d}" stroke="${INK}" stroke-width="${S(1.7)}" fill="none" stroke-linecap="round"/>` : '');
    const eyeOpen = (x) => { const o = side(x);
      return `<ellipse cx="${X(x)}" cy="${Y(1)}" rx="${S(4.6)}" ry="${S(5.6)}" fill="${INK}"/>` +
        `<circle cx="${X(x + 1.7)}" cy="${Y(-1.4)}" r="${S(1.9)}" fill="#fff"/><circle cx="${X(x - 1.4)}" cy="${Y(3.4)}" r="${S(0.9)}" fill="#fff"/>` +
        lash(`M${X(x + o * 3.2)} ${Y(-3.2)} L${X(x + o * 5.6)} ${Y(-6.6)} M${X(x + o * 4.4)} ${Y(-1)} L${X(x + o * 7.6)} ${Y(-3)}`); };
    const eyeHappy = (x) => { const o = side(x);
      return `<path d="M${X(x - 5)} ${Y(2)} q${S(5)} ${S(-6.5)} ${S(10)} 0" stroke="${INK}" stroke-width="${S(2.6)}" fill="none" stroke-linecap="round"/>` +
        lash(`M${X(x + o * 5)} ${Y(2)} L${X(x + o * 7.8)} ${Y(-0.4)} M${X(x + o * 4.2)} ${Y(-0.6)} L${X(x + o * 6.6)} ${Y(-3.4)}`); };
    const eyeCalm = (x) => `<path d="M${X(x - 5)} ${Y(0)} q${S(5)} ${S(5)} ${S(10)} 0" stroke="${INK}" stroke-width="${S(2.4)}" fill="none" stroke-linecap="round"/>` +
      lash(`M${X(x - 3)} ${Y(2.4)} L${X(x - 4)} ${Y(5)} M${X(x)} ${Y(2.9)} L${X(x)} ${Y(5.7)} M${X(x + 3)} ${Y(2.4)} L${X(x + 4)} ${Y(5)}`);
    const eyes = {
      smile: eyeOpen(-11) + eyeOpen(11), wow: eyeOpen(-11) + eyeOpen(11), worried: eyeOpen(-11) + eyeOpen(11), sad: eyeOpen(-11) + eyeOpen(11),
      happy: eyeHappy(-11) + eyeHappy(11), calm: eyeCalm(-11) + eyeCalm(11), wink: eyeOpen(-11) + eyeHappy(11)
    }[mood] || eyeOpen(-11) + eyeOpen(11);
    const line = d => `<path d="${d}" stroke="${INK}" stroke-width="${S(2.3)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    const mouth = {
      smile: line(`M${X(-4.5)} ${Y(10)} q${S(4.5)} ${S(4.5)} ${S(9)} 0`),
      wink: line(`M${X(-4.5)} ${Y(10)} q${S(4.5)} ${S(4.5)} ${S(9)} 0`),
      happy: `<path d="M${X(-6)} ${Y(9)} q${S(6)} ${S(9)} ${S(12)} 0 z" fill="${INK}"/><path d="M${X(-3)} ${Y(13)} q${S(3)} ${S(2.6)} ${S(6)} 0" fill="#FB7185"/>`,
      calm: line(`M${X(-5)} ${Y(10)} q${S(2.5)} ${S(3)} ${S(5)} 0 q${S(2.5)} ${S(3)} ${S(5)} 0`),
      wow: `<ellipse cx="${X(0)}" cy="${Y(12)}" rx="${S(3)}" ry="${S(3.6)}" fill="${INK}"/>`,
      worried: line(`M${X(-5)} ${Y(12)} q${S(2.5)} ${S(-2.6)} ${S(5)} 0 q${S(2.5)} ${S(2.6)} ${S(5)} 0`),
      sad: line(`M${X(-4.5)} ${Y(13)} q${S(4.5)} ${S(-4.5)} ${S(9)} 0`)
    }[mood];
    const brows = mood === 'worried' || mood === 'sad'
      ? line(`M${X(-15)} ${Y(-8)} l${S(6)} ${S(-2.5)} M${X(15)} ${Y(-8)} l${S(-6)} ${S(-2.5)}`) : '';
    const tear = mood === 'sad' ? `<path d="M${X(15)} ${Y(5)} q${S(2.5)} ${S(4)} 0 ${S(6)} q${S(-2.5)} ${S(-2)} 0 ${S(-6)}z" fill="#7DD3FC"/>` : '';
    const armR = opt.wave
      ? `<ellipse cx="${X(36)}" cy="${Y(-14)}" rx="${S(5.5)}" ry="${S(9)}" transform="rotate(28 ${X(36)} ${Y(-14)})" fill="${fill}"/>`
      : `<ellipse cx="${X(33)}" cy="${Y(12)}" rx="${S(5.5)}" ry="${S(8)}" transform="rotate(-22 ${X(33)} ${Y(12)})" fill="${fill}"/>`;
    const sprout = opt.sprout === false || hat ? '' : `
      <path d="M${X(0)} ${Y(-30)} q${S(-1)} ${S(-8)} ${S(3)} ${S(-12)}" stroke="#34D399" stroke-width="${S(2.6)}" fill="none" stroke-linecap="round"/>
      <path d="M${X(1)} ${Y(-36)} q${S(-9)} ${S(-3)} ${S(-10)} ${S(-10)} q${S(8)} ${S(0)} ${S(10)} ${S(10)}z" fill="#6EE7B7"/>
      ${heart(X(4), Y(-45), S(0.6), '#FB7185')}`;
    return `<g>
      <ellipse cx="${X(0)}" cy="${Y(36)}" rx="${S(26)}" ry="${S(4)}" fill="${INK}" opacity=".08"/>
      <ellipse cx="${X(-12)}" cy="${Y(31)}" rx="${S(8.5)}" ry="${S(4.6)}" fill="${deep}"/><ellipse cx="${X(12)}" cy="${Y(31)}" rx="${S(8.5)}" ry="${S(4.6)}" fill="${deep}"/>
      <ellipse cx="${X(-33)}" cy="${Y(12)}" rx="${S(5.5)}" ry="${S(8)}" transform="rotate(22 ${X(-33)} ${Y(12)})" fill="${fill}"/>
      ${armR}
      <path d="M${X(0)} ${Y(-30)} C${X(22)} ${Y(-30)} ${X(35)} ${Y(-14)} ${X(34)} ${Y(4)} C${X(33)} ${Y(22)} ${X(19)} ${Y(31)} ${X(0)} ${Y(31)} C${X(-19)} ${Y(31)} ${X(-33)} ${Y(22)} ${X(-34)} ${Y(4)} C${X(-35)} ${Y(-14)} ${X(-22)} ${Y(-30)} ${X(0)} ${Y(-30)} Z" fill="${fill}"/>
      <ellipse cx="${X(0)}" cy="${Y(21)}" rx="${S(20)}" ry="${S(8)}" fill="#fff" opacity=".28"/>
      <ellipse cx="${X(-15)}" cy="${Y(-17)}" rx="${S(8)}" ry="${S(4.6)}" transform="rotate(-28 ${X(-15)} ${Y(-17)})" fill="#fff" opacity=".6"/>
      ${dress('neck')}
      ${sprout}
      ${opt.bow === false || hat ? '' : `<g>
        <path d="M${X(19)} ${Y(-24)} l${S(-8)} ${S(-6)} q${S(-2)} ${S(5)} ${S(1)} ${S(10)} z" fill="#F472B6"/>
        <path d="M${X(19)} ${Y(-24)} l${S(8)} ${S(-7)} q${S(3)} ${S(6)} ${S(-1)} ${S(11)} z" fill="#F472B6"/>
        <circle cx="${X(19)}" cy="${Y(-24)}" r="${S(2.6)}" fill="#EC4899"/></g>`}
      <circle cx="${X(-20)}" cy="${Y(-6)}" r="${S(1.7)}" fill="#FB9AB0"/><circle cx="${X(21)}" cy="${Y(-9)}" r="${S(1.4)}" fill="#FB9AB0"/>
      <ellipse cx="${X(-19)}" cy="${Y(9)}" rx="${S(6.5)}" ry="${S(3.8)}" fill="#FB7185" opacity="${opt.blush || 0.42}"/><ellipse cx="${X(19)}" cy="${Y(9)}" rx="${S(6.5)}" ry="${S(3.8)}" fill="#FB7185" opacity="${opt.blush || 0.42}"/>
      ${brows}${eyes}${mouth}${tear}
      ${dress('face')}${dress('head')}${dress('hair')}
    </g>`;
  }

  // Soft round background + sparkles that every scene sits on
  const stage = (tint, extra = '') => `<circle cx="100" cy="84" r="66" fill="${tint}"/>${extra}`;

  /* ════════════════════════════════════════════════════════════
     SCENES (viewBox 0 0 200 160)
     ════════════════════════════════════════════════════════════ */
  const SCENES = {
    // Today / home — Kumi waving hello
    welcome: () => `${stage('#FFE4EC')}
      <path d="M26 150 q12 -34 40 -36 q-6 28 -40 36z" fill="#BAE6FD"/><path d="M176 150 q-10 -30 -36 -32 q4 26 36 32z" fill="#FBCFE8"/>
      ${twinkle(160, 32, 8, '#FCD34D')}${twinkle(36, 46, 6, '#7DD3FC', 'ks-d2')}${twinkle(150, 70, 4, '#F9A8D4', 'ks-d3')}
      <g class="ks-bob">${kumi(98, 96, 1.35, 'happy', { wave: true })}</g>
      ${beat(166, 104, 1.1, '#FB7185')}`,
    // Check-in saved
    done: () => {
      const confetti = [[30, 40, '#F9A8D4', 20], [52, 22, '#7DD3FC', -30], [150, 26, '#FCD34D', 40], [172, 56, '#F9A8D4', -15], [40, 84, '#FCD34D', 60], [166, 96, '#7DD3FC', 25]]
        .map(([x, y, c, r], i) => `<rect class="ks-twinkle ${i % 2 ? 'ks-d2' : ''}" x="${x}" y="${y}" width="9" height="5" rx="2" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('');
      return `${stage('#E0F2FE')}${confetti}
        <g class="ks-bob">${kumi(100, 94, 1.3, 'happy', { wave: true })}</g>
        <circle cx="158" cy="40" r="15" fill="#0EA5E9"/><path d="M151 40 l5 5 l9 -10" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    },
    // CDLQI — curious Kumi with a clipboard
    thinking: () => `${stage('#EDE9FE')}
      <g class="ks-bob">${kumi(88, 96, 1.25, 'wow')}
        <g transform="rotate(8 132 108)"><rect x="118" y="88" width="30" height="38" rx="5" fill="#fff" stroke="#C4B5FD" stroke-width="2.2"/><rect x="127" y="84" width="12" height="8" rx="2" fill="#A78BFA"/>
        <path d="M123 101 l3 3 l5 -6 M123 113 l3 3 l5 -6" stroke="#34D399" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M134 102 h9 M134 114 h9" stroke="#DDD6FE" stroke-width="2.6" stroke-linecap="round"/></g></g>
      <g class="ks-sway"><circle cx="150" cy="38" r="15" fill="#fff" stroke="#C4B5FD" stroke-width="2.2"/><text x="150" y="45" text-anchor="middle" font-size="19" font-weight="800" fill="#8B5CF6">?</text></g>
      ${twinkle(34, 40, 7, '#FCD34D')}${twinkle(170, 104, 5, '#F9A8D4', 'ks-d2')}`,
    // Scenarios — two friends chatting
    scenarios: () => `${stage('#FEF3C7')}
      <g class="ks-sway"><rect x="16" y="14" width="62" height="32" rx="16" fill="#fff" stroke="#F9A8D4" stroke-width="2.2"/>
        <circle cx="35" cy="30" r="3.4" fill="#F9A8D4"/><circle cx="47" cy="30" r="3.4" fill="#F9A8D4"/><circle cx="59" cy="30" r="3.4" fill="#F9A8D4"/></g>
      <g class="ks-sway ks-d2"><rect x="124" y="20" width="60" height="32" rx="16" fill="#fff" stroke="#7DD3FC" stroke-width="2.2"/>${heart(154, 36, 1, '#FB7185')}</g>
      <g class="ks-bob">${kumi(64, 104, 0.95, 'smile')}</g>
      <g class="ks-bob ks-d2">${kumi(140, 106, 0.88, 'happy', { fill: '#BAE6FD', deep: '#7DD3FC', bow: false, girl: false })}</g>
      ${twinkle(102, 64, 6, '#FCD34D')}`,
    // Report — Kumi presenting a chart
    report: () => `${stage('#E0F2FE')}
      <rect x="84" y="28" width="92" height="70" rx="12" fill="#fff" stroke="#BAE6FD" stroke-width="3"/>
      <rect x="98" y="66" width="11" height="20" rx="3" fill="#FECDD3"/><rect x="115" y="56" width="11" height="30" rx="3" fill="#F9A8D4"/><rect x="132" y="60" width="11" height="26" rx="3" fill="#BAE6FD"/><rect x="149" y="46" width="11" height="40" rx="3" fill="#7DD3FC"/>
      <path class="ks-drift" d="M96 54 L118 42 L136 48 L158 34" stroke="#FB7185" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <g class="ks-bob">${kumi(56, 110, 1, 'happy', { wave: true })}</g>
      ${twinkle(176, 22, 7, '#FCD34D')}${twinkle(24, 50, 5, '#F9A8D4', 'ks-d2')}`,
    // Patterns — Kumi with a magnifying glass
    patterns: () => `${stage('#F5F3FF')}
      <rect x="22" y="30" width="82" height="58" rx="12" fill="#fff" stroke="#DDD6FE" stroke-width="2.5"/>
      <path d="M32 72 L48 56 L62 64 L78 44 L94 52" stroke="#7C3AED" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M32 78 L48 70 L62 76 L78 60 L94 66" stroke="#E11D48" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>
      <g class="ks-bob">${kumi(132, 104, 1.05, 'wow')}</g>
      <g class="ks-scan"><circle cx="164" cy="64" r="14" fill="#fff" fill-opacity=".6" stroke="${INK}" stroke-width="4"/><path d="M174 74 L184 84" stroke="${INK}" stroke-width="6" stroke-linecap="round"/></g>
      ${twinkle(178, 28, 6, '#FCD34D')}${twinkle(24, 120, 5, '#7DD3FC', 'ks-d2')}`,
    // Lessons — Kumi with a graduation cap and a book
    lessons: () => `${stage('#ECFDF5')}
      <g class="ks-bob">${kumi(100, 98, 1.25, 'happy', { sprout: false })}
        <path d="M70 50 L100 38 L130 50 L100 62 Z" fill="${INK}"/><rect x="88" y="54" width="24" height="10" rx="3" fill="${INK}"/>
        <path d="M128 51 v14" stroke="#FCD34D" stroke-width="2.4"/><circle cx="128" cy="67" r="3" fill="#FCD34D"/></g>
      <g class="ks-sway"><path d="M140 118 l18 -6 l18 6 v24 l-18 -6 l-18 6 z" fill="#fff" stroke="#6EE7B7" stroke-width="2.4" stroke-linejoin="round"/><path d="M158 112 v24" stroke="#6EE7B7" stroke-width="2"/></g>
      ${twinkle(36, 38, 7, '#FCD34D')}${twinkle(170, 40, 5, '#F9A8D4', 'ks-d2')}${beat(34, 112, .9, '#FB7185')}`,
    // Profile steps
    about: () => `${stage('#FFE4EC')}
      <g class="ks-bob">${kumi(96, 98, 1.3, 'smile', { wave: true })}
        <rect x="74" y="112" width="44" height="18" rx="6" fill="#fff" stroke="#F9A8D4" stroke-width="2"/><text x="96" y="125" text-anchor="middle" font-size="10" font-weight="800" fill="#DB2777">Hi! 👋</text></g>
      ${twinkle(160, 40, 7, '#FCD34D')}${twinkle(38, 52, 5, '#7DD3FC', 'ks-d2')}${beat(160, 110, 1, '#FB7185')}`,
    care: () => `${stage('#E0F2FE')}
      <g class="ks-bob">${kumi(82, 100, 1.2, 'happy')}</g>
      <g class="ks-sway"><rect x="132" y="66" width="30" height="52" rx="9" fill="#fff" stroke="#7DD3FC" stroke-width="2.6"/><rect x="138" y="54" width="18" height="14" rx="4" fill="#38BDF8"/><path d="M140 86 h14 M140 96 h14" stroke="#BAE6FD" stroke-width="3" stroke-linecap="round"/></g>
      <path class="ks-drift" d="M170 46 q4 6 0 10 q-4 -4 0 -10z" fill="#7DD3FC"/><path class="ks-drift ks-d2" d="M124 40 q3 5 0 8 q-3 -3 0 -8z" fill="#7DD3FC"/>
      ${twinkle(36, 40, 6, '#FCD34D')}`,
    reminders: () => `${stage('#FEF3C7')}
      <g class="ks-bob">${kumi(78, 100, 1.2, 'wink')}</g>
      <g class="ks-sway"><circle cx="148" cy="80" r="26" fill="#fff" stroke="#F59E0B" stroke-width="3"/><path d="M148 64 v16 l10 7" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>
        <circle cx="128" cy="58" r="7" fill="#FCD34D"/><circle cx="168" cy="58" r="7" fill="#FCD34D"/></g>
      <path class="ks-drift" d="M178 38 q6 2 4 8" stroke="#F59E0B" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      ${twinkle(34, 42, 6, '#F9A8D4')}`,
    extras: () => `${stage('#F5F3FF')}
      <path class="ks-sway" d="M48 30 a20 20 0 1 0 22 26 a15 15 0 1 1 -22 -26z" fill="#FDE68A"/>
      <g class="ks-bob">${kumi(104, 104, 1.15, 'calm')}</g>
      <g class="ks-sway ks-d2"><rect x="154" y="62" width="14" height="44" rx="7" fill="#fff" stroke="#A78BFA" stroke-width="2.4"/><rect x="156" y="84" width="10" height="20" rx="5" fill="#C4B5FD"/></g>
      ${twinkle(168, 34, 6, '#FCD34D')}${twinkle(30, 110, 5, '#F9A8D4', 'ks-d2')}`
  };

  /* Check-in steps — one small scene per step */
  const STEPS = {
    skin: () => `${stage('#FCE7F3')}
      <g class="ks-bob">${kumi(100, 92, 1.2, 'smile')}</g>
      ${['<circle class="ks-drift" cx="160" cy="62" r="7" fill="#E0F2FE" stroke="#7DD3FC" stroke-width="2"/>', '<circle class="ks-drift ks-d2" cx="170" cy="92" r="5" fill="#E0F2FE" stroke="#7DD3FC" stroke-width="2"/>', '<circle class="ks-drift ks-d3" cx="34" cy="84" r="6" fill="#E0F2FE" stroke="#7DD3FC" stroke-width="2"/>'].join('')}
      ${twinkle(40, 36, 8, '#FCD34D')}${twinkle(160, 26, 6, '#F9A8D4', 'ks-d2')}`,
    mind: () => `${stage('#EDE9FE')}
      <g class="ks-bob"><g fill="#C4B5FD"><circle cx="118" cy="40" r="16"/><circle cx="138" cy="30" r="20"/><circle cx="160" cy="40" r="15"/><rect x="102" y="32" width="72" height="24" rx="12"/></g>
        <g fill="#fff"><circle cx="118" cy="40" r="13.5"/><circle cx="138" cy="30" r="17.5"/><circle cx="160" cy="40" r="12.5"/><rect x="104.5" y="34.5" width="67" height="19" rx="9.5"/></g>
        ${beat(138, 40, 1.2, '#FB7185')}</g>
      <circle cx="96" cy="66" r="4" fill="#fff" stroke="#C4B5FD" stroke-width="2"/><circle cx="88" cy="76" r="3" fill="#fff" stroke="#C4B5FD" stroke-width="2"/>
      ${kumi(64, 108, 0.95, 'calm')}
      ${twinkle(176, 96, 6, '#FCD34D')}${twinkle(26, 44, 5, '#F9A8D4', 'ks-d2')}`,
    day: () => `${stage('#E0F2FE')}
      <g class="ks-sway"><circle cx="70" cy="62" r="28" fill="#FDE68A"/><circle cx="84" cy="50" r="24" fill="#E0F2FE"/></g>
      <g class="ks-bob">${kumi(118, 106, 1, 'calm')}<path d="M92 76 q26 -26 52 0 q-4 -4 -14 -4 l-12 -16 l-12 16 q-10 0 -14 4z" fill="#A78BFA"/><circle cx="118" cy="54" r="5" fill="#fff"/></g>
      <g font-weight="800" fill="#38BDF8"><text class="ks-drift" x="152" y="76" font-size="16">z</text><text class="ks-drift ks-d2" x="164" y="58" font-size="12">z</text><text class="ks-drift ks-d3" x="174" y="42" font-size="10">z</text></g>
      ${twinkle(30, 34, 6, '#FCD34D')}${twinkle(40, 118, 5, '#F9A8D4', 'ks-d2')}`,
    patterns: () => SCENES.patterns(),
    reflect: () => `${stage('#FCE7F3')}
      <rect x="110" y="42" width="56" height="72" rx="9" fill="#fff" stroke="#F9A8D4" stroke-width="2.6"/>
      <path d="M120 60 h36 M120 74 h36 M120 88 h22" stroke="#FBCFE8" stroke-width="3.4" stroke-linecap="round"/>
      ${beat(152, 102, .8, '#FB7185')}
      <g class="ks-write"><g transform="rotate(30 174 66)"><rect x="168" y="38" width="11" height="42" rx="3" fill="#7DD3FC"/><rect x="168" y="34" width="11" height="8" rx="2" fill="#FDA4AF"/><path d="M168 80 h11 l-5.5 12 z" fill="#FDE68A"/></g></g>
      <g class="ks-bob">${kumi(66, 104, 1.05, 'happy')}</g>
      ${twinkle(32, 36, 6, '#FCD34D')}`
  };

  /* ════════════════════════════════════════════════════════════
     LOGO — a simple white heart on a pink rounded square.
     Same drawing as the header logo in index.html / app.html,
     icons/logo.svg and the loading screen (js/ks-splash.js).
     ════════════════════════════════════════════════════════════ */
  const LOGO_LINE = '#DB4F86', LOGO_HEART = '#FB6F92';
  const logoHeart = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -3 C-3 -8 -10 -6 -9 0 C-8 4 0 9 0 9 C0 9 8 4 9 0 C10 -6 3 -8 0 -3 Z" fill="${LOGO_HEART}" stroke="none"/>`;
  const LOGO_BODY = `<rect width="48" height="48" rx="13" fill="#FB8FB0"/><path transform="translate(24 24) scale(0.62) translate(-24 -24)" d="M24 38.4 C24 38.4 9 29.4 9 18.9 C9 13.4 13 9.9 17.6 9.9 C20.6 9.9 22.8 11.6 24 13.8 C25.2 11.6 27.4 9.9 30.4 9.9 C35 9.9 39 13.4 39 18.9 C39 29.4 24 38.4 24 38.4 Z" fill="#fff"/>`;

  // Sticker sheet (Premium welcome gift): drawn on a <canvas>, so it can be saved as a PNG.
  async function drawStickerSheet(canvas) {
    const W = 1240, H = 1754, ctx = canvas.getContext('2d');
    canvas.width = W; canvas.height = H;
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#FFF1F6'); g.addColorStop(0.5, '#F7F0FF'); g.addColorStop(1, '#EEF7FF');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const font = (px, w = 800) => `${w} ${px}px "Plus Jakarta Sans", system-ui, sans-serif`;
    ctx.textAlign = 'center'; ctx.fillStyle = '#9D2F5F';
    ctx.font = font(76); ctx.fillText('Kumi’s Sticker Sheet', W / 2, 150);
    ctx.font = font(32, 600); ctx.fillStyle = '#B4668A'; ctx.fillText('Cut them out · stick them on your mirror, notebook or phone case', W / 2, 205);
    const toImg = svgStr => new Promise(res => { const img = new Image(); img.onload = () => res(img); img.onerror = () => res(null);
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr.replace('<svg ', '<svg width="400" height="320" ')); });
    const stickers = [['happy', 'You glow!', '#FFE4EC', { wave: true }], ['smile', 'Hands off, heart on', '#E0F2FE', {}], ['calm', 'Sleep is skincare', '#EDE9FE', {}],
      ['wink', 'You’re not alone', '#FEF3C7', {}], ['wow', 'Be kind to you', '#DCFCE7', {}], ['happy', 'Brave today', '#FCE7F3', {}]];
    const cols = 2, cw = 500, ch = 440, gx = (W - cols * cw) / 3, top = 270;
    for (let i = 0; i < stickers.length; i++) {
      const [mood, words, tint, opt] = stickers[i], c = i % cols, r = Math.floor(i / cols);
      const x = gx + c * (cw + gx), y = top + r * (ch + 40);
      ctx.save();
      ctx.setLineDash([14, 12]); ctx.lineWidth = 4; ctx.strokeStyle = '#E9B8CC';
      ctx.beginPath(); ctx.roundRect(x - 10, y - 10, cw + 20, ch + 20, 70); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(x, y, cw, ch, 60); ctx.fill();
      ctx.fillStyle = tint; ctx.beginPath(); ctx.arc(x + cw / 2, y + 170, 140, 0, 7); ctx.fill();
      const img = await toImg(svg('0 0 200 160', '', kumi(100, 92, 1.45, mood, opt) + heart(160, 40, 1.2, '#FB7185') + sparkle(40, 38, 8, '#FCD34D')));
      if (img) ctx.drawImage(img, x + cw / 2 - 200, y + 10, 400, 320);
      ctx.fillStyle = '#9D2F5F'; ctx.font = font(44); ctx.fillText(words, x + cw / 2, y + ch - 50);
      ctx.restore();
    }
    ctx.fillStyle = '#C08AA3'; ctx.font = font(26, 700); ctx.fillText('A welcome gift from KindSkin Premium 💗', W / 2, H - 60);
    return canvas;
  }

  const Art = {
    kumi,
    kindie: kumi,   // older name

    /* The KindSkin logo (girl outline with little heart "pimples") */
    logo(cls = 'h-6 w-6') { return svg('0 0 48 48', cls, LOGO_BODY); },
    drawStickerSheet,

    /* Any named scene: welcome · done · thinking · scenarios · report · patterns · lessons · about · care · reminders · extras */
    scene(name, cls = 'h-32 w-40') { return svg('0 0 200 160', cls, (SCENES[name] || SCENES.welcome)()); },

    /* Check-in steps: skin · mind · day · patterns · reflect */
    step(id, cls = 'h-16 w-20') { return svg('0 0 200 160', cls, (STEPS[id] || STEPS.skin)()); },

    welcome(cls = 'h-40 w-44') { return this.scene('welcome', cls); },
    done(cls = 'h-32 w-40') { return this.scene('done', cls); },
    thinking(cls = 'h-24 w-28') { return this.scene('thinking', cls); },
    scenarios(cls = 'h-36 w-52') { return this.scene('scenarios', cls); },
    report(cls = 'h-28 w-36') { return this.scene('report', cls); },

    /* Sky — the chat buddy: a soft, puffy little cloud with rosy cheeks.
       mood: 'happy' · 'listen' (head tilt) · 'calm' (eyes closed) · 'wave' · 'think'
       Solid colours only: SVG gradients break when an identical copy sits inside a hidden element. */
    sky(cls = 'h-10 w-10', mood = 'happy') {
      // The cloud is drawn twice: a blue outline layer, then the soft white-blue fill on top.
      const puffs = (grow, fill) => `<g fill="${fill}">
          <circle cx="36" cy="58" r="${22 + grow}"/><circle cx="60" cy="42" r="${27 + grow}"/><circle cx="86" cy="55" r="${21 + grow}"/>
          <circle cx="98" cy="74" r="${14 + grow}"/><circle cx="22" cy="76" r="${14 + grow}"/>
          <rect x="${20 - grow}" y="${60 - grow}" width="${80 + grow * 2}" height="${32 + grow * 2}" rx="${16 + grow}"/></g>`;
      const eyes = mood === 'calm'
        ? `<path d="M42 66 q6 5 12 0 M66 66 q6 5 12 0" stroke="${INK}" stroke-width="3" fill="none" stroke-linecap="round"/>`
        : `<g class="ks-blink"><ellipse cx="48" cy="64" rx="5.6" ry="6.8" fill="${INK}"/><ellipse cx="72" cy="64" rx="5.6" ry="6.8" fill="${INK}"/>
           <circle cx="50.2" cy="61" r="2.2" fill="#fff"/><circle cx="74.2" cy="61" r="2.2" fill="#fff"/>
           <circle cx="46.2" cy="67.2" r="1" fill="#fff"/><circle cx="70.2" cy="67.2" r="1" fill="#fff"/></g>`;
      const mouth = mood === 'listen'
        ? `<ellipse cx="60" cy="76" rx="3.2" ry="3.6" fill="#FB7185"/>`
        : `<path d="M53 74 q7 7 14 0" stroke="${INK}" stroke-width="2.8" fill="#FDA4AF" stroke-linecap="round" stroke-linejoin="round"/>`;
      const rightArm = mood === 'wave'
        ? `<g class="ks-wave"><circle cx="110" cy="56" r="8.5" fill="#7DD3FC"/><circle cx="110" cy="56" r="6.5" fill="#F0F9FF"/></g>`
        : `<circle cx="108" cy="86" r="7.5" fill="#7DD3FC"/><circle cx="108" cy="86" r="5.5" fill="#F0F9FF"/>`;
      const extra = mood === 'think'
        ? `<circle cx="98" cy="20" r="3.4" fill="#BAE6FD"/><circle cx="108" cy="10" r="5" fill="#BAE6FD"/>`
        : mood === 'calm' ? `<path d="M90 18 q4 -4 8 0 q4 4 8 0" stroke="#7DD3FC" stroke-width="2.2" fill="none" stroke-linecap="round"/>` : '';
      return svg('0 0 120 112', cls, `
        <ellipse cx="60" cy="106" rx="30" ry="3.6" fill="#BAE6FD" opacity=".55"/>
        <g${mood === 'listen' ? ' transform="rotate(-6 60 64)"' : ''}>
          <circle cx="12" cy="86" r="7.5" fill="#7DD3FC"/><circle cx="12" cy="86" r="5.5" fill="#F0F9FF"/>
          ${rightArm}
          ${puffs(2.5, '#7DD3FC')}
          ${puffs(0, '#F0F9FF')}
          <ellipse cx="50" cy="30" rx="11" ry="5.5" fill="#fff" transform="rotate(-22 50 30)"/>
          <circle cx="32" cy="48" r="3" fill="#fff"/>
          <path d="M30 90 q30 8 60 0" stroke="#BAE6FD" stroke-width="3" fill="none" stroke-linecap="round"/>
          ${eyes}
          ${mouth}
          <ellipse cx="37" cy="74" rx="6.4" ry="3.8" fill="#F9A8D4" opacity=".9"/><ellipse cx="83" cy="74" rx="6.4" ry="3.8" fill="#F9A8D4" opacity=".9"/>
          ${heart(84, 22, 0.75, '#FB7185')}
          ${sparkle(24, 30, 4.5, '#FCD34D')}
        </g>
        ${extra}`);
    },

    /* Empty report — a calendar with a little plant growing */
    emptyReport(cls = 'h-32 w-40') {
      const dots = [[70, 76, '#BAE6FD'], [88, 76, '#FECDD3'], [106, 76, '#E0F2FE'], [124, 76, '#FCE7F3'],
                    [70, 94, '#FCE7F3'], [88, 94, '#BAE6FD'], [106, 94, '#FDA4AF'], [124, 94, '#E0F2FE'],
                    [70, 112, '#E0F2FE'], [88, 112, '#FCE7F3']]
        .map(([x, y, c]) => `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" rx="4" fill="${c}"/>`).join('');
      return svg('0 0 200 160', cls, `
        <circle cx="100" cy="84" r="64" fill="#FCE7F3"/>
        <rect x="50" y="40" width="96" height="90" rx="14" fill="#fff" stroke="#F9A8D4" stroke-width="3"/>
        <path d="M50 54 a14 14 0 0 1 14 -14 h68 a14 14 0 0 1 14 14 v8 h-96 z" fill="#F9A8D4"/>
        <rect x="72" y="32" width="6" height="16" rx="3" fill="${INK}"/><rect x="118" y="32" width="6" height="16" rx="3" fill="${INK}"/>
        ${dots}
        <g class="ks-bob">${kumi(170, 128, 0.55, 'smile')}</g>
        ${twinkle(36, 44, 6, '#FCD34D')}`);
    },

    /* Empty history — a notebook and pencil */
    emptyNotes(cls = 'h-24 w-28') {
      return svg('0 0 160 120', cls, `
        <circle cx="80" cy="62" r="50" fill="#FCE7F3"/>
        <rect x="44" y="22" width="64" height="82" rx="10" fill="#fff" stroke="#F9A8D4" stroke-width="3"/>
        <path d="M56 44 h40 M56 58 h40 M56 72 h26" stroke="#FBCFE8" stroke-width="4" stroke-linecap="round"/>
        ${heart(92, 86, 0.8, '#FB7185')}
        <g transform="rotate(32 120 64)">
          <rect x="114" y="34" width="12" height="46" rx="3" fill="#7DD3FC"/>
          <rect x="114" y="30" width="12" height="8" rx="2" fill="#FDA4AF"/>
          <path d="M114 80 h12 l-6 13 z" fill="#FDE68A"/><path d="M118 89 h4 l-2 4 z" fill="${INK}"/>
        </g>
        ${twinkle(30, 30, 5, '#FCD34D')}`);
    },

    /* Acne types — a close-up circle of skin for each type.
       Drawn softly on purpose: clear enough to recognise, never gross. */
    acneType(id, cls = 'h-12 w-12') {
      const SKIN = '#FAD7C0', PORE = '#F3C3A6';
      const base = `<circle cx="32" cy="32" r="29" fill="${SKIN}"/><circle cx="32" cy="32" r="29" fill="none" stroke="#F5BFA0" stroke-width="2"/>
        <path d="M14 20 q4 -6 10 -8" stroke="#FFF1E8" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`;
      const bump = (x, y, r, halo, body, center) =>
        `<circle cx="${x}" cy="${y}" r="${r * 1.6}" fill="${halo}" opacity=".55"/>` +
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${body}"/>` +
        (center ? `<circle cx="${x}" cy="${y}" r="${r * 0.48}" fill="${center}" stroke="#FDE68A" stroke-width="1"/>` : '') +
        `<circle cx="${x - r * 0.35}" cy="${y - r * 0.4}" r="${Math.max(1, r * 0.22)}" fill="#fff" opacity=".7"/>`;
      const types = {
        comedonal: `
          <circle cx="22" cy="25" r="4.6" fill="${PORE}"/><circle cx="22" cy="25" r="2.8" fill="#6B4F3F"/>
          <circle cx="41" cy="40" r="4" fill="${PORE}"/><circle cx="41" cy="40" r="2.4" fill="#6B4F3F"/>
          <circle cx="39" cy="24" r="5.2" fill="#FFF7ED" stroke="${PORE}" stroke-width="1.5"/><circle cx="37.6" cy="22.4" r="1.3" fill="#fff"/>
          <circle cx="23" cy="41" r="4.4" fill="#FFF7ED" stroke="${PORE}" stroke-width="1.5"/><circle cx="21.8" cy="39.6" r="1.1" fill="#fff"/>`,
        inflammatory: `
          ${bump(21, 26, 5.5, '#FECACA', '#F87171')}
          ${bump(42, 41, 5, '#FECACA', '#F87171')}
          ${bump(41, 22, 6, '#FECACA', '#FB7185', '#FEF9C3')}
          ${bump(24, 43, 3, '#FECACA', '#FCA5A5')}`,
        severe: `
          <circle cx="33" cy="34" r="19" fill="#FCA5A5" opacity=".35"/>
          <circle cx="33" cy="34" r="13" fill="#F87171" opacity=".75"/>
          <circle cx="33" cy="35" r="7" fill="#BE185D" opacity=".45"/>
          <path d="M24 28 q6 -7 15 -4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".6"/>
          ${bump(17, 19, 3.6, '#FECACA', '#F87171')}`
      };
      return svg('0 0 64 64', cls, base + (types[id] || ''));
    }
  };

  root.KindSkinArt = Art;
})(typeof globalThis !== 'undefined' ? globalThis : this);
