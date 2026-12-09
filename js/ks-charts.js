/* ════════════════════════════════════════════════════════════
   KindSkin · Charts & infographics                  js/ks-charts.js
   ────────────────────────────────────────────────────────────
   Hand-made SVG charts (no chart library needed). Used by both
   index.html (home page) and app.html (the tracker).

     KindSkinCharts.mountCortisol(el)          interactive "how stress reaches your skin"
     KindSkinCharts.seriesPanel(el, options)   stacked line charts with one shared date axis
     KindSkinCharts.dayStrip(el, options)      bars + coloured skin squares, one column per day
     KindSkinCharts.scatterPanel(el, options)  dot chart: one thing vs another, with a trend line
     KindSkinCharts.pearson(pairs)             correlation r (−1 … +1)

   Design rules followed (so charts stay honest and readable):
     • every chart has ONE y-axis — two different measures get two stacked charts
     • colours were checked for colour-blind readers (see COLORS)
     • hovering or tapping shows the exact values; keyboard arrows work too
     • charts redraw themselves to fit any screen width
   ════════════════════════════════════════════════════════════ */
(function (root) {
  'use strict';

  // Checked with a colour-blindness validator: all pairs stay distinguishable.
  const COLORS = { cortisol: '#7C3AED', oil: '#0284C7', flare: '#E11D48', factor: '#7C3AED' };
  const INK = '#0f172a', MUTED = '#64748b', GRID = '#eef0f4', AXIS = '#cbd5e1';
  const FONT = '"Plus Jakarta Sans", system-ui, sans-serif';

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const round1 = x => Math.round(x * 10) / 10;

  function pearson(pairs) {
    if (!pairs || pairs.length < 3) return null;
    const n = pairs.length, mx = pairs.reduce((s, p) => s + p[0], 0) / n, my = pairs.reduce((s, p) => s + p[1], 0) / n;
    let num = 0, dx = 0, dy = 0;
    for (const [x, y] of pairs) { num += (x - mx) * (y - my); dx += (x - mx) ** 2; dy += (y - my) ** 2; }
    return dx === 0 || dy === 0 ? null : num / Math.sqrt(dx * dy);
  }

  /* ── Shared helpers: redraw on resize, one tooltip per chart ── */
  function autoSize(el, draw) {
    let lastW = 0;
    const run = () => { const w = Math.round(el.clientWidth); if (w && w !== lastW) { lastW = w; draw(w); } };
    run();
    if (el._ksObserver) el._ksObserver.disconnect();
    if ('ResizeObserver' in window) { el._ksObserver = new ResizeObserver(run); el._ksObserver.observe(el); }
    return () => { lastW = 0; run(); };
  }

  function tooltip(el) {
    let tip = el.querySelector(':scope > .ks-tip');
    if (!tip) {
      tip = document.createElement('div');
      tip.className = 'ks-tip';
      tip.setAttribute('role', 'status');
      tip.style.cssText = 'position:absolute;z-index:5;pointer-events:none;min-width:120px;max-width:220px;padding:8px 10px;border-radius:12px;background:#fff;border:1px solid #e2e8f0;box-shadow:0 10px 24px -12px rgba(15,23,42,.35);font:12px/1.35 ' + FONT + ';color:' + INK + ';opacity:0;transition:opacity .12s';
      el.appendChild(tip);
    }
    return {
      // rows: [{ value, label, color }] — values lead, labels follow
      show(x, y, title, rows) {
        tip.textContent = '';
        const t = document.createElement('div');
        t.style.cssText = 'font-weight:700;color:' + MUTED + ';margin-bottom:4px';
        t.textContent = title;
        tip.appendChild(t);
        rows.forEach(r => {
          const line = document.createElement('div');
          line.style.cssText = 'display:flex;align-items:center;gap:6px;margin-top:2px';
          const key = document.createElement('span');
          key.style.cssText = 'display:inline-block;width:12px;height:2px;border-radius:2px;background:' + (r.color || MUTED);
          const v = document.createElement('b');
          v.style.cssText = 'font-weight:800';
          v.textContent = r.value;
          const l = document.createElement('span');
          l.style.color = MUTED;
          l.textContent = r.label;
          line.append(key, v, l);
          tip.appendChild(line);
        });
        const w = el.clientWidth, tw = tip.offsetWidth || 140;
        tip.style.left = clamp(x + 14, 4, w - tw - 4) + 'px';
        tip.style.top = Math.max(4, y - 10) + 'px';
        tip.style.opacity = '1';
      },
      hide() { tip.style.opacity = '0'; }
    };
  }

  const text = (x, y, s, attrs = '') => `<text x="${x}" y="${y}" font-family='${FONT}' font-size="11" fill="${MUTED}" ${attrs}>${esc(s)}</text>`;

  // Path through points, starting a new piece wherever a value is missing.
  function linePath(pts) {
    let d = '', pen = false;
    pts.forEach(p => {
      if (!p) { pen = false; return; }
      d += (pen ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1) + ' ';
      pen = true;
    });
    return d.trim();
  }

  /* ════════════════════════════════════════════════════════════
     1 · STACKED LINE CHARTS (shared dates, one y-axis per chart)
     options = {
       dates: ['2026-11-01', …],
       rows: [{ label, color, values: [n|null…], min, max, ticks: [..], fmt: v => '7/10' }],
       xLabel: k => 'Nov 1',   tipTitle: k => 'Sat, Nov 1',
       marks: [{ date: '2026-11-04', emoji: '📝', label: 'Chemistry exam' }]   (optional flags, e.g. exams)
     }
     ════════════════════════════════════════════════════════════ */
  function seriesPanel(el, o) {
    el.style.position = 'relative';
    const tip = tooltip(el);
    let geo = null, active = -1;

    function draw(W) {
      const n = o.dates.length, padL = 30, padR = 14, rowH = W < 420 ? 96 : 116, gap = 18, axisH = 24;
      const marks = (o.marks || []).map(m => ({ ...m, i: o.dates.indexOf(m.date) })).filter(m => m.i >= 0);
      const titleH = marks.length ? 40 : 22;   // extra room on top for the flags
      const plotW = W - padL - padR;
      const H = o.rows.length * (titleH + rowH + gap) - gap + axisH;
      const xAt = i => padL + (n <= 1 ? plotW / 2 : (i / (n - 1)) * plotW);
      let svg = '';
      const bands = [];
      // Flags: a soft band down every chart + an emoji on top
      const step = n > 1 ? plotW / (n - 1) : plotW;
      marks.forEach(m => {
        const x = xAt(m.i), w = Math.max(8, Math.min(22, step * 0.9));
        svg += `<rect x="${x - w / 2}" y="${titleH - 6}" width="${w}" height="${H - axisH - titleH + 6}" rx="${w / 2}" fill="${m.color || '#f1f5f9'}"/>`;
        svg += `<text x="${x}" y="13" text-anchor="middle" font-size="13">${esc(m.emoji)}</text>`;
      });
      o.rows.forEach((r, ri) => {
        const top = ri * (titleH + rowH + gap) + titleH, bottom = top + rowH;
        const yAt = v => bottom - ((v - r.min) / (r.max - r.min)) * rowH;
        bands.push({ top, bottom, yAt });
        svg += `<g>
          <line x1="${padL}" x2="${padL + 14}" y1="${top - 12}" y2="${top - 12}" stroke="${r.color}" stroke-width="2.5" stroke-linecap="round"/>
          ${text(padL + 20, top - 8, r.label, `font-size="12" font-weight="700" fill="${INK}"`)}
          ${r.ticks.map(t => `<line x1="${padL}" x2="${W - padR}" y1="${yAt(t)}" y2="${yAt(t)}" stroke="${GRID}" stroke-width="1"/>${text(padL - 6, yAt(t) + 4, t, 'text-anchor="end" font-size="10"')}`).join('')}
          <line x1="${padL}" x2="${W - padR}" y1="${bottom}" y2="${bottom}" stroke="${AXIS}" stroke-width="1"/>
          <path d="${linePath(r.values.map((v, i) => (v == null ? null : [xAt(i), yAt(v)])))}" fill="none" stroke="${r.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
          ${n <= 45 ? r.values.map((v, i) => (v == null ? '' : `<circle cx="${xAt(i)}" cy="${yAt(v)}" r="3.5" fill="${r.color}" stroke="#fff" stroke-width="2"/>`)).join('') : ''}
        </g>`;
      });
      // x-axis labels: about one every 70px
      const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(plotW / 70))));
      const axisY = H - 6;
      o.dates.forEach((k, i) => { if ((i % every === 0 && n - 1 - i >= every * 0.7) || i === n - 1) svg +=text(xAt(i), axisY, o.xLabel(k), `text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}" font-size="10"`); });
      svg += `<line class="ks-cross" x1="0" x2="0" y1="0" y2="${H - axisH}" stroke="#94a3b8" stroke-width="1" opacity="0"/>`;
      svg += `<g class="ks-cross-dots"></g>`;
      el.querySelector(':scope > svg')?.remove();
      el.insertAdjacentHTML('afterbegin', `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" tabindex="0" role="img" aria-label="${esc(o.ariaLabel || 'Line charts over time')}" style="display:block;outline:none;touch-action:pan-y">${svg}</svg>`);
      geo = { n, xAt, bands, H, axisH, plotW, padL };
      if (active >= 0) focus(active);
    }

    function focus(i) {
      if (!geo || !geo.n) return;
      active = clamp(i, 0, geo.n - 1);
      const svg = el.querySelector(':scope > svg'), x = geo.xAt(active);
      const cross = svg.querySelector('.ks-cross');
      cross.setAttribute('x1', x); cross.setAttribute('x2', x); cross.setAttribute('opacity', '1');
      svg.querySelector('.ks-cross-dots').innerHTML = o.rows.map((r, ri) => { const v = r.values[active]; return v == null ? '' : `<circle cx="${x}" cy="${geo.bands[ri].yAt(v)}" r="5.5" fill="${r.color}" stroke="#fff" stroke-width="2"/>`; }).join('');
      const flags = (o.marks || []).filter(m => m.date === o.dates[active]).map(m => ({ value: m.emoji, label: m.label, color: 'transparent' }));
      tip.show(x, geo.bands[0].top, o.tipTitle(o.dates[active]), o.rows.map(r => ({ value: r.values[active] == null ? '—' : r.fmt(r.values[active]), label: r.label, color: r.color })).concat(flags));
    }
    function clear() {
      active = -1;
      const svg = el.querySelector(':scope > svg');
      if (svg) { svg.querySelector('.ks-cross').setAttribute('opacity', '0'); svg.querySelector('.ks-cross-dots').innerHTML = ''; }
      tip.hide();
    }
    const indexFromEvent = e => {
      const rect = el.getBoundingClientRect(), x = e.clientX - rect.left;
      return geo.n <= 1 ? 0 : Math.round(((x - geo.padL) / geo.plotW) * (geo.n - 1));
    };

    if (!el._ksBound) {
      el._ksBound = true;
      el.addEventListener('pointermove', e => { if (geo) focus(indexFromEvent(e)); });
      el.addEventListener('pointerdown', e => { if (geo) focus(indexFromEvent(e)); });
      el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') clear(); });
      el.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); focus((active < 0 ? geo.n - 1 : active) + (e.key === 'ArrowRight' ? 1 : -1)); }
        if (e.key === 'Escape') clear();
      });
      el.addEventListener('focusout', clear);
    }
    autoSize(el, draw);
  }

  /* ════════════════════════════════════════════════════════════
     1b · DAY STRIP: the easy-to-scan chart on the Patterns tab
     Top row: one bar per day (stress, sleep…). Bottom row: one coloured
     square per day for skin (green calm, yellow mild, red flaring).
     Read it by eye: do tall bars sit above red squares?
     options = {
       dates, xLabel, tipTitle, ariaLabel,
       factor: { label, color, values, min, max, fmt },
       skin:   { label, values }            (values 1–10)
     }
     ════════════════════════════════════════════════════════════ */
  const SKIN_TONES = [
    { upTo: 3,  color: '#34D399', word: 'Calm' },
    { upTo: 6,  color: '#FBBF24', word: 'Mild' },
    { upTo: 10, color: '#F43F5E', word: 'Flaring' }
  ];
  const skinTone = v => SKIN_TONES.find(t => v <= t.upTo) || SKIN_TONES[2];

  function dayStrip(el, o) {
    el.style.position = 'relative';
    const tip = tooltip(el);
    let geo = null, active = -1;

    function draw(W) {
      const n = o.dates.length, padL = 4, padR = 4, labelH = 20, barH = W < 420 ? 64 : 80, gap = 14, axisH = 22;
      const plotW = W - padL - padR, step = plotW / Math.max(1, n);
      const xAt = i => padL + step * (i + 0.5);
      const barW = clamp(step * 0.62, 2, 18), tile = clamp(step * 0.78, 3, 22);
      const barTop = labelH, barBottom = barTop + barH;
      const skinTop = barBottom + gap + labelH, H = skinTop + tile + 8 + axisH;
      const f = o.factor;
      let svg = '<g class="ks-hl"></g>';
      // Row 1 · the factor as bars
      svg += text(padL, 13, f.label, `font-size="12" font-weight="800" fill="${INK}" class="ks-ink"`);
      svg += `<line x1="${padL}" x2="${W - padR}" y1="${barBottom}" y2="${barBottom}" stroke="${AXIS}" stroke-width="1"/>`;
      f.values.forEach((v, i) => {
        if (v == null) { svg += `<circle cx="${xAt(i)}" cy="${barBottom - 2}" r="1.5" fill="${AXIS}"/>`; return; }
        const h = Math.max(3, ((clamp(v, f.min, f.max) - f.min) / (f.max - f.min)) * barH);
        svg += `<rect x="${xAt(i) - barW / 2}" y="${barBottom - h}" width="${barW}" height="${h}" rx="${Math.min(4, barW / 2)}" fill="${f.color}" opacity=".85"/>`;
      });
      // Row 2 · skin as coloured squares
      svg += text(padL, skinTop - 7, o.skin.label, `font-size="12" font-weight="800" fill="${INK}" class="ks-ink"`);
      o.skin.values.forEach((v, i) => {
        const x = xAt(i) - tile / 2, r = Math.min(6, tile / 3);
        svg += v == null
          ? `<rect x="${x + 0.5}" y="${skinTop + 0.5}" width="${tile - 1}" height="${tile - 1}" rx="${r}" fill="none" stroke="${AXIS}" stroke-dasharray="2 2"/>`
          : `<rect x="${x}" y="${skinTop}" width="${tile}" height="${tile}" rx="${r}" fill="${skinTone(v).color}"/>`;
      });
      // Dates: about one every 70px
      const every = Math.max(1, Math.ceil(n / Math.max(2, Math.floor(plotW / 70))));
      o.dates.forEach((k, i) => { if ((i % every === 0 && n - 1 - i >= every * 0.7) || i === n - 1) svg += text(xAt(i), H - 6, o.xLabel(k), `text-anchor="${i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}" font-size="10"`); });
      el.querySelector(':scope > svg')?.remove();
      el.insertAdjacentHTML('afterbegin', `<svg class="ks-strip" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" tabindex="0" role="img" aria-label="${esc(o.ariaLabel || 'Day by day chart')}" style="display:block;outline:none;touch-action:pan-y">${svg}</svg>`);
      geo = { n, xAt, step, padL, top: barTop - 4, bottom: skinTop + tile + 4 };
      if (active >= 0) focus(active);
    }

    function focus(i) {
      if (!geo || !geo.n) return;
      active = clamp(i, 0, geo.n - 1);
      const x = geo.xAt(active), w = Math.max(6, geo.step);
      el.querySelector('.ks-hl').innerHTML = `<rect x="${x - w / 2}" y="${geo.top}" width="${w}" height="${geo.bottom - geo.top}" rx="${Math.min(8, w / 2)}" fill="#94a3b8" opacity=".16"/>`;
      const fv = o.factor.values[active], sv = o.skin.values[active];
      tip.show(x, geo.top, o.tipTitle(o.dates[active]), [
        { value: fv == null ? '—' : o.factor.fmt(fv), label: o.factor.label, color: o.factor.color },
        { value: sv == null ? '—' : skinTone(sv).word, label: o.skin.label, color: sv == null ? AXIS : skinTone(sv).color }
      ]);
    }
    function clear() { active = -1; const hl = el.querySelector('.ks-hl'); if (hl) hl.innerHTML = ''; tip.hide(); }
    const indexFromEvent = e => Math.floor((e.clientX - el.getBoundingClientRect().left - geo.padL) / geo.step);

    if (!el._ksBound) {
      el._ksBound = true;
      el.addEventListener('pointermove', e => { if (geo) focus(indexFromEvent(e)); });
      el.addEventListener('pointerdown', e => { if (geo) focus(indexFromEvent(e)); });
      el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') clear(); });
      el.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); focus((active < 0 ? geo.n - 1 : active) + (e.key === 'ArrowRight' ? 1 : -1)); }
        if (e.key === 'Escape') clear();
      });
      el.addEventListener('focusout', clear);
    }
    autoSize(el, draw);
  }

  /* ════════════════════════════════════════════════════════════
     2 · SCATTER: does one thing go up when the other does?
     options = { points: [{ x, y, title }], xLabel, yLabel, xMin, xMax, yMin, yMax,
                 xTicks, yTicks, xFmt, yFmt, color }
     ════════════════════════════════════════════════════════════ */
  function scatterPanel(el, o) {
    el.style.position = 'relative';
    const tip = tooltip(el);
    let geo = null;

    function draw(W) {
      const H = W < 420 ? 240 : 280, padL = 40, padR = 14, padT = 12, padB = 44;
      const pw = W - padL - padR, ph = H - padT - padB;
      const xAt = v => padL + ((v - o.xMin) / (o.xMax - o.xMin)) * pw;
      const yAt = v => padT + ph - ((v - o.yMin) / (o.yMax - o.yMin)) * ph;
      // Several days can share the exact same spot — nudge them a little so all dots show.
      const seen = {};
      const pts = o.points.map(p => {
        const key = p.x + ':' + p.y, k = (seen[key] = (seen[key] || 0) + 1) - 1;
        const ang = k * 2.4, rad = k ? 4 + k * 1.5 : 0;
        return { ...p, px: xAt(p.x) + Math.cos(ang) * rad, py: yAt(p.y) + Math.sin(ang) * rad };
      });
      let svg = '';
      o.yTicks.forEach(t => { svg += `<line x1="${padL}" x2="${W - padR}" y1="${yAt(t)}" y2="${yAt(t)}" stroke="${GRID}"/>${text(padL - 8, yAt(t) + 4, t, 'text-anchor="end" font-size="10"')}`; });
      o.xTicks.forEach(t => { svg += text(xAt(t), padT + ph + 16, t, 'text-anchor="middle" font-size="10"'); });
      svg += `<line x1="${padL}" x2="${W - padR}" y1="${padT + ph}" y2="${padT + ph}" stroke="${AXIS}"/>`;
      svg += text(padL + pw / 2, H - 6, o.xLabel, `text-anchor="middle" font-size="11" font-weight="700" fill="${INK}"`);
      svg += text(12, padT + ph / 2, o.yLabel, `text-anchor="middle" font-size="11" font-weight="700" fill="${INK}" transform="rotate(-90 12 ${padT + ph / 2})"`);
      // Trend line (least squares)
      if (o.points.length >= 3) {
        const n = o.points.length, mx = o.points.reduce((s, p) => s + p.x, 0) / n, my = o.points.reduce((s, p) => s + p.y, 0) / n;
        const sxx = o.points.reduce((s, p) => s + (p.x - mx) ** 2, 0);
        if (sxx > 0) {
          const b = o.points.reduce((s, p) => s + (p.x - mx) * (p.y - my), 0) / sxx, a = my - b * mx;
          const x1 = Math.min(...o.points.map(p => p.x)), x2 = Math.max(...o.points.map(p => p.x));
          svg += `<line x1="${xAt(x1)}" y1="${yAt(clamp(a + b * x1, o.yMin, o.yMax))}" x2="${xAt(x2)}" y2="${yAt(clamp(a + b * x2, o.yMin, o.yMax))}" stroke="#475569" stroke-width="2" stroke-linecap="round" opacity=".55"/>`;
        }
      }
      svg += pts.map(p => `<circle cx="${p.px.toFixed(1)}" cy="${p.py.toFixed(1)}" r="5" fill="${o.color}" fill-opacity=".8" stroke="#fff" stroke-width="2"/>`).join('');
      svg += `<circle class="ks-hot" r="8" fill="none" stroke="${INK}" stroke-width="2" opacity="0"/>`;
      el.querySelector(':scope > svg')?.remove();
      el.insertAdjacentHTML('afterbegin', `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.ariaLabel || 'Scatter chart')}" style="display:block;touch-action:pan-y">${svg}</svg>`);
      geo = { pts };
    }

    function nearest(e) {
      const rect = el.getBoundingClientRect(), x = e.clientX - rect.left, y = e.clientY - rect.top;
      let best = null, bd = 30 * 30;   // only within ~30px, so the pointer just has to be close
      geo.pts.forEach(p => { const d = (p.px - x) ** 2 + (p.py - y) ** 2; if (d < bd) { bd = d; best = p; } });
      const hot = el.querySelector('.ks-hot');
      if (!best) { hot.setAttribute('opacity', '0'); tip.hide(); return; }
      hot.setAttribute('cx', best.px); hot.setAttribute('cy', best.py); hot.setAttribute('opacity', '1');
      tip.show(best.px, best.py - 30, best.title, [{ value: o.xFmt(best.x), label: o.xLabel, color: o.color }, { value: o.yFmt(best.y), label: o.yLabel, color: COLORS.flare }]);
    }
    if (!el._ksBound) {
      el._ksBound = true;
      el.addEventListener('pointermove', e => geo && nearest(e));
      el.addEventListener('pointerdown', e => geo && nearest(e));
      el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { tip.hide(); el.querySelector('.ks-hot')?.setAttribute('opacity', '0'); } });
    }
    autoSize(el, draw);
  }

  /* ════════════════════════════════════════════════════════════
     3 · INTERACTIVE INFOGRAPHIC: how stress reaches your skin
     A simplified model of what research describes:
       stress → cortisol & CRH rise within minutes–hours
       → oil (sebum) glands speed up over the next day
       → inflammation builds, so a spot can show 1–3 days later.
     It is an ILLUSTRATION, not a measurement.
     ════════════════════════════════════════════════════════════ */
  const STAGES = [
    { t: 0,  emoji: '⚡', title: 'Stress hits', when: 'Hour 0',
      body: 'A test, an argument, a packed day. Your brain’s alarm system switches on.' },
    { t: 3,  emoji: '🧪', title: 'Stress hormones rise', when: 'Minutes to hours',
      body: 'Your body makes stress hormones, like cortisol. They tell your skin to make more oil.' },
    { t: 15, emoji: '💧', title: 'Oil glands speed up', when: 'About a day',
      body: 'Extra oil plus dead skin cells can block pores.' },
    { t: 46, emoji: '🔥', title: 'Inflammation builds', when: '1–3 days',
      body: 'Blocked pores get red and sore. That’s why spots often show up a day or two after the stress, not during it.' },
    { t: 84, emoji: '🌤️', title: 'Settling down', when: '3–4 days',
      body: 'Things go back to normal. Sleep, calm breaks and gentle skincare help.' }
  ];

  function cortisolModel(stress, sleep, calm) {
    const HOURS = 96;
    const pulse = (t, start, rise, decay) => {
      if (t < start) return 0;
      const x = t - start, peak = rise * Math.log(1 + decay / rise);
      const g = v => (1 - Math.exp(-v / rise)) * Math.exp(-v / decay);
      return g(x) / g(peak);
    };
    const s = stress / 10, calmK = calm ? 0.72 : 1, sleepK = sleep ? 0.8 : 1;
    const ampC = 70 * s * calmK, eff = s * calmK * sleepK;
    const pts = [];
    for (let t = 0; t <= HOURS; t += 1) {
      const rhythm = 16 + 6 * Math.cos((2 * Math.PI * t) / 24);   // normal daily rhythm (highest in the morning)
      pts.push({
        t,
        cortisol: clamp(rhythm + ampC * pulse(t, 0, 1.4, sleep ? 6 : 11), 0, 100),
        oil: clamp(14 + 62 * eff * pulse(t, 3, 9, 22), 0, 100),
        flare: clamp(8 + 72 * eff * pulse(t, 22, 28, 30), 0, 100)
      });
    }
    const peakOf = k => pts.reduce((a, b) => (b[k] > a[k] ? b : a));
    return { pts, HOURS, peaks: { cortisol: peakOf('cortisol'), oil: peakOf('oil'), flare: peakOf('flare') } };
  }

  function mountCortisol(el) {
    const st = { stress: 7, sleep: false, calm: false, stage: 1 };
    const id = 'ksc' + Math.random().toString(36).slice(2, 7);
    const SERIES = [
      { key: 'cortisol', label: 'Stress hormone', color: COLORS.cortisol },
      { key: 'oil', label: 'Skin oil', color: COLORS.oil },
      { key: 'flare', label: 'Breakout risk', color: COLORS.flare }
    ];
    el.innerHTML = `
      <div class="ksc grid gap-5 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div class="min-w-0">
          <div class="flex flex-wrap items-center gap-x-4 gap-y-2" aria-label="Chart key">
            ${SERIES.map(s => `<span class="inline-flex items-center gap-2 text-xs font-semibold text-slate-600"><span class="h-[3px] w-5 rounded-full" style="background:${s.color}"></span>${s.label}</span>`).join('')}
          </div>
          <div class="ksc-chart relative mt-3"></div>
          <ol class="ksc-stages mt-4 grid grid-cols-5 gap-1.5" aria-label="Stages">
            ${STAGES.map((s, i) => `
              <li><button type="button" data-stage="${i}" class="ksc-stage flex w-full flex-col items-center gap-1 rounded-2xl border border-slate-200 bg-white px-1 py-2 text-center transition hover:border-violet-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-300">
                <span class="text-lg leading-none" aria-hidden="true">${s.emoji}</span>
                <span class="text-[10px] font-bold leading-tight text-slate-600 sm:text-[11px]">${s.title}</span>
              </button></li>`).join('')}
          </ol>
          <div class="ksc-explain mt-3 rounded-2xl bg-slate-50 px-4 py-3" aria-live="polite"></div>
        </div>
        <div class="space-y-4">
          <div>
            <label for="${id}-s" class="flex items-baseline justify-between text-sm font-bold text-slate-700">How stressful is the day? <span class="ksc-sv text-lg font-extrabold text-violet-700"></span></label>
            <input id="${id}-s" type="range" min="1" max="10" step="1" value="${st.stress}" class="ksc-slider mt-2 w-full accent-violet-600">
            <div class="mt-1 flex justify-between text-[11px] font-medium text-slate-400"><span>Chill</span><span>Exam week</span></div>
          </div>
          <div class="space-y-2">
            <p class="text-sm font-bold text-slate-700">Try a helper</p>
            <button type="button" data-toggle="sleep" aria-pressed="false" class="ksc-toggle choice !py-3"><span class="text-xl" aria-hidden="true">😴</span><span class="flex-1"><span class="block text-sm font-bold">Good sleep that night</span><span class="block text-xs text-slate-500">8–10 hours</span></span><span class="choice-check" aria-hidden="true"></span></button>
            <button type="button" data-toggle="calm" aria-pressed="false" class="ksc-toggle choice !py-3"><span class="text-xl" aria-hidden="true">🌬️</span><span class="flex-1"><span class="block text-sm font-bold">A 5-minute calm break</span><span class="block text-xs text-slate-500">Breathing, a walk, music</span></span><span class="choice-check" aria-hidden="true"></span></button>
          </div>
          <div class="ksc-readout grid grid-cols-2 gap-2"></div>
        </div>
      </div>
      <p class="mt-4 text-[11px] leading-relaxed text-slate-400">A drawing of what research says, not a measurement. Sources: <a class="underline" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8753972/" target="_blank" rel="noopener">Branisteanu 2022</a> · <a class="underline" href="https://pmc.ncbi.nlm.nih.gov/articles/PMC10773853/" target="_blank" rel="noopener">Jin 2023</a> · <a class="underline" href="https://www.niams.nih.gov/health-topics/acne" target="_blank" rel="noopener">NIAMS</a></p>`;

    const chart = el.querySelector('.ksc-chart');
    chart.style.position = 'relative';
    const tip = tooltip(chart);
    let model = null, geo = null;

    function drawChart(W) {
      const H = W < 420 ? 210 : 250, padL = 34, padR = 12, padT = 10, padB = 28;
      const pw = W - padL - padR, ph = H - padT - padB;
      const xAt = t => padL + (t / model.HOURS) * pw, yAt = v => padT + ph - (v / 100) * ph;
      let svg = '';
      [0, 50, 100].forEach(v => { svg += `<line x1="${padL}" x2="${W - padR}" y1="${yAt(v)}" y2="${yAt(v)}" stroke="${v ? GRID : AXIS}"/>${text(padL - 6, yAt(v) + 4, v === 0 ? 'Low' : v === 100 ? 'High' : '', 'text-anchor="end" font-size="10"')}`; });
      [0, 24, 48, 72, 96].forEach(t => { svg += `<line x1="${xAt(t)}" x2="${xAt(t)}" y1="${padT}" y2="${padT + ph}" stroke="${GRID}"/>` + text(xAt(t), H - 8, t === 0 ? 'Stress' : `+${t / 24} day${t > 24 ? 's' : ''}`, `text-anchor="${t === 0 ? 'start' : t === 96 ? 'end' : 'middle'}" font-size="10"`); });
      // stage marker
      const sx = xAt(STAGES[st.stage].t);
      svg += `<rect x="${sx - 14}" y="${padT}" width="28" height="${ph}" rx="8" fill="#f5f3ff"/>`;
      SERIES.forEach(s => {
        svg += `<path d="${linePath(model.pts.map(p => [xAt(p.t), yAt(p[s.key])]))}" fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" style="transition:d .4s"/>`;
        const pk = model.peaks[s.key];
        svg += `<circle cx="${xAt(pk.t)}" cy="${yAt(pk[s.key])}" r="4.5" fill="${s.color}" stroke="#fff" stroke-width="2"/>`;
      });
      svg += `<line class="ks-cross" y1="${padT}" y2="${padT + ph}" stroke="#94a3b8" opacity="0"/><g class="ks-cross-dots"></g>`;
      chart.querySelector(':scope > svg')?.remove();
      chart.insertAdjacentHTML('afterbegin', `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Illustration: cortisol rises within hours of stress, skin oil about a day later, and redness one to three days later" style="display:block;touch-action:pan-y">${svg}</svg>`);
      geo = { xAt, yAt, pw, padL };
    }

    function hover(e) {
      if (!geo) return;
      const x = e.clientX - chart.getBoundingClientRect().left;
      const t = clamp(Math.round(((x - geo.padL) / geo.pw) * model.HOURS), 0, model.HOURS), p = model.pts[t];
      const svg = chart.querySelector(':scope > svg'), cx = geo.xAt(t), cross = svg.querySelector('.ks-cross');
      cross.setAttribute('x1', cx); cross.setAttribute('x2', cx); cross.setAttribute('opacity', '1');
      svg.querySelector('.ks-cross-dots').innerHTML = SERIES.map(s => `<circle cx="${cx}" cy="${geo.yAt(p[s.key])}" r="5" fill="${s.color}" stroke="#fff" stroke-width="2"/>`).join('');
      tip.show(cx, 4, t === 0 ? 'The stressful moment' : `${t} hours later (day ${Math.floor(t / 24) + 1})`, SERIES.map(s => ({ value: Math.round(p[s.key]), label: s.label, color: s.color })));
    }
    chart.addEventListener('pointermove', hover);
    chart.addEventListener('pointerdown', hover);
    chart.addEventListener('pointerleave', e => {
      if (e.pointerType !== 'mouse') return;
      tip.hide();
      const svg = chart.querySelector(':scope > svg');
      if (svg) { svg.querySelector('.ks-cross').setAttribute('opacity', '0'); svg.querySelector('.ks-cross-dots').innerHTML = ''; }
    });

    const redraw = autoSize(chart, w => { if (model) drawChart(w); });

    function update() {
      model = cortisolModel(st.stress, st.sleep, st.calm);
      const base = cortisolModel(st.stress, false, false);
      el.querySelector('.ksc-sv').textContent = `${st.stress}/10`;
      const flarePk = model.peaks.flare, saved = Math.round(base.peaks.flare.flare - flarePk.flare);
      el.querySelector('.ksc-readout').innerHTML = `
        <div class="rounded-2xl border border-slate-200 bg-white p-3"><p class="text-[11px] font-bold text-slate-500">Skin reacts</p><p class="mt-0.5 text-lg font-extrabold text-slate-900">${flarePk.t < 36 ? 'Next day' : flarePk.t < 60 ? '2 days later' : '3 days later'}</p></div>
        <div class="rounded-2xl border border-slate-200 bg-white p-3"><p class="text-[11px] font-bold text-slate-500">Breakout risk</p><p class="mt-0.5 text-lg font-extrabold ${flarePk.flare >= 55 ? 'text-rose-600' : flarePk.flare >= 30 ? 'text-amber-600' : 'text-emerald-600'}">${flarePk.flare >= 55 ? 'High' : flarePk.flare >= 30 ? 'Medium' : 'Low'}</p><p class="text-[11px] ${saved > 0 ? 'font-bold text-emerald-600' : 'text-slate-500'}">${saved > 0 ? 'Lower with helpers ✓' : 'Try a helper ↑'}</p></div>`;
      el.querySelectorAll('.ksc-stage').forEach((b, i) => {
        const on = i === st.stage;
        b.setAttribute('aria-pressed', String(on));
        b.classList.toggle('!border-violet-300', on); b.classList.toggle('!bg-violet-50', on); b.classList.toggle('scale-105', on); b.classList.toggle('shadow-sm', on);
      });
      const s = STAGES[st.stage];
      el.querySelector('.ksc-explain').innerHTML = `<p class="text-xs font-bold uppercase tracking-wider text-violet-600">Step ${st.stage + 1} · ${s.when}</p><p class="mt-1 text-sm font-bold text-slate-800">${s.emoji} ${s.title}</p><p class="mt-0.5 text-sm leading-relaxed text-slate-600">${s.body}</p>`;
      redraw();
    }

    el.querySelector('.ksc-slider').addEventListener('input', e => { st.stress = Number(e.target.value); update(); });
    el.addEventListener('click', e => {
      const t = e.target.closest('[data-toggle]'), sg = e.target.closest('[data-stage]');
      if (t) { st[t.dataset.toggle] = !st[t.dataset.toggle]; t.setAttribute('aria-pressed', String(st[t.dataset.toggle])); update(); }
      if (sg) { st.stage = Number(sg.dataset.stage); update(); }
    });
    update();
  }

  root.KindSkinCharts = { COLORS, SKIN_TONES, skinTone, pearson, seriesPanel, dayStrip, scatterPanel, mountCortisol, round1 };
})(typeof globalThis !== 'undefined' ? globalThis : this);
