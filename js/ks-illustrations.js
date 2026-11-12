/* ════════════════════════════════════════════════════════════
   KindSkin · Illustrations                     js/ks-illustrations.js
   ────────────────────────────────────────────────────────────
   Hand-drawn style pictures made of SVG (shapes written as code),
   so there are no image files to download or break.

   Each function returns an <svg> string. Pass Tailwind classes to
   size it, e.g. KindSkinArt.sky('h-10 w-10').

   Characters:
     • Sky  — the Vent chat's cloud friend
     • Kindie — KindSkin's mascot. The soft spots on its face are on
       purpose: acne is shown as something normal, not something to hide.

   Palette matches the app: blush pinks, sky blues, warm yellow.
   ════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  const INK = '#334155';                       // soft charcoal for faces
  const svg = (viewBox, cls, body) =>
    `<svg viewBox="${viewBox}" class="${cls}" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;

  // Small reusable pieces
  const sparkle = (x, y, s, fill) =>
    `<path d="M${x} ${y - s} L${x + s * 0.3} ${y - s * 0.3} L${x + s} ${y} L${x + s * 0.3} ${y + s * 0.3} L${x} ${y + s} L${x - s * 0.3} ${y + s * 0.3} L${x - s} ${y} L${x - s * 0.3} ${y - s * 0.3} Z" fill="${fill}"/>`;
  const heart = (x, y, s, fill) =>
    `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -3 C-3 -8 -10 -6 -9 0 C-8 4 0 9 0 9 C0 9 8 4 9 0 C10 -6 3 -8 0 -3 Z" fill="${fill}"/>`;
  const happyEyes = (lx, rx, y) =>
    `<path d="M${lx - 5} ${y} q5 -6 10 0 M${rx - 5} ${y} q5 -6 10 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  const openEyes = (lx, rx, y, r = 4.5) =>
    `<ellipse cx="${lx}" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="${INK}"/><ellipse cx="${rx}" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="${INK}"/>` +
    `<circle cx="${lx + 1.5}" cy="${y - 2}" r="${r / 3}" fill="#fff"/><circle cx="${rx + 1.5}" cy="${y - 2}" r="${r / 3}" fill="#fff"/>`;
  const cheeks = (lx, rx, y) =>
    `<ellipse cx="${lx}" cy="${y}" rx="7" ry="4" fill="#FB7185" opacity=".35"/><ellipse cx="${rx}" cy="${y}" rx="7" ry="4" fill="#FB7185" opacity=".35"/>`;
  const smile = (x, y, w = 12) =>
    `<path d="M${x - w / 2} ${y} q${w / 2} ${w / 2} ${w} 0" stroke="${INK}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;

  // Kindie's body (a soft blob), centred on cx, from top to bottom
  const blob = (cx, top, bottom, w, fill) => {
    const h = bottom - top, mid = top + h * 0.55;
    return `<path d="M${cx} ${top} C${cx + w * 0.68} ${top} ${cx + w} ${top + h * 0.27} ${cx + w * 0.96} ${mid} C${cx + w * 0.92} ${bottom - h * 0.12} ${cx + w * 0.56} ${bottom} ${cx} ${bottom} C${cx - w * 0.56} ${bottom} ${cx - w * 0.92} ${bottom - h * 0.12} ${cx - w * 0.96} ${mid} C${cx - w} ${top + h * 0.27} ${cx - w * 0.68} ${top} ${cx} ${top} Z" fill="${fill}"/>`;
  };

  const Art = {
    /* Sky — the Vent chat's cloud friend */
    sky(cls = 'h-10 w-10') {
      // Solid colours only: SVG gradients break when an identical copy sits inside a hidden element.
      return svg('0 0 120 100', cls, `
        <g fill="#7DD3FC">
          <circle cx="38" cy="58" r="23.5"/><circle cx="62" cy="42" r="29.5"/><circle cx="88" cy="58" r="21.5"/>
          <rect x="26.5" y="48.5" width="73" height="35" rx="17.5"/>
        </g>
        <g fill="#E0F2FE"><circle cx="38" cy="58" r="21"/><circle cx="62" cy="42" r="27"/><circle cx="88" cy="58" r="19"/><rect x="29" y="51" width="68" height="30" rx="15"/></g>
        <ellipse cx="54" cy="30" rx="12" ry="6" fill="#F0F9FF" transform="rotate(-20 54 30)"/>
        ${happyEyes(55, 73, 58)}
        ${smile(64, 66, 10)}
        <ellipse cx="46" cy="65" rx="5" ry="3" fill="#F9A8D4" opacity=".8"/><ellipse cx="82" cy="65" rx="5" ry="3" fill="#F9A8D4" opacity=".8"/>
        ${heart(98, 24, 0.9, '#FB7185')}`);
    },

    /* Welcome — Kindie waving and holding a heart */
    welcome(cls = 'h-40 w-44') {
      return svg('0 0 200 170', cls, `
        <circle cx="100" cy="92" r="72" fill="#FCE7F3"/>
        <path d="M24 156 q12 -34 40 -36 q-6 28 -40 36z" fill="#BAE6FD"/>
        <path d="M178 156 q-10 -30 -36 -32 q4 26 36 32z" fill="#FBCFE8"/>
        ${sparkle(164, 34, 9, '#FCD34D')}${sparkle(34, 50, 6, '#7DD3FC')}${sparkle(150, 64, 4, '#F9A8D4')}
        <path d="M58 114 q-18 -6 -20 -26" stroke="#FECDD3" stroke-width="11" stroke-linecap="round" fill="none"/>
        <path d="M142 114 q16 2 20 -14" stroke="#FECDD3" stroke-width="11" stroke-linecap="round" fill="none"/>
        ${blob(100, 46, 152, 50, '#FECDD3')}
        <ellipse cx="100" cy="124" rx="30" ry="20" fill="#FFE4E6"/>
        <circle cx="80" cy="80" r="3" fill="#FDA4AF"/><circle cx="121" cy="77" r="2.6" fill="#FDA4AF"/><circle cx="115" cy="85" r="2" fill="#FDA4AF"/>
        ${openEyes(88, 112, 96)}
        ${cheeks(76, 124, 107)}
        ${smile(100, 108, 12)}
        <ellipse cx="86" cy="153" rx="11" ry="5" fill="#FDA4AF"/><ellipse cx="114" cy="153" rx="11" ry="5" fill="#FDA4AF"/>
        ${heart(166, 90, 1.1, '#FB7185')}`);
    },

    /* Done — Kindie celebrating a finished check-in */
    done(cls = 'h-32 w-40') {
      const confetti = [[30, 40, '#F9A8D4', 20], [52, 22, '#7DD3FC', -30], [150, 26, '#FCD34D', 40], [172, 56, '#F9A8D4', -15], [40, 84, '#FCD34D', 60], [166, 96, '#7DD3FC', 25]]
        .map(([x, y, c, r]) => `<rect x="${x}" y="${y}" width="9" height="5" rx="2" fill="${c}" transform="rotate(${r} ${x} ${y})"/>`).join('');
      return svg('0 0 200 160', cls, `
        <circle cx="100" cy="88" r="62" fill="#E0F2FE"/>
        ${confetti}${sparkle(124, 20, 6, '#FCD34D')}<circle cx="70" cy="30" r="3" fill="#FB7185"/><circle cx="140" cy="128" r="3" fill="#F9A8D4"/>
        <path d="M60 100 q-18 -14 -16 -36" stroke="#FECDD3" stroke-width="11" stroke-linecap="round" fill="none"/>
        <path d="M140 100 q18 -14 16 -36" stroke="#FECDD3" stroke-width="11" stroke-linecap="round" fill="none"/>
        ${blob(100, 46, 146, 46, '#FECDD3')}
        <circle cx="82" cy="76" r="2.6" fill="#FDA4AF"/><circle cx="118" cy="74" r="2.2" fill="#FDA4AF"/>
        ${happyEyes(89, 111, 90)}
        ${cheeks(78, 122, 100)}
        <path d="M90 101 q10 13 20 0 z" fill="${INK}"/><path d="M95 106 q5 4 10 0" fill="#FB7185"/>
        <ellipse cx="88" cy="147" rx="10" ry="5" fill="#FDA4AF"/><ellipse cx="112" cy="147" rx="10" ry="5" fill="#FDA4AF"/>
        <circle cx="156" cy="40" r="15" fill="#0EA5E9"/><path d="M149 40 l5 5 l9 -10" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`);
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
        <path d="M150 132 h30 l-4 20 h-22 z" fill="#FDA4AF"/>
        <path d="M165 132 v-18" stroke="#34D399" stroke-width="3" stroke-linecap="round"/>
        <path d="M165 118 q-14 -2 -16 -14 q14 0 16 14z" fill="#6EE7B7"/><path d="M165 113 q12 -4 16 -16 q-14 2 -16 16z" fill="#A7F3D0"/>
        ${sparkle(36, 44, 6, '#FCD34D')}`);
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
        ${sparkle(30, 30, 5, '#FCD34D')}`);
    },

    /* Scenarios — two friends talking it through */
    scenarios(cls = 'h-36 w-52') {
      return svg('0 0 220 150', cls, `
        <circle cx="110" cy="86" r="62" fill="#FEF3C7"/>
        <rect x="18" y="16" width="62" height="34" rx="16" fill="#fff" stroke="#F9A8D4" stroke-width="2.5"/>
        <path d="M44 49 l6 10 l6 -10" fill="#fff" stroke="#F9A8D4" stroke-width="2.5" stroke-linejoin="round"/><rect x="42" y="46" width="16" height="5" fill="#fff"/>
        <circle cx="37" cy="33" r="3.5" fill="#F9A8D4"/><circle cx="49" cy="33" r="3.5" fill="#F9A8D4"/><circle cx="61" cy="33" r="3.5" fill="#F9A8D4"/>
        <rect x="140" y="22" width="60" height="34" rx="16" fill="#fff" stroke="#7DD3FC" stroke-width="2.5"/>
        <path d="M160 55 l6 10 l6 -10" fill="#fff" stroke="#7DD3FC" stroke-width="2.5" stroke-linejoin="round"/><rect x="158" y="52" width="16" height="5" fill="#fff"/>
        ${heart(170, 38, 1, '#FB7185')}
        ${blob(76, 70, 138, 33, '#FECDD3')}
        <circle cx="64" cy="92" r="2.2" fill="#FDA4AF"/>
        ${openEyes(68, 84, 101, 3.6)}${smile(76, 112, 10)}
        <ellipse cx="60" cy="110" rx="5" ry="3" fill="#FB7185" opacity=".35"/><ellipse cx="92" cy="110" rx="5" ry="3" fill="#FB7185" opacity=".35"/>
        ${blob(148, 76, 138, 30, '#BAE6FD')}
        ${happyEyes(141, 156, 104)}${smile(148, 113, 10)}
        <ellipse cx="134" cy="112" rx="5" ry="3" fill="#F9A8D4" opacity=".6"/><ellipse cx="163" cy="112" rx="5" ry="3" fill="#F9A8D4" opacity=".6"/>
        ${sparkle(112, 30, 6, '#FCD34D')}`);
    },

    /* Acne types — a close-up circle of skin for each type.
       Drawn softly on purpose: clear enough to recognise, never gross. */
    acneType(id, cls = 'h-12 w-12') {
      const SKIN = '#FAD7C0', PORE = '#F3C3A6';
      const base = `<circle cx="32" cy="32" r="29" fill="${SKIN}"/><circle cx="32" cy="32" r="29" fill="none" stroke="#F5BFA0" stroke-width="2"/>
        <path d="M14 20 q4 -6 10 -8" stroke="#FFF1E8" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>`;
      // a raised bump with a soft halo, a coloured body and a small shine
      const bump = (x, y, r, halo, body, center) =>
        `<circle cx="${x}" cy="${y}" r="${r * 1.6}" fill="${halo}" opacity=".55"/>` +
        `<circle cx="${x}" cy="${y}" r="${r}" fill="${body}"/>` +
        (center ? `<circle cx="${x}" cy="${y}" r="${r * 0.48}" fill="${center}" stroke="#FDE68A" stroke-width="1"/>` : '') +
        `<circle cx="${x - r * 0.35}" cy="${y - r * 0.4}" r="${Math.max(1, r * 0.22)}" fill="#fff" opacity=".7"/>`;

      const types = {
        // Blackheads (open, dark) + whiteheads (closed, pale)
        comedonal: `
          <circle cx="22" cy="25" r="4.6" fill="${PORE}"/><circle cx="22" cy="25" r="2.8" fill="#6B4F3F"/>
          <circle cx="41" cy="40" r="4" fill="${PORE}"/><circle cx="41" cy="40" r="2.4" fill="#6B4F3F"/>
          <circle cx="39" cy="24" r="5.2" fill="#FFF7ED" stroke="${PORE}" stroke-width="1.5"/><circle cx="37.6" cy="22.4" r="1.3" fill="#fff"/>
          <circle cx="23" cy="41" r="4.4" fill="#FFF7ED" stroke="${PORE}" stroke-width="1.5"/><circle cx="21.8" cy="39.6" r="1.1" fill="#fff"/>`,
        // Papules (red bumps) + a pustule (pale centre)
        inflammatory: `
          ${bump(21, 26, 5.5, '#FECACA', '#F87171')}
          ${bump(42, 41, 5, '#FECACA', '#F87171')}
          ${bump(41, 22, 6, '#FECACA', '#FB7185', '#FEF9C3')}
          ${bump(24, 43, 3, '#FECACA', '#FCA5A5')}`,
        // Nodule / cyst: a larger, deeper swelling under the surface
        severe: `
          <circle cx="33" cy="34" r="19" fill="#FCA5A5" opacity=".35"/>
          <circle cx="33" cy="34" r="13" fill="#F87171" opacity=".75"/>
          <circle cx="33" cy="35" r="7" fill="#BE185D" opacity=".45"/>
          <path d="M24 28 q6 -7 15 -4" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".6"/>
          ${bump(17, 19, 3.6, '#FECACA', '#F87171')}`
      };
      return svg('0 0 64 64', cls, base + (types[id] || ''));
    },

    /* Check-in steps — one small moving scene per step.
       The ks-* classes (bob, twinkle, beat, sway, drift, scan, write) are animations
       defined in app.html. Moving parts are wrapped in <g> so the animation doesn't
       replace a shape's own position. */
    step(id, cls = 'h-16 w-20') {
      const bubble = (x, y, r, d = '') => `<circle class="ks-drift ${d}" cx="${x}" cy="${y}" r="${r}" fill="#E0F2FE" stroke="#7DD3FC" stroke-width="1.5"/>`;
      const twinkle = (x, y, s, fill, d = '') => `<g class="ks-twinkle ${d}">${sparkle(x, y, s, fill)}</g>`;
      const scenes = {
        // Skin: Kindie bobbing with soap bubbles floating up
        skin: `
          <circle cx="60" cy="54" r="40" fill="#FCE7F3"/>
          <g class="ks-bob">
            ${blob(60, 26, 88, 30, '#FECDD3')}
            <circle cx="48" cy="46" r="2.2" fill="#FDA4AF"/><circle cx="73" cy="44" r="1.8" fill="#FDA4AF"/>
            ${happyEyes(52, 68, 58)}${cheeks(44, 76, 66)}${smile(60, 66, 9)}
          </g>
          ${bubble(94, 44, 5)}${bubble(101, 62, 3.5, 'ks-d2')}${bubble(20, 54, 4, 'ks-d3')}
          ${twinkle(26, 24, 6, '#FCD34D')}${twinkle(96, 18, 4.5, '#F9A8D4', 'ks-d2')}`,
        // Mind: a thought cloud with a beating heart
        mind: `
          <circle cx="60" cy="54" r="40" fill="#EDE9FE"/>
          <g class="ks-bob">
            <g fill="#C4B5FD"><circle cx="54" cy="30" r="13"/><circle cx="70" cy="22" r="16"/><circle cx="86" cy="30" r="12"/><rect x="41" y="24" width="57" height="19" rx="9.5"/></g>
            <g fill="#fff"><circle cx="54" cy="30" r="11"/><circle cx="70" cy="22" r="14"/><circle cx="86" cy="30" r="10"/><rect x="43" y="26" width="53" height="15" rx="7.5"/></g>
            <g class="ks-beat">${heart(70, 30, 1, '#FB7185')}</g>
          </g>
          <circle cx="47" cy="52" r="3.4" fill="#fff" stroke="#C4B5FD" stroke-width="1.5"/><circle cx="41" cy="60" r="2.4" fill="#fff" stroke="#C4B5FD" stroke-width="1.5"/>
          ${blob(32, 64, 96, 18, '#FECDD3')}
          ${openEyes(27, 38, 79, 2.4)}${smile(32.5, 86, 6)}
          ${twinkle(102, 62, 5, '#FCD34D')}${twinkle(16, 30, 4, '#F9A8D4', 'ks-d2')}`,
        // Day: a sleepy moon rocking, with z's floating away
        day: `
          <circle cx="60" cy="54" r="40" fill="#E0F2FE"/>
          <g class="ks-sway">
            <circle cx="54" cy="54" r="22" fill="#FDE68A"/><circle cx="65" cy="45" r="19" fill="#E0F2FE"/>
            <path d="M37 57 q4 3 8 0" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
            <ellipse cx="44" cy="65" rx="4" ry="2.4" fill="#FB7185" opacity=".35"/>
          </g>
          <g font-weight="800" fill="#38BDF8">
            <text class="ks-drift" x="76" y="66" font-size="14">z</text>
            <text class="ks-drift ks-d2" x="86" y="52" font-size="11">z</text>
            <text class="ks-drift ks-d3" x="95" y="40" font-size="9">z</text>
          </g>
          ${twinkle(24, 26, 5, '#FCD34D')}${twinkle(100, 76, 4, '#F9A8D4', 'ks-d2')}${twinkle(82, 20, 3.5, '#FCD34D', 'ks-d3')}`,
        // Patterns: a magnifying glass scanning a little chart
        patterns: `
          <circle cx="60" cy="54" r="40" fill="#FEF3C7"/>
          <rect x="22" y="28" width="64" height="52" rx="10" fill="#fff" stroke="#FDE68A" stroke-width="2.5"/>
          <rect x="32" y="58" width="8" height="14" rx="3" fill="#FBCFE8"/><rect x="44" y="50" width="8" height="22" rx="3" fill="#F9A8D4"/>
          <rect x="56" y="54" width="8" height="18" rx="3" fill="#BAE6FD"/><rect x="68" y="44" width="8" height="28" rx="3" fill="#7DD3FC"/>
          <path d="M34 50 L48 42 L60 46 L72 36" stroke="#FB7185" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          <g class="ks-scan">
            <circle cx="84" cy="58" r="13" fill="#fff" fill-opacity=".55" stroke="${INK}" stroke-width="4"/>
            <path d="M80 52 q3 -3 7 -2" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
            <path d="M93 67 L104 78" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
          </g>
          ${twinkle(20, 20, 6, '#FCD34D')}${twinkle(104, 28, 4, '#F9A8D4', 'ks-d2')}`,
        // Save: a notebook with a pencil writing and a beating heart
        reflect: `
          <circle cx="60" cy="54" r="40" fill="#FCE7F3"/>
          <rect x="30" y="22" width="48" height="62" rx="8" fill="#fff" stroke="#F9A8D4" stroke-width="2.5"/>
          <path d="M40 38 h28 M40 50 h28 M40 62 h16" stroke="#FBCFE8" stroke-width="3" stroke-linecap="round"/>
          <g class="ks-beat">${heart(66, 72, 0.7, '#FB7185')}</g>
          <g class="ks-write"><g transform="rotate(32 92 50)">
            <rect x="87" y="22" width="10" height="38" rx="3" fill="#7DD3FC"/><rect x="87" y="19" width="10" height="7" rx="2" fill="#FDA4AF"/>
            <path d="M87 60 h10 l-5 11 z" fill="#FDE68A"/><path d="M90.5 67.5 h3 l-1.5 3.5 z" fill="${INK}"/>
          </g></g>
          ${twinkle(20, 28, 5, '#FCD34D')}${twinkle(102, 82, 4, '#7DD3FC', 'ks-d2')}`
      };
      return svg('0 0 120 100', cls, scenes[id] || scenes.skin);
    },

    /* Questionnaire — Kindie with a clipboard, wondering */
    thinking(cls = 'h-24 w-28') {
      const check = y => `<path d="M81 ${y} l3 3 l5 -6" stroke="#34D399" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M92 ${y} h6" stroke="#DDD6FE" stroke-width="2.4" stroke-linecap="round"/>`;
      return svg('0 0 140 110', cls, `
        <circle cx="70" cy="58" r="46" fill="#EDE9FE"/>
        <g class="ks-bob">
          ${blob(62, 34, 100, 30, '#FECDD3')}
          <circle cx="50" cy="52" r="2.4" fill="#FDA4AF"/><circle cx="74" cy="48" r="2" fill="#FDA4AF"/>
          ${openEyes(55, 71, 62, 3.4)}${cheeks(46, 78, 72)}
          <ellipse cx="63" cy="77" rx="3" ry="2.4" fill="${INK}"/>
          <rect x="76" y="62" width="26" height="32" rx="4" fill="#fff" stroke="#C4B5FD" stroke-width="2"/>
          <rect x="84" y="58" width="10" height="7" rx="2" fill="#A78BFA"/>
          ${check(73)}${check(83)}
        </g>
        <g class="ks-sway">
          <circle cx="106" cy="26" r="13" fill="#fff" stroke="#C4B5FD" stroke-width="2"/>
          <text x="106" y="32" text-anchor="middle" font-size="17" font-weight="800" fill="#8B5CF6">?</text>
        </g>
        <g class="ks-twinkle">${sparkle(22, 30, 6, '#FCD34D')}</g>
        <g class="ks-twinkle ks-d2">${sparkle(124, 74, 4, '#F9A8D4')}</g>`);
    },

    /* Report header — a gentle rising chart */
    report(cls = 'h-28 w-36') {
      return svg('0 0 180 140', cls, `
        <circle cx="96" cy="74" r="58" fill="#E0F2FE"/>
        <rect x="40" y="30" width="112" height="84" rx="16" fill="#fff" stroke="#BAE6FD" stroke-width="3"/>
        <rect x="58" y="78" width="14" height="22" rx="4" fill="#FECDD3"/>
        <rect x="80" y="64" width="14" height="36" rx="4" fill="#F9A8D4"/>
        <rect x="102" y="70" width="14" height="30" rx="4" fill="#BAE6FD"/>
        <rect x="124" y="52" width="14" height="48" rx="4" fill="#7DD3FC"/>
        <path d="M56 62 L86 48 L108 56 L136 38" stroke="#FB7185" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="136" cy="38" r="4.5" fill="#FB7185"/>
        ${sparkle(158, 26, 7, '#FCD34D')}${sparkle(30, 96, 5, '#F9A8D4')}`);
    }
  };

  root.KindSkinArt = Art;
})(typeof globalThis !== 'undefined' ? globalThis : this);
