/* ════════════════════════════════════════════════════════════
   KindSkin · Emoji → drawn icons                       js/ks-icons.js
   ────────────────────────────────────────────────────────────
   Emojis look different on every phone and can make a site feel
   generic — and too many little pictures make a page feel busy.
   So this file:
     • draws a small icon in KindSkin's colours only where it helps:
       the tabs at the top, places marked data-icons, and buttons that
       have nothing but an icon in them (like 💡 or the 👤 menu);
     • everywhere else simply leaves the emoji out (and hides a little
       box that only held an emoji).
   It works automatically, including text that appears later.
   Kumi's and Sky's drawings are pictures, not emojis, so they stay.

   • ICONS: the drawings (24×24, soft fill + coloured outline).
   • MAP:   which emoji becomes which icon.
   • An emoji that isn't in MAP becomes a small coloured dot, so
     nothing anyone typed is ever deleted.
   • Inside menus (<option>), tooltips and charts, where a drawing
     can't go, the emoji is simply left out.
   • Put data-keep-emoji on an element to leave its emojis alone.

   Load this right after js/ks-i18n.js at the top of <body>.
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const C = {
    pink: ['#DB2777', '#FCE7F3'], sky: ['#0284C7', '#E0F2FE'], violet: ['#7C3AED', '#EDE9FE'], amber: ['#D97706', '#FEF3C7'],
    green: ['#059669', '#D1FAE5'], rose: ['#E11D48', '#FFE4E6'], indigo: ['#4F46E5', '#E0E7FF'], slate: ['#475569', '#F1F5F9'],
    orange: ['#EA580C', '#FFEDD5'], teal: ['#0D9488', '#CCFBF1']
  };

  // name: [colour, drawing]. "F" in a drawing is replaced by the soft fill colour.
  const ICONS = {
    sparkle: ['amber', '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" fill="F"/><path d="M19 15.5l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z" fill="F"/>'],
    star: ['amber', '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" fill="F"/>'],
    bottle: ['sky', '<rect x="7" y="8" width="10" height="13" rx="3" fill="F"/><path d="M10 8V5h4v3M9 3h6M10 13.5h4"/>'],
    pencil: ['violet', '<path d="M4 20l1-4L15.5 5.5a2.1 2.1 0 013 3L8 19z" fill="F"/><path d="M13.5 7.5l3 3"/>'],
    note: ['violet', '<rect x="5" y="3" width="14" height="18" rx="3" fill="F"/><path d="M9 8h6M9 12h6M9 16h3"/>'],
    moon: ['indigo', '<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z" fill="F"/>'],
    sleep: ['indigo', '<path d="M17 15.5A7 7 0 018.5 6a7 7 0 108.5 9.5z" fill="F"/><path d="M15 3h4l-4 4h4"/>'],
    sun: ['amber', '<circle cx="12" cy="12" r="4.5" fill="F"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>'],
    partsun: ['sky', '<circle cx="9" cy="9" r="3.5" fill="#FEF3C7" stroke="#D97706"/><path d="M8 19h9a3.5 3.5 0 000-7 5 5 0 00-9.6 1.5A3 3 0 008 19z" fill="F"/>'],
    cloud: ['sky', '<path d="M7 18h10a4 4 0 00.5-8 6 6 0 00-11.3 2A3 3 0 007 18z" fill="F"/>'],
    rain: ['sky', '<path d="M7 15h10a4 4 0 00.5-8 6 6 0 00-11.3 2A3 3 0 007 15z" fill="F"/><path d="M9 18l-1 2.5M13 18l-1 2.5M17 18l-1 2.5"/>'],
    wind: ['teal', '<path d="M3 9h11a3 3 0 10-3-3M3 15h15a3 3 0 11-3 3M3 12h8"/>'],
    flower: ['pink', '<circle cx="12" cy="7" r="3.2" fill="F"/><circle cx="16.8" cy="10.5" r="3.2" fill="F"/><circle cx="15" cy="16" r="3.2" fill="F"/><circle cx="9" cy="16" r="3.2" fill="F"/><circle cx="7.2" cy="10.5" r="3.2" fill="F"/><circle cx="12" cy="11.8" r="2.2" fill="#FDE68A" stroke="#D97706"/>'],
    sprout: ['green', '<path d="M12 21v-9"/><path d="M12 12C12 7 8 5 4 5c0 4 3 7 8 7z" fill="F"/><path d="M12 14c0-4 3-6 8-6 0 4-3 6-8 6z" fill="F"/>'],
    leaf: ['orange', '<path d="M5 19C5 10 11 5 20 4c0 9-5 15-14 15z" fill="F"/><path d="M5 19l8-8"/>'],
    chart: ['green', '<rect x="4" y="12" width="4" height="8" rx="1.5" fill="F"/><rect x="10" y="7" width="4" height="13" rx="1.5" fill="F"/><rect x="16" y="4" width="4" height="16" rx="1.5" fill="F"/>'],
    trend: ['green', '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>'],
    heart: ['pink', '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0112 7.3 4.3 4.3 0 0119.5 10c0 5.4-7.5 10-7.5 10z" fill="F"/>'],
    heartViolet: ['violet', '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0112 7.3 4.3 4.3 0 0119.5 10c0 5.4-7.5 10-7.5 10z" fill="F"/>'],
    heartSky: ['sky', '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0112 7.3 4.3 4.3 0 0119.5 10c0 5.4-7.5 10-7.5 10z" fill="F"/>'],
    heartAmber: ['amber', '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0112 7.3 4.3 4.3 0 0119.5 10c0 5.4-7.5 10-7.5 10z" fill="F"/>'],
    lock: ['slate', '<rect x="5" y="10.5" width="14" height="10" rx="3" fill="F"/><path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5M12 14.5v2.5"/>'],
    bubbles: ['sky', '<circle cx="9" cy="14" r="5" fill="F"/><circle cx="17" cy="8" r="3" fill="F"/><circle cx="17.5" cy="16.5" r="2" fill="F"/>'],
    drop: ['sky', '<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z" fill="F"/>'],
    blood: ['rose', '<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z" fill="F"/>'],
    phone: ['slate', '<rect x="7" y="3" width="10" height="18" rx="3" fill="F"/><path d="M11 18h2"/>'],
    pill: ['rose', '<rect x="3.5" y="8.5" width="17" height="7" rx="3.5" fill="F" transform="rotate(-35 12 12)"/><path d="M9.6 8.6l4.8 6.8"/>'],
    flask: ['teal', '<path d="M10 3v6L5 18.5A1.8 1.8 0 006.6 21h10.8a1.8 1.8 0 001.6-2.5L14 9V3z" fill="F"/><path d="M9 3h6M7.5 15h9"/>'],
    doctor: ['teal', '<path d="M6 3v5a4 4 0 008 0V3"/><path d="M10 12v3a4 4 0 008 0v-1"/><circle cx="18" cy="12" r="2" fill="F"/>'],
    fire: ['orange', '<path d="M12 21a6 6 0 006-6c0-4-3-6-3-10-2 1-4 3-4 6-1-1-1.5-2-1.5-3C7 9.5 6 12 6 15a6 6 0 006 6z" fill="F"/>'],
    calendar: ['rose', '<rect x="4" y="5" width="16" height="15" rx="3" fill="F"/><path d="M4 10h16M9 3v4M15 3v4"/>'],
    clock: ['indigo', '<circle cx="12" cy="13" r="8" fill="F"/><path d="M12 9v4l3 2M10 2.5h4"/>'],
    party: ['pink', '<path d="M4 20l4-12 8 8z" fill="F"/><path d="M14 4l1 2M19 9l-2 1M18 4l-1.5 1.5M20 14h.01"/>'],
    chat: ['sky', '<path d="M4 6a3 3 0 013-3h10a3 3 0 013 3v7a3 3 0 01-3 3h-6l-5 4v-4a3 3 0 01-2-3z" fill="F"/>'],
    thought: ['violet', '<path d="M7 15a4 4 0 01-.5-8 5 5 0 019.5-1 4 4 0 011 8z" fill="F"/><circle cx="7" cy="18.5" r="1.6" fill="F"/><circle cx="4.5" cy="21" r="1" fill="F"/>'],
    happy: ['amber', '<circle cx="12" cy="12" r="9" fill="F"/><path d="M8.5 14a4 4 0 007 0M9 9.5v.5M15 9.5v.5"/>'],
    worried: ['indigo', '<circle cx="12" cy="12" r="9" fill="F"/><path d="M8.5 16a4.5 4.5 0 017 0M9 10v.5M15 10v.5"/>'],
    meh: ['slate', '<circle cx="12" cy="12" r="9" fill="F"/><path d="M9 15h6M9 10v.5M15 10v.5"/>'],
    angry: ['rose', '<circle cx="12" cy="12" r="9" fill="F"/><path d="M8.5 16a4.5 4.5 0 017 0M8 8.5l2.5 1.5M16 8.5l-2.5 1.5"/>'],
    calm: ['green', '<circle cx="12" cy="12" r="9" fill="F"/><path d="M8.5 14a4 4 0 007 0M8 10q1 1 2 0M14 10q1 1 2 0"/>'],
    hand: ['orange', '<path d="M7 12V6.5a1.5 1.5 0 013 0V11V4.5a1.5 1.5 0 013 0V11V6a1.5 1.5 0 013 0v8a7 7 0 01-7 7 6.5 6.5 0 01-5.5-3l-2-3.3a1.5 1.5 0 012.5-1.6L7 15z" fill="F"/>'],
    gift: ['pink', '<rect x="4" y="9" width="16" height="12" rx="2" fill="F"/><path d="M3 9h18M12 9v12M12 9c-2-4-6-4-6-1.5S10 9 12 9zM12 9c2-4 6-4 6-1.5S14 9 12 9z"/>'],
    mask: ['violet', '<path d="M4 5h16v6a8 8 0 01-16 0z" fill="F"/><path d="M8 10h2M14 10h2M9 15a4 4 0 006 0"/>'],
    user: ['slate', '<circle cx="12" cy="8" r="4" fill="F"/><path d="M4.5 21a7.5 7.5 0 0115 0z" fill="F"/>'],
    people: ['violet', '<circle cx="8.5" cy="8.5" r="3.2" fill="F"/><circle cx="16" cy="9.5" r="2.7" fill="F"/><path d="M2.5 20a6 6 0 0112 0zM13.5 20a5 5 0 018-4"/>'],
    bulb: ['amber', '<path d="M12 3a6 6 0 00-3.5 10.9c.4.3.5.7.5 1.1v2h5v-2c0-.4.2-.8.5-1.1A6 6 0 0012 3z" fill="F"/><path d="M10 20.5h4"/>'],
    backpack: ['orange', '<rect x="5" y="7" width="14" height="14" rx="4" fill="F"/><path d="M9 7V5a3 3 0 016 0v2M9 14h6v3H9z"/>'],
    book: ['indigo', '<path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5z" fill="F"/><path d="M4 20.5A2.5 2.5 0 016.5 18H20v3H6.5"/>'],
    mirror: ['sky', '<ellipse cx="12" cy="10" rx="6" ry="7.5" fill="F"/><path d="M12 17.5V21M8.5 21h7M9.5 7.5l2-2"/>'],
    bell: ['amber', '<path d="M6 16v-5a6 6 0 0112 0v5l1.5 2h-15z" fill="F"/><path d="M10 21h4"/>'],
    bandage: ['orange', '<rect x="2.5" y="8" width="19" height="8" rx="4" fill="F" transform="rotate(-45 12 12)"/><path d="M10.5 10.5h.01M13.5 13.5h.01M13.5 10.5h.01M10.5 13.5h.01"/>'],
    shield: ['teal', '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" fill="F"/><path d="M9 12l2 2 4-4"/>'],
    shirt: ['sky', '<path d="M8 3L3 6l2 4 2-1v12h10V9l2 1 2-4-5-3a4 4 0 01-8 0z" fill="F"/>'],
    bolt: ['amber', '<path d="M13 2L5 13h6l-1 9 8-11h-6z" fill="F"/>'],
    apple: ['rose', '<path d="M12 7c-2-1.5-7-1-7 5 0 4 3 9 5 9 1 0 1.5-.5 2-.5s1 .5 2 .5c2 0 5-5 5-9 0-6-5-6.5-7-5z" fill="F"/><path d="M12 7c0-2 1-3.5 3-4"/>'],
    music: ['violet', '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5" fill="F"/><circle cx="17.5" cy="16" r="2.5" fill="F"/>'],
    camera: ['slate', '<rect x="3" y="7" width="18" height="13" rx="3" fill="F"/><path d="M8 7l1.5-3h5L16 7"/><circle cx="12" cy="13.5" r="3.5"/>'],
    palette: ['pink', '<path d="M12 3a9 9 0 000 18c1.5 0 2-1 2-2s-1-1.5-1-2.5 1-1.5 2-1.5h2a4 4 0 004-4c0-4.5-4-8-9-8z" fill="F"/><path d="M8 10h.01M12 7h.01M16 10h.01"/>'],
    puzzle: ['violet', '<path d="M5 8h3a2 2 0 114 0h3v3a2 2 0 110 4v3h-3a2 2 0 11-4 0H5v-3a2 2 0 100-4z" fill="F"/>'],
    printer: ['slate', '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2" fill="F"/><path d="M7 14h10v7H7z" fill="#fff"/>'],
    globe: ['sky', '<circle cx="12" cy="12" r="9" fill="F"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'],
    check: ['green', '<circle cx="12" cy="12" r="9" fill="F"/><path d="M8 12.5l2.7 2.7L16 9.5"/>'],
    stop: ['rose', '<circle cx="12" cy="12" r="9" fill="F"/><path d="M6 6l12 12"/>'],
    sliders: ['teal', '<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2" fill="F"/><circle cx="10" cy="17" r="2" fill="F"/>'],
    toolbox: ['orange', '<rect x="3" y="8" width="18" height="12" rx="2" fill="F"/><path d="M9 8V5h6v3M3 13h18"/>'],
    rainbow: ['violet', '<path d="M3 18a9 9 0 0118 0" stroke="#F472B6"/><path d="M6.5 18a5.5 5.5 0 0111 0" stroke="#38BDF8"/><path d="M10 18a2 2 0 014 0" stroke="#FBBF24"/>'],
    search: ['indigo', '<circle cx="10.5" cy="10.5" r="6" fill="F"/><path d="M15 15l5 5"/>'],
    target: ['rose', '<circle cx="12" cy="12" r="9" fill="F"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>'],
    tag: ['pink', '<path d="M3 12V4h8l10 10-8 8z" fill="F"/><circle cx="7.5" cy="8.5" r="1.3"/>'],
    door: ['orange', '<path d="M6 21V4a1 1 0 011-1h10a1 1 0 011 1v17z" fill="F"/><path d="M4 21h16M14 12h.01"/>'],
    pin: ['rose', '<path d="M12 21s-6-6-6-11a6 6 0 0112 0c0 5-6 11-6 11z" fill="F"/><circle cx="12" cy="10" r="2"/>'],
    coin: ['amber', '<circle cx="12" cy="12" r="8" fill="F"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5s-2.5.6-2.5 2 5 1.6 5 3.6-1.5 2.4-2.5 2.4-2-.5-2.5-1.5M12 6.5v1.5M12 16v1.5"/>'],
    eye: ['sky', '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" fill="F"/><circle cx="12" cy="12" r="3"/>'],
    thermo: ['rose', '<path d="M10 14V5a2 2 0 014 0v9a4 4 0 11-4 0z" fill="F"/>'],
    link: ['indigo', '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>'],
    plus: ['green', '<path d="M12 5v14M5 12h14"/>'],
    arrow: ['slate', '<path d="M5 12h14M13 6l6 6-6 6"/>'],
    run: ['green', '<circle cx="14" cy="4.5" r="2" fill="F"/><path d="M6 20l3.5-5 3 2 1-5.5-3-1.5-3 3M13.5 11.5L17 14h3M9.5 9.5L12 7l2.5 2"/>'],
    dotRose: ['rose', '<circle cx="12" cy="12" r="6.5" fill="F"/>'],
    dotViolet: ['violet', '<circle cx="12" cy="12" r="6.5" fill="F"/>'],
    dotSlate: ['slate', '<circle cx="12" cy="12" r="6.5" fill="F"/>'],
    dot: ['pink', '<circle cx="12" cy="12" r="5" fill="F"/>']
  };

  // emoji → icon name (the variation selector ️ is ignored when looking up)
  const GROUPS = {
    sparkle: '✨🌟💫', star: '⭐🤩🏅', bottle: '🧴🧼🧽🚿', pencil: '✍️✏️🖊️', note: '📝📒📓📋🗂️📄',
    moon: '🌙🌗🌕🌛', sleep: '😴🛌🛏️💤', sun: '☀️🌞🏖️🏜️', partsun: '🌤️⛅🌥️🌦️', cloud: '☁️🏭🌫️', rain: '🌧️⛈️🌨️',
    wind: '🌬️🌪️', flower: '🌸🌷🌺🌼💐', sprout: '🌱🌿🍀', leaf: '🍂🍁', chart: '📊🧮📐', trend: '📈📉',
    heart: '💗❤️💖💕💞🫶🩷', heartViolet: '💜', heartSky: '💙🩵', heartAmber: '💛🧡', lock: '🔒🔐', bubbles: '🫧',
    drop: '💧💦', blood: '🩸', phone: '📱📲', pill: '💊', flask: '🧪🔬', doctor: '🩺', fire: '🔥', calendar: '📅🗓️📆',
    clock: '⏰⏳⏱️⏲️⌛', party: '🎉🎈🎊🥳', chat: '💬🗯️', thought: '💭🤔🧐', happy: '😂😊🙂😀😄😁😎💃🙆👍🥰😍🤗',
    worried: '😰😬😕😣😩😳🫣😟😢😭🥺💀😞', meh: '😐🤷🫦👄👃😶', angry: '😤😠😡', calm: '😌🧘', hand: '🤏✋👋🤲🙌✌️🤞',
    gift: '🎁', mask: '🎭', user: '👤🧏♀️♂️🙋', people: '👯🫂👥', bulb: '💡🔮', backpack: '🏫🎒🎓', book: '📚📖',
    mirror: '🪞', bell: '🔔🚨📣', bandage: '🩹', shield: '🛡️⛑️🪖', shirt: '👕🧢🧣👗', bolt: '⚡💪🏋️',
    apple: '🍲🍿🍓🥤🍩🍞🍟🥛🥗🍑🍎🍫', music: '🎧🎤🎵🎶', camera: '📸📷', palette: '🎨💄', puzzle: '🧠🧩',
    printer: '🖨️', globe: '🌐✈️', check: '✅✔️', stop: '🛑🚫🙅⛔', sliders: '🎚️⚖️', toolbox: '🧰', rainbow: '🌈',
    search: '🔍🔎', target: '🎯🧭', tag: '🏷️', door: '🚪', pin: '📍📌', coin: '💸💰', eye: '👀👁️', thermo: '🌡️',
    link: '🔗', plus: '➕', arrow: '➡️⏭️', run: '🏃🏊🏀🏈⚽', dotRose: '🔴', dotViolet: '🟣', dotSlate: '⚫'
  };
  const MAP = new Map();
  for (const [name, chars] of Object.entries(GROUPS)) for (const ch of chars.replace(/️/g, '').match(/\p{Extended_Pictographic}/gu) || []) MAP.set(ch, name);

  // Symbols that are part of the design (arrows, ticks, crosses) stay as text.
  const KEEP = new Set([...'✓✕✦✎↺→←↔↑↓⟶©®™']);
  const EMOJI = /\p{Extended_Pictographic}(?:️|‍|[\u{1F3FB}-\u{1F3FF}]|\p{Extended_Pictographic})*/gu;
  const hasEmoji = s => { EMOJI.lastIndex = 0; const all = String(s).match(EMOJI); return !!all && all.some(e => !KEEP.has(e.replace(/️/g, ''))); };
  const iconName = e => MAP.get(e.replace(/️/g, '')) || MAP.get([...e][0]) || 'dot';

  const cache = new Map();
  function svgFor(name) {
    if (cache.has(name)) return cache.get(name);
    const [colour, body] = ICONS[name] || ICONS.dot;
    const [stroke, fill] = C[colour];
    const html = `<svg viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body.replace(/"F"/g, `"${fill}"`)}</svg>`;
    cache.set(name, html);
    return html;
  }

  const style = document.createElement('style');
  style.textContent = '.ks-ico{display:inline-block;width:1.15em;height:1.15em;vertical-align:-.2em;line-height:1;flex-shrink:0}.ks-ico>svg{width:100%;height:100%;display:block}';
  document.head.appendChild(style);

  /* ── Swapping ─────────────────────────────────────────────── */
  const SKIP = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT', 'TITLE', 'CODE', 'PRE']);
  const strip = s => s.replace(EMOJI, e => (KEEP.has(e.replace(/️/g, '')) ? e : '')).replace(/\s{2,}/g, ' ').trim();
  // Like strip, but keeps the spaces between words and other parts of a sentence.
  const drop = s => {
    const out = s.replace(EMOJI, e => (KEEP.has(e.replace(/️/g, '')) ? e : '')).replace(/ {2,}/g, ' ');
    return /^\s*\p{Extended_Pictographic}/u.test(s) ? out.replace(/^\s+/, '') : out;
  };
  const CONTROL = 'button, a, [role="button"], [role="tab"], [role="menuitem"], label, summary';
  const onlyIcon = el => !el.textContent.replace(EMOJI, '').replace(/[\s️]/g, '');
  // Keep a drawing on the tabs, in [data-icons], and on buttons that would be empty without it.
  function wantsDrawing(parent) {
    if (parent.closest('.tab-btn, [data-icons]')) return true;
    const ctl = parent.closest(CONTROL);
    return !!ctl && onlyIcon(ctl);
  }

  function doText(node) {
    const v = node.nodeValue;
    if (!v || !hasEmoji(v)) return;
    const parent = node.parentElement;
    if (!parent || SKIP.has(parent.tagName) || parent.isContentEditable || parent.closest('[data-keep-emoji]')) return;
    // Places where a drawing can't go: menus and charts → just leave the emoji out.
    if (parent.closest('option, optgroup, select') || parent.namespaceURI === 'http://www.w3.org/2000/svg') { node.nodeValue = strip(v); return; }
    // Not a place for a drawing → just leave the emoji out.
    if (!wantsDrawing(parent)) {
      node.nodeValue = drop(v);
      // A little box that only held the emoji (like a coloured icon square) would now be empty: hide it.
      if (!parent.textContent.trim() && !parent.children.length && !parent.closest(CONTROL)) parent.style.display = 'none';
      return;
    }
    const frag = document.createDocumentFragment();
    let last = 0;
    EMOJI.lastIndex = 0;
    for (const m of v.matchAll(EMOJI)) {
      if (KEEP.has(m[0].replace(/️/g, ''))) continue;
      if (m.index > last) frag.appendChild(document.createTextNode(v.slice(last, m.index)));
      const span = document.createElement('span');
      span.className = 'ks-ico';
      span.setAttribute('aria-hidden', 'true');
      span.innerHTML = svgFor(iconName(m[0]));
      frag.appendChild(span);
      last = m.index + m[0].length;
    }
    if (last < v.length) frag.appendChild(document.createTextNode(v.slice(last)));
    // Pieces with no English left were already translated (and their arrows flipped) — tell the translator.
    const I18n = window.KindSkinI18n;
    if (I18n && I18n.markDone) frag.childNodes.forEach(n => { if (n.nodeType === 3 && !/[A-Za-z]/.test(n.nodeValue)) I18n.markDone(n); });
    node.replaceWith(frag);
  }

  const ATTRS = ['title', 'aria-label', 'placeholder', 'alt'];
  function doAttrs(el) {
    for (const a of ATTRS) {
      const v = el.getAttribute && el.getAttribute(a);
      if (v && hasEmoji(v) && !el.closest('[data-keep-emoji]')) el.setAttribute(a, strip(v));
    }
  }

  function walk(rootNode) {
    if (!rootNode) return;
    if (rootNode.nodeType === 3) { doText(rootNode); return; }
    if (rootNode.nodeType !== 1 || SKIP.has(rootNode.tagName)) return;
    if (rootNode.classList && rootNode.classList.contains('ks-ico')) return;
    doAttrs(rootNode);
    const texts = [];
    const tw = document.createTreeWalker(rootNode, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n;
    while ((n = tw.nextNode())) { if (n.nodeType === 3) { if (hasEmoji(n.nodeValue)) texts.push(n); } else doAttrs(n); }
    texts.forEach(doText);   // change the page only after walking it
  }

  new MutationObserver(list => {
    for (const m of list) {
      if (m.type === 'characterData') doText(m.target);
      else if (m.type === 'attributes') doAttrs(m.target);
      else m.addedNodes.forEach(walk);
    }
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  walk(document.documentElement);
  document.addEventListener('DOMContentLoaded', () => walk(document.body));

  window.KindSkinIcons = { svgFor, iconName, rescan: () => walk(document.body) };
})();
