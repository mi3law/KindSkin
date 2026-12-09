/* ════════════════════════════════════════════════════════════
   KindSkin · Monthly recap slideshow                  js/ks-recap.js
   ────────────────────────────────────────────────────────────
   When a month ends, Kumi shows how it went as a full-screen
   slideshow (like a story): tap Next to see each highlight.
   The last slide can download a picture with the main numbers
   and a graph, or open the full detailed report.

   Each month has its own look (October = fall colours, falling leaves)
   and Kumi wears that month's outfit from js/ks-wardrobe.js. After a
   FINISHED month, the last slide lets you claim the outfit.

   app.html works out the numbers (recapData) and calls:
     KindSkinRecap.open(data, { onDetails })
   This file only shows them. Nothing is saved here.
   ════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  const Art = root.KindSkinArt;
  const I18n = root.KindSkinI18n;
  const T = s => (I18n && I18n.translating && I18n.translate(s)) || s;   // for text drawn into the picture
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Older Safari (before iPhone iOS 16) can't draw rounded rectangles on a canvas: add it.
  if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
      r = Math.min(typeof r === 'number' ? r : 0, w / 2, h / 2);
      this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r);
      this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath();
    };
  }

  const CSS = `
    .ks-recap{position:fixed;inset:0;z-index:80;display:flex;flex-direction:column;color:#1e293b;transition:background .6s ease}
    .ks-recap-bars{display:flex;gap:4px;padding:14px 16px 0}
    .ks-recap-bars span{flex:1;height:4px;border-radius:9px;background:rgba(255,255,255,.55);overflow:hidden}
    .ks-recap-bars span i{display:block;height:100%;width:0;background:#ec4899;border-radius:9px;transition:width .4s ease}
    .ks-recap-stage{flex:1;overflow-y:auto;display:flex;align-items:center;justify-content:center;padding:12px 20px}
    .ks-recap-slide{width:100%;max-width:26rem;text-align:center;animation:ksRecapIn .55s cubic-bezier(.22,1,.36,1) both}
    .ks-recap-slide.back{animation-name:ksRecapBack}
    .ks-recap-pop{animation:ksRecapPop .6s cubic-bezier(.34,1.56,.64,1) both}
    .ks-recap-rise{animation:ksRecapRise .5s ease both}
    .ks-recap-grow{transform-origin:left;animation:ksRecapGrow .9s cubic-bezier(.22,1,.36,1) both}
    [dir=rtl] .ks-recap-grow{transform-origin:right}
    .ks-recap-float{position:absolute;pointer-events:none;animation:ksRecapFloat 3.6s ease-in infinite;opacity:0}
    @keyframes ksRecapIn{from{opacity:0;transform:translateX(40px) scale(.97)}to{opacity:1;transform:none}}
    @keyframes ksRecapBack{from{opacity:0;transform:translateX(-40px) scale(.97)}to{opacity:1;transform:none}}
    [dir=rtl] .ks-recap-slide{animation-name:ksRecapBack}[dir=rtl] .ks-recap-slide.back{animation-name:ksRecapIn}
    @keyframes ksRecapPop{from{opacity:0;transform:scale(.4)}to{opacity:1;transform:none}}
    @keyframes ksRecapRise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
    @keyframes ksRecapGrow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
    @keyframes ksRecapFloat{0%{opacity:0;transform:translateY(0) scale(.6)}15%{opacity:1}100%{opacity:0;transform:translateY(-70vh) scale(1.1) rotate(25deg)}}
    @media (prefers-reduced-motion:reduce){.ks-recap *{animation:none!important;transition:none!important}}`;

  const kumi = (mood, opt = {}, cls = 'h-40 w-48') => Art
    ? `<svg viewBox="0 0 200 160" class="${cls} mx-auto ks-recap-pop" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><g class="ks-bob">${Art.kumi(100, 92, 1.4, mood, opt)}</g></svg>` : '';
  const big = (n, unit = '') => `<p class="ks-recap-pop text-7xl font-extrabold tracking-tight text-slate-900" style="animation-delay:.15s"><span data-count="${n}">0</span>${unit}</p>`;
  const h = (text, delay = 0) => `<h2 class="ks-recap-rise mt-3 text-2xl font-extrabold leading-snug text-slate-900" style="animation-delay:${delay}s">${text}</h2>`;
  const p = (text, delay = 0.25) => `<p class="ks-recap-rise mt-2 text-base leading-relaxed text-slate-600" style="animation-delay:${delay}s">${text}</p>`;
  const chip = (label, value, delay) => `<div class="ks-recap-rise rounded-3xl bg-white/80 px-4 py-3 text-start shadow-sm" style="animation-delay:${delay}s"><p class="text-xs font-bold text-slate-500">${label}</p><p class="text-base font-extrabold text-slate-900">${value}</p></div>`;
  const bar = (label, value, max, color, delay) => `
    <div class="ks-recap-rise text-start" style="animation-delay:${delay}s">
      <div class="flex justify-between text-sm font-bold text-slate-700"><span>${label}</span><span>${value}/${max}</span></div>
      <div class="mt-1.5 h-4 overflow-hidden rounded-full bg-white/70"><div class="ks-recap-grow h-full rounded-full" style="width:${Math.max(4, (value / max) * 100)}%;background:${color};animation-delay:${delay + 0.2}s"></div></div>
    </div>`;

  // One slide per highlight. Slides with nothing to show are skipped.
  function slides(d) {
    const W = root.KindSkinWardrobe, outfit = W && W.forMonth(d.month);
    const dressed = (mood, opt = {}, cls) => kumi(mood, { ...opt, wear: outfit ? [outfit.id] : [] }, cls);
    const list = [];
    list.push({ bg: outfit ? outfit.bg : 'linear-gradient(160deg,#FFE4EC,#F5E8FF 55%,#E0F2FE)', floats: outfit ? outfit.floats : '💗', html: `
      ${dressed('happy', { wave: true })}
      ${outfit ? `<p class="ks-recap-rise mx-auto mt-1 w-fit rounded-full bg-white/70 px-3 py-1 text-xs font-extrabold text-slate-700"><span data-keep-emoji aria-hidden="true">${outfit.emoji}</span> ${esc(outfit.season)} edition</p>` : ''}
      <p class="ks-recap-rise mt-2 text-sm font-extrabold uppercase tracking-widest text-pink-500">${d.finished ? 'Month complete' : 'Your month so far'}</p>
      ${h(`Your ${esc(d.monthName)} recap`, 0.1)}
      ${p('Kumi put your month together. Tap Next to see how it went.')}` });

    list.push({ bg: 'linear-gradient(160deg,#E0F2FE,#EDE9FE)', floats: '⭐', html: `
      ${dressed('wow', {}, 'h-28 w-36')}
      ${big(d.daysLogged)}
      ${h(d.daysLogged === 1 ? 'day you checked in' : 'days you checked in', 0.2)}
      ${d.streak > 1 ? p(`Your longest streak: ${d.streak} days in a row.`, 0.35) : ''}
      ${p(d.daysLogged >= 20 ? 'That’s amazing consistency!' : d.daysLogged >= 10 ? 'Nice work showing up for yourself.' : 'Every check-in helps KindSkin learn about you.', 0.5)}` });

    list.push({ bg: 'linear-gradient(160deg,#EDE9FE,#FCE7F3)', html: `
      ${dressed('calm', {}, 'h-28 w-36')}
      ${h('Your stress this month')}
      <div class="mt-5 space-y-4">${bar('Average stress', d.avgStress, 10, 'linear-gradient(90deg,#c4b5fd,#8b5cf6)', 0.2)}</div>
      <div class="mt-4 grid gap-2">
        ${chip('😰 Most stressed', `${esc(d.highestStress.text)} · ${d.highestStress.stress}/10`, 0.45)}
        ${chip('😌 Calmest day', `${esc(d.lowestStress.text)} · ${d.lowestStress.stress}/10`, 0.6)}
      </div>` });

    const trendLine = { better: 'Your skin got calmer as the month went on.', worse: 'Your skin had a tougher second half. That’s okay, it happens to everyone.', steady: 'Your skin stayed fairly steady.' }[d.trend];
    list.push({ bg: 'linear-gradient(160deg,#FCE7F3,#DCFCE7)', floats: '🌸', html: `
      ${dressed(d.trend === 'worse' ? 'smile' : 'happy', {}, 'h-28 w-36')}
      ${h('Your skin')}
      <div class="mt-5 grid grid-cols-2 gap-3">
        <div class="ks-recap-pop rounded-3xl bg-emerald-50 px-3 py-4" style="animation-delay:.2s"><p class="text-4xl font-extrabold text-emerald-600" data-count="${d.calmDays}">0</p><p class="text-sm font-bold text-emerald-800">calm days</p></div>
        <div class="ks-recap-pop rounded-3xl bg-rose-50 px-3 py-4" style="animation-delay:.35s"><p class="text-4xl font-extrabold text-rose-500" data-count="${d.flareDays}">0</p><p class="text-sm font-bold text-rose-800">flare-up days</p></div>
      </div>
      ${p(trendLine, 0.5)}
      <div class="mt-3">${chip('✨ Best skin day', esc(d.bestSkin.text), 0.65)}</div>` });

    if (d.stressLink) {
      const linked = d.stressLink.high >= d.stressLink.calm + 0.5;
      list.push({ bg: 'linear-gradient(160deg,#FEF3C7,#FCE7F3)', html: `
        ${dressed(linked ? 'wow' : 'smile', {}, 'h-28 w-36')}
        ${h('Stress and your skin')}
        <div class="mt-5 space-y-4">
          ${bar('Skin on stressful days', d.stressLink.high, 10, 'linear-gradient(90deg,#fda4af,#f43f5e)', 0.2)}
          ${bar('Skin on calmer days', d.stressLink.calm, 10, 'linear-gradient(90deg,#a7f3d0,#10b981)', 0.35)}
        </div>
        ${p(linked ? 'Your skin flared more on stressful days. That’s a pattern worth knowing, not proof.' : 'Stress didn’t seem to bother your skin much this month.', 0.55)}` });
    }

    if (d.emotions.length) {
      list.push({ bg: 'linear-gradient(160deg,#E0F2FE,#FCE7F3)', html: `
        ${h('Feelings you logged most')}
        <div class="mt-6 flex justify-center gap-4">${d.emotions.map((e, i) => `
          <div class="ks-recap-pop w-24" style="animation-delay:${0.15 + i * 0.15}s"><p class="text-5xl" aria-hidden="true">${e.emoji}</p><p class="mt-2 text-sm font-bold leading-tight text-slate-800">${esc(e.label)}</p><p class="text-xs font-semibold text-slate-500">${e.count === 1 ? '1 day' : `${e.count} days`}</p></div>`).join('')}
        </div>
        ${p('All feelings are okay. Noticing them is the first step.', 0.6)}` });
    }

    if (d.events.length) {
      list.push({ bg: 'linear-gradient(160deg,#FEF3C7,#E0F2FE)', floats: '🎉', html: `
        ${dressed('wink', {}, 'h-24 w-32')}
        ${h('Your big days')}
        <div class="mt-4 grid gap-2">${d.events.slice(0, 4).map((e, i) => chip(`${e.emoji} ${esc(e.dateText)}`, `${esc(e.title)}${e.skinAfter != null ? ` · skin after: ${e.skinAfter}/10` : ''}`, 0.2 + i * 0.12)).join('')}</div>` });
    }

    if (d.avgSleep != null || d.routine != null) {
      list.push({ bg: 'linear-gradient(160deg,#EDE9FE,#E0F2FE)', floats: '🌙', html: `
        ${dressed('calm', {}, 'h-28 w-36')}
        ${h('Sleep & skincare')}
        <div class="mt-5 grid grid-cols-2 gap-3">
          ${d.avgSleep != null ? `<div class="ks-recap-pop rounded-3xl bg-white/80 px-3 py-4" style="animation-delay:.2s"><p class="text-4xl font-extrabold text-indigo-600">${d.avgSleep}h</p><p class="text-sm font-bold text-slate-700">average sleep</p></div>` : ''}
          ${d.routine != null ? `<div class="ks-recap-pop rounded-3xl bg-white/80 px-3 py-4" style="animation-delay:.35s"><p class="text-4xl font-extrabold text-sky-600">${d.routine}%</p><p class="text-sm font-bold text-slate-700">days with skincare</p></div>` : ''}
        </div>
        ${p(d.avgSleep != null && d.avgSleep < 8 ? 'Teens need about 8 to 10 hours. Sleep is skincare too!' : 'Looking after yourself shows.', 0.5)}` });
    }

    if (d.moodCheck) {
      list.push({ bg: 'linear-gradient(160deg,#FCE7F3,#EDE9FE)', html: `
        ${dressed('smile', {}, 'h-28 w-36')}
        ${h('Your Mood Check')}
        ${big(d.moodCheck.total, '<span class="text-3xl text-slate-400">/30</span>')}
        ${p(`${esc(d.moodCheck.band)}. Lower means your skin bothered you less.`, 0.4)}` });
    }

    const owned = outfit && W.owns(outfit.id);
    const gift = !outfit ? ''
      : !d.finished ? `<p class="ks-recap-rise mt-4 rounded-2xl bg-white/70 px-4 py-3 text-sm font-semibold text-slate-700" style="animation-delay:.3s">${outfit.emoji} Finish ${esc(d.monthName)} to unlock Kumi’s ${esc(outfit.name)}!</p>`
      : `<div data-recap-gift class="ks-recap-rise mt-4" style="animation-delay:.3s">${owned
        ? `<button type="button" data-recap="wardrobe" class="w-full rounded-full bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-95">👗 Dress up Kumi</button>`
        : `<button type="button" data-recap="claim" class="ks-recap-pop w-full rounded-full bg-gradient-to-r from-amber-400 to-pink-500 px-5 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:scale-[1.02] active:scale-95">🎁 Claim Kumi’s ${esc(outfit.name)}</button>`}</div>`;
    list.push({ bg: outfit ? outfit.bg : 'linear-gradient(160deg,#FFE4EC,#FEF3C7 50%,#DCFCE7)', floats: outfit ? outfit.floats : '💗', final: true, html: `
      ${dressed('happy', { wave: true })}
      ${h(d.finished ? `${esc(d.monthName)}: done!` : 'That’s your month so far!')}
      ${p('Be proud of every check-in. Kumi is!')}
      ${gift}
      <div class="ks-recap-rise mt-6 grid gap-2" style="animation-delay:.4s">
        <button type="button" data-recap="download" class="w-full rounded-full bg-pink-500 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-pink-600 active:scale-95">⬇ Download my month as a picture</button>
        <button type="button" data-recap="details" class="w-full rounded-full bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-95">See every detail</button>
      </div>` });
    return list;
  }

  /* ── The picture: the main numbers and a graph of stress and skin, ready to save ── */
  async function drawPicture(d) {
    const W = 1080, H = 1500, c = document.createElement('canvas'), ctx = c.getContext('2d');
    c.width = W; c.height = H;
    const rtl = !!(I18n && I18n.isAr);
    const font = (px, w = 800) => `${w} ${px}px ${rtl ? '"IBM Plex Sans Arabic",' : ''}"Plus Jakarta Sans", system-ui, sans-serif`;
    if (rtl) ctx.direction = 'rtl';
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#FFF1F6'); g.addColorStop(0.55, '#F5F0FF'); g.addColorStop(1, '#EEF7FF');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const card = (x, y, w, hh, fill = '#fff') => { ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, hh, 36); ctx.fill(); };

    // Kumi in the corner
    if (Art) {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 160" width="300" height="240">${Art.kumi(100, 92, 1.4, 'happy', { wave: true })}</svg>`;
      const img = await new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
      if (img) ctx.drawImage(img, rtl ? 60 : W - 340, 40, 300, 240);
    }
    ctx.textAlign = rtl ? 'right' : 'left';
    const X0 = rtl ? W - 70 : 70;
    ctx.fillStyle = '#DB2777'; ctx.font = font(30); ctx.fillText(T('My month with KindSkin'), X0, 120);
    ctx.fillStyle = '#0F172A'; ctx.font = font(80); ctx.fillText(d.monthName, X0, 210);
    ctx.fillStyle = '#64748B'; ctx.font = font(30, 600); ctx.fillText(T(`${d.daysLogged} check-ins · longest streak ${d.streak} days`), X0, 262);

    // Six number tiles
    const tiles = [
      [T('Average stress'), `${d.avgStress}/10`, '#7C3AED'], [T('Average skin flare'), `${d.avgFlare}/10`, '#E11D48'],
      [T('Calm skin days'), String(d.calmDays), '#059669'], [T('Flare-up days'), String(d.flareDays), '#F43F5E'],
      [T('Average sleep'), d.avgSleep != null ? `${d.avgSleep}h` : '—', '#4F46E5'], [T('Mood Check'), d.moodCheck ? `${d.moodCheck.total}/30` : '—', '#DB2777']
    ];
    tiles.forEach(([label, value, color], i) => {
      const col = i % 3, row = Math.floor(i / 3), w = 300, hh = 150, gap = 30;
      const x = rtl ? W - 70 - (col + 1) * w - col * gap : 70 + col * (w + gap), y = 320 + row * (hh + gap);
      card(x, y, w, hh);
      ctx.textAlign = 'center';
      ctx.fillStyle = color; ctx.font = font(56); ctx.fillText(value, x + w / 2, y + 82);
      ctx.fillStyle = '#475569'; ctx.font = font(24, 700); ctx.fillText(label, x + w / 2, y + 122);
    });

    // Graph: stress and skin flare, day by day
    const gx = 70, gy = 700, gw = W - 140, gh = 430;
    card(gx, gy, gw, gh + 150);
    ctx.textAlign = rtl ? 'right' : 'left';
    ctx.fillStyle = '#0F172A'; ctx.font = font(34); ctx.fillText(T('Stress and skin, day by day'), rtl ? gx + gw - 40 : gx + 40, gy + 62);
    const px = gx + 70, pw = gw - 110, py = gy + 100, ph = gh - 60;
    const xAt = day => { const t = (day - 1) / Math.max(1, d.daysInMonth - 1); return rtl ? px + pw - t * pw : px + t * pw; };
    const yAt = v => py + ph - (v / 10) * ph;
    ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 2; ctx.fillStyle = '#94A3B8'; ctx.font = font(22, 600); ctx.textAlign = 'center';
    [0, 5, 10].forEach(v => { ctx.beginPath(); ctx.moveTo(px, yAt(v)); ctx.lineTo(px + pw, yAt(v)); ctx.stroke(); ctx.fillText(String(v), rtl ? px + pw + 30 : px - 30, yAt(v) + 8); });
    [1, 10, 20, d.daysInMonth].forEach(day => ctx.fillText(String(day), xAt(day), py + ph + 36));
    // Big days: a small flag line
    d.events.forEach(e => { const x = xAt(Number(e.date.slice(8))); ctx.strokeStyle = '#FCD34D'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x, py + ph); ctx.stroke(); });
    const line = (key, color) => {
      ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
      d.series.forEach((s, i) => (i ? ctx.lineTo(xAt(s.day), yAt(s[key])) : ctx.moveTo(xAt(s.day), yAt(s[key]))));
      ctx.stroke();
      ctx.fillStyle = color; d.series.forEach(s => { ctx.beginPath(); ctx.arc(xAt(s.day), yAt(s[key]), 9, 0, Math.PI * 2); ctx.fill(); });
    };
    line('stress', '#8B5CF6'); line('flare', '#EC4899');
    // Key
    ctx.font = font(24, 700); ctx.textAlign = rtl ? 'right' : 'left';
    const keyY = gy + gh + 122;
    [['#8B5CF6', T('Stress')], ['#EC4899', T('Skin flare')], ['#FCD34D', T('Big day')]].forEach(([color, label], i) => {
      const kx = rtl ? gx + gw - 60 - i * 260 : gx + 60 + i * 260;
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(kx, keyY - 8, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#334155'; ctx.fillText(label, rtl ? kx - 24 : kx + 24, keyY);
    });

    // Highlights
    const hy = 1335;
    ctx.textAlign = rtl ? 'right' : 'left'; ctx.fillStyle = '#334155'; ctx.font = font(28, 700);
    const lines = [
      T(`Most stressed: ${d.highestStress.text} (${d.highestStress.stress}/10)`),
      T(`Best skin day: ${d.bestSkin.text}`),
      d.emotions.length ? T('Feelings you logged most') + ': ' + d.emotions.slice(0, 2).map(e => `${e.emoji} ${T(e.label)}`).join(' · ') : ''
    ].filter(Boolean);
    lines.forEach((t, i) => ctx.fillText(t, X0, hy + i * 46));
    ctx.textAlign = 'center'; ctx.fillStyle = '#B4668A'; ctx.font = font(24, 700);
    ctx.fillText(T('Made with KindSkin 💗 Patterns, not a diagnosis.'), W / 2, H - 40);
    return c;
  }
  async function download(d, btn) {
    const label = btn.textContent;
    btn.disabled = true; btn.textContent = T('Making your picture…');
    try {
      const c = await drawPicture(d);
      await new Promise(res => c.toBlob(blob => {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob); a.download = `kindskin-${d.month}.png`;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000); res();
      }, 'image/png'));
      btn.textContent = T('Saved! Check your downloads');
    } catch (e) { console.warn(e); btn.textContent = label; }
    btn.disabled = false;
  }

  // Claim this month's outfit: a little burst of confetti, then she's wearing it.
  function claimOutfit(d, btn) {
    const W = root.KindSkinWardrobe, outfit = W && W.forMonth(d.month);
    if (!outfit || !W.claim(outfit.id)) return;
    const slot = btn.closest('[data-recap-gift]');
    slot.innerHTML = `
      <p class="ks-recap-pop text-base font-extrabold text-slate-900">${outfit.emoji} It’s yours! Kumi is wearing her ${esc(outfit.name)}.</p>
      <button type="button" data-recap="wardrobe" class="mt-3 w-full rounded-full bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-95">👗 Open Kumi’s wardrobe</button>`;
    const stage = slot.closest('.ks-recap-stage');
    if (stage) stage.insertAdjacentHTML('beforeend', Array.from({ length: 12 }, (_, k) =>
      `<span class="ks-recap-float text-2xl" style="left:${4 + k * 8}%;bottom:-2rem;animation-delay:${(k % 4) * 0.15}s;animation-iteration-count:1" aria-hidden="true" data-keep-emoji>${k % 2 ? '🎉' : outfit.emoji}</span>`).join(''));
    if (I18n && I18n.rescan) I18n.rescan();
  }

  /* ── The slideshow ── */
  let box = null, lastFocus = null;
  function close() {
    if (!box) return;
    box.remove(); box = null;
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKey);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  let onKey = () => {};

  function open(d, { onDetails } = {}) {
    if (!d) return;
    close();
    if (!document.getElementById('ksRecapCss')) { const st = document.createElement('style'); st.id = 'ksRecapCss'; st.textContent = CSS; document.head.appendChild(st); }
    lastFocus = document.activeElement;
    const list = slides(d);
    let at = 0;
    box = document.createElement('div');
    box.className = 'ks-recap';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', `${d.monthName} recap`);
    box.innerHTML = `
      <div class="ks-recap-bars" aria-hidden="true">${list.map(() => '<span><i></i></span>').join('')}</div>
      <div class="flex items-center justify-between px-4 pt-2">
        <span class="text-xs font-extrabold uppercase tracking-widest text-slate-500">KindSkin · ${esc(d.monthName)}</span>
        <button type="button" data-recap="close" class="grid h-9 w-9 place-items-center rounded-full bg-white/70 text-slate-600 hover:bg-white" aria-label="Close">✕</button>
      </div>
      <div class="ks-recap-stage" aria-live="polite"></div>
      <div class="flex items-center justify-between gap-3 px-5 pb-6 pt-2" style="padding-bottom:max(1.5rem,env(safe-area-inset-bottom))">
        <button type="button" data-recap="back" class="rounded-full bg-white/70 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-white">Back</button>
        <button type="button" data-recap="next" class="flex-1 rounded-full bg-slate-900 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-slate-700 active:scale-95 sm:flex-none sm:px-10">Next</button>
      </div>`;
    const stage = box.querySelector('.ks-recap-stage');
    const show = (i, back = false) => {
      at = Math.max(0, Math.min(list.length - 1, i));
      const s = list[at];
      box.style.background = s.bg;
      box.querySelectorAll('.ks-recap-bars i').forEach((bar, j) => { bar.style.width = j <= at ? '100%' : '0'; });
      stage.innerHTML = `<div class="ks-recap-slide${back ? ' back' : ''}">${s.html}</div>` +
        (s.floats ? Array.from({ length: 7 }, (_, k) => `<span class="ks-recap-float text-2xl" style="left:${8 + k * 13}%;bottom:-2rem;animation-delay:${k * 0.45}s" aria-hidden="true" data-keep-emoji>${s.floats}</span>`).join('') : '');
      // Numbers count up from 0
      stage.querySelectorAll('[data-count]').forEach(el => {
        const end = Number(el.dataset.count), t0 = performance.now();
        const step = t => { const k = Math.min(1, (t - t0) / 900); el.textContent = String(Math.round(end * (1 - Math.pow(1 - k, 3)))); if (k < 1 && box) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      });
      box.querySelector('[data-recap="back"]').style.visibility = at ? 'visible' : 'hidden';
      const next = box.querySelector('[data-recap="next"]');
      next.textContent = s.final ? 'Done' : at === 0 ? 'Let’s go' : 'Next';
      if (I18n && I18n.rescan) I18n.rescan();   // Arabic: translate the new slide
      next.focus({ preventScroll: true });
    };
    box.addEventListener('click', e => {
      const b = e.target.closest('[data-recap]');
      if (!b) return;
      const a = b.dataset.recap;
      if (a === 'close') close();
      if (a === 'back') show(at - 1, true);
      if (a === 'next') { if (list[at].final) close(); else show(at + 1); }
      if (a === 'download') download(d, b);
      if (a === 'details') { close(); if (onDetails) onDetails(); }
      if (a === 'claim') claimOutfit(d, b);
      if (a === 'wardrobe') { close(); if (root.KindSkinWardrobe) root.KindSkinWardrobe.open(); }
    });
    // Swipe left/right on phones
    let x0 = null;
    box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', e => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) < 60) return;
      const forward = (dx < 0) !== (document.documentElement.dir === 'rtl');
      if (forward && !list[at].final) show(at + 1); else if (!forward) show(at - 1, true);
    }, { passive: true });
    onKey = e => {
      if (e.key === 'Escape') close();
      const rtl = document.documentElement.dir === 'rtl';
      if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight') && !list[at].final) show(at + 1);
      if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) show(at - 1, true);
    };
    document.addEventListener('keydown', onKey);
    document.body.appendChild(box);
    document.body.style.overflow = 'hidden';
    show(0);
  }

  // The tour points at the page, so the slideshow steps aside (the Today card still offers it).
  if (typeof document !== 'undefined') document.addEventListener('kindskin:tour-start', () => close());

  root.KindSkinRecap = { open, close, drawPicture };
})(typeof globalThis !== 'undefined' ? globalThis : this);
