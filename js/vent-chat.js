/* ════════════════════════════════════════════════════════════
   KindSkin · Vent Chat widget                       js/vent-chat.js
   ────────────────────────────────────────────────────────────
   Adds a floating "Vent" button to every page.

   Each message goes through three layers:
     1. Safety screen on this device (ks-safety.js) → crisis resources
        appear instantly, before any AI is involved.
     2. If a chat server is set in window.KINDSKIN_CONFIG.chatEndpoint,
        the message goes there (chatbot/worker.js → Claude).
     3. Otherwise "practice mode" answers with pre-written, gentle
        listening replies so the feature still works on a static site.

   Chats are kept only in this browser tab (sessionStorage) and vanish
   when the tab closes.

   Free plan: 3 chats a day (js/ks-premium.js). A "chat" starts with your
   first message and lasts until you close the window. Crisis messages
   are NEVER blocked — they always get crisis contacts, for free.
   ════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const CONFIG = window.KINDSKIN_CONFIG || {};
  const ENDPOINT = (CONFIG.chatEndpoint || '').trim();
  const STORE = 'kindSkinVentChat';
  const BOT = 'Sky';
  const MAX_CHARS = 1500;
  const Safety = window.KindSkinSafety;
  const Art = window.KindSkinArt;   // illustrations (js/ks-illustrations.js)
  const Premium = window.KindSkinPremium;   // daily free-chat limit (js/ks-premium.js)

  // Shown whenever the safety screen detects a crisis.
  const CRISIS_RESOURCES = [
    { label: 'Emergency in Kuwait', detail: 'Call 112', href: 'tel:112' },
    // TODO(student): replace the detail text with your school counselor's real name and where to find them.
    { label: 'Your school counselor', detail: 'Visit the counseling office at school', href: '' },
    { label: 'Helplines in any country', detail: 'findahelpline.com — free & confidential', href: 'https://findahelpline.com' },
    { label: 'In the US', detail: 'Call or text 988', href: 'tel:988' }
  ];

  const STARTERS = ['I look terrible today', "I don't want to go to school", 'My friends are leaving me out', 'I just need to vent'];

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ── State (this tab only) ───────────────────────────────── */
  let items = load();        // [{ kind: 'user'|'bot'|'crisis'|'concern'|'notice', text, practice? }]
  let busy = false;
  let practiceNoticeShown = false;
  let chatCounted = false;   // has this open chat used up one of today's free chats?

  function load() {
    try { const v = JSON.parse(sessionStorage.getItem(STORE) || '[]'); return Array.isArray(v) ? v : []; }
    catch { return []; }
  }
  function save() { try { sessionStorage.setItem(STORE, JSON.stringify(items.slice(-80))); } catch { /* private mode */ } }

  /* ── UI ──────────────────────────────────────────────────── */
  const root = document.createElement('div');
  root.innerHTML = `
    <button type="button" id="ventFab" aria-controls="ventPanel" aria-expanded="false"
      class="no-print fixed bottom-5 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-sky-500 px-5 py-3 text-sm font-bold text-white shadow-lg ring-4 ring-white/80 transition hover:bg-sky-600 focus:outline-none focus-visible:ring-sky-200 sm:right-6">
      <span aria-hidden="true">💬</span> Vent
    </button>
    <section id="ventPanel" role="dialog" aria-labelledby="ventTitle"
      class="no-print fixed inset-x-2 bottom-2 z-50 hidden max-h-[88vh] flex-col overflow-hidden rounded-3xl border border-petal bg-white shadow-2xl sm:inset-x-auto sm:bottom-6 sm:right-6 sm:h-[620px] sm:w-[400px]">
      <header class="flex items-center gap-3 border-b border-petal bg-gradient-to-r from-sky-50 to-white px-4 py-3">
        <span class="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white shadow-sm ring-1 ring-sky-100" aria-hidden="true">${Art ? Art.sky('h-9 w-10') : 'S'}</span>
        <div class="min-w-0 flex-1">
          <h2 id="ventTitle" class="text-sm font-extrabold text-slate-800">${BOT} · Vent chat</h2>
          <p class="truncate text-[11px] font-medium text-slate-400">AI peer support · not a doctor or therapist</p>
        </div>
        <button type="button" id="ventClear" class="icon-btn !h-8 !w-8 !text-sm" aria-label="Clear this chat" title="Clear chat">↺</button>
        <button type="button" id="ventClose" class="icon-btn !h-8 !w-8 !text-sm" aria-label="Close chat">✕</button>
      </header>
      <p id="ventMode" class="border-b border-petal px-4 py-1.5 text-[11px] font-semibold"></p>
      <div id="ventPlan" class="flex items-center justify-between gap-2 border-b border-petal bg-white px-4 py-1.5 text-[11px] font-semibold text-slate-500"></div>
      <div id="ventLog" class="flex-1 space-y-3 overflow-y-auto bg-blush/50 px-4 py-4" aria-live="polite"></div>
      <div id="ventStarters" class="flex gap-2 overflow-x-auto border-t border-petal px-3 py-2"></div>
      <form id="ventForm" class="flex items-end gap-2 border-t border-petal p-3">
        <label for="ventInput" class="sr-only">Message ${BOT}</label>
        <textarea id="ventInput" rows="1" maxlength="${MAX_CHARS}" placeholder="Type how you're feeling…"
          class="max-h-32 min-h-[44px] flex-1 resize-none rounded-2xl border border-pink-100 bg-blush/50 px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-400 focus:border-sky-300 focus:outline-none focus:ring-4 focus:ring-sky-100"></textarea>
        <button type="submit" id="ventSend" class="btn-solid !h-11 !px-4" aria-label="Send">➤</button>
      </form>
      <p class="px-4 pb-2 text-center text-[10px] text-slate-400">Not saved after you close this tab · In danger? Call <b>112</b> or tell a trusted adult now.</p>
    </section>`;
  document.body.appendChild(root);

  const $ = s => root.querySelector(s);
  const fab = $('#ventFab'), panel = $('#ventPanel'), log = $('#ventLog'), input = $('#ventInput'), form = $('#ventForm');

  $('#ventMode').className += ENDPOINT ? ' bg-sky-50 text-sky-700' : ' bg-amber-50 text-amber-700';
  $('#ventMode').textContent = ENDPOINT
    ? `🟢 Connected · ${BOT} replies with AI. Messages are sent to KindSkin's chat server.`
    : '🟡 Practice mode · pre-written replies, nothing leaves this device.';

  $('#ventStarters').innerHTML = STARTERS.map(s =>
    `<button type="button" data-starter="${esc(s)}" class="chip shrink-0 !px-3 !py-1.5 !text-xs">${esc(s)}</button>`).join('');

  function resourcesHTML() {
    return `<ul class="mt-2 space-y-1.5">${CRISIS_RESOURCES.map(r => `
      <li class="rounded-xl bg-white/80 px-3 py-2">
        <p class="text-xs font-bold text-slate-700">${esc(r.label)}</p>
        ${r.href ? `<a href="${esc(r.href)}" ${r.href.startsWith('http') ? 'target="_blank" rel="noopener"' : ''} class="text-xs font-semibold text-sky-600 underline">${esc(r.detail)}</a>`
                 : `<p class="text-xs text-slate-500">${esc(r.detail)}</p>`}
      </li>`).join('')}</ul>`;
  }

  function itemHTML(it) {
    switch (it.kind) {
      case 'user':
        return `<div class="flex justify-end"><p class="max-w-[85%] whitespace-pre-wrap rounded-3xl rounded-br-lg bg-sky-500 px-4 py-2.5 text-sm text-white">${esc(it.text)}</p></div>`;
      case 'bot':
        return `<div class="flex justify-start"><div class="max-w-[85%] rounded-3xl rounded-bl-lg border border-petal bg-white px-4 py-2.5 text-sm leading-relaxed text-slate-700 shadow-sm">
          <p class="whitespace-pre-wrap">${esc(it.text)}</p>${it.practice ? '<p class="mt-1 text-[10px] font-semibold text-amber-600">practice reply</p>' : ''}</div></div>`;
      case 'crisis':
        return `<div class="rounded-3xl border-2 border-rose-200 bg-rose-50 p-4" role="alert">
          <p class="text-sm font-extrabold text-rose-700">You matter, and you don't have to handle this alone 💙</p>
          <p class="mt-1 text-xs leading-relaxed text-slate-600">What you wrote sounds really serious. If you might be in danger, please reach a real person right now. If you're okay, that's alright too — I'm still here to listen.</p>
          ${resourcesHTML()}</div>`;
      case 'concern':
        return `<div class="rounded-3xl border border-amber-200/60 bg-amber-50 p-4">
          <p class="text-xs font-extrabold text-amber-700">A gentle thought 💛</p>
          <p class="mt-1 text-xs leading-relaxed text-slate-600">When feelings about your skin start taking over your days — mirrors, eating, picking, staying in — a school counselor or doctor can really help. Reaching out is a strong move, not a weak one.</p></div>`;
      case 'limit':
        return `<div class="rounded-3xl border border-violet-200 bg-violet-50 p-4">
          <p class="text-sm font-extrabold text-violet-800">You’ve used your 3 free chats today ☁️</p>
          <p class="mt-1 text-xs leading-relaxed text-slate-600">They come back at midnight. With Premium you can chat with ${BOT} as much as you like.</p>
          <button type="button" data-vent-upgrade class="mt-3 w-full rounded-full bg-pink-500 px-4 py-2.5 text-xs font-bold text-white hover:bg-pink-600">See Premium</button>
          <p class="mt-3 text-xs font-bold text-slate-700">Need someone right now? These are always free:</p>
          ${resourcesHTML()}</div>`;
      case 'notice':
        return `<p class="text-center text-[11px] font-semibold text-slate-400">${esc(it.text)}</p>`;
      default:
        return '';
    }
  }

  // Friendly picture of Sky at the top of every chat.
  const introHTML = () => Art ? `
    <div class="flex flex-col items-center pb-1 pt-2 text-center">
      ${Art.sky('h-24 w-28')}
      <p class="mt-1 text-xs font-bold text-sky-700">${BOT} is here to listen</p>
      <p class="text-[11px] text-slate-400">No judgment · no pressure · go at your pace</p>
    </div>` : '';

  function render() {
    log.innerHTML = introHTML() + items.map(itemHTML).join('') + (busy ? `
      <div class="flex justify-start" aria-label="${BOT} is typing"><span class="inline-flex gap-1 rounded-3xl border border-petal bg-white px-4 py-3">
        ${[0, 1, 2].map(i => `<span class="h-2 w-2 animate-bounce rounded-full bg-sky-300" style="animation-delay:${i * 120}ms"></span>`).join('')}
      </span></div>` : '');
    log.scrollTop = log.scrollHeight;
    $('#ventStarters').classList.toggle('hidden', items.some(i => i.kind === 'user'));
    $('#ventSend').disabled = busy;
  }

  function open() {
    if (!items.length) {
      items.push({ kind: 'bot', text: `Hey, I'm ${BOT} 💙 This is a no-judgment space to vent about your skin, school, or whatever's weighing on you. I'm an AI, not a doctor or therapist — and if you're ever in danger, please call 112 or talk to a trusted adult right away. What's on your mind?` });
      save();
    }
    updatePlan();
    panel.classList.remove('hidden');
    panel.classList.add('flex');
    fab.classList.add('hidden');
    fab.setAttribute('aria-expanded', 'true');
    render();
    input.focus();
  }
  function close() {
    chatCounted = false;   // the next time it opens is a new chat
    panel.classList.add('hidden');
    panel.classList.remove('flex');
    fab.classList.remove('hidden');
    fab.setAttribute('aria-expanded', 'false');
    fab.focus();
  }

  /* ── Sending ─────────────────────────────────────────────── */
  async function send(text) {
    text = String(text || '').trim().slice(0, MAX_CHARS);
    if (!text || busy) return;
    const risk = Safety ? Safety.screen(text) : { level: 'none', matches: [] };
    // Free plan: starting a new chat uses one of today's 3. Crisis messages always go through.
    if (Premium && !chatCounted && risk.level !== 'crisis') {
      if (!Premium.useSkyChat()) {
        items.push({ kind: 'user', text }, { kind: 'limit' });
        save(); render();
        return;
      }
      chatCounted = true;
      updatePlan();
    }
    items.push({ kind: 'user', text });
    if (risk.level === 'crisis') items.push({ kind: 'crisis' });   // deterministic — never waits for the AI
    busy = true; save(); render();

    let reply;
    if (ENDPOINT) {
      try { reply = { text: await askServer(risk.level) }; }
      catch (err) {
        console.warn('Vent chat server unavailable', err);
        if (!practiceNoticeShown) { items.push({ kind: 'notice', text: `Couldn't reach ${BOT}'s server — switching to practice replies.` }); practiceNoticeShown = true; }
        reply = { text: practiceReply(text, risk), practice: true };
      }
    } else {
      await new Promise(r => setTimeout(r, 600 + Math.random() * 500));
      reply = { text: practiceReply(text, risk), practice: true };
    }

    busy = false;
    items.push({ kind: 'bot', ...reply });
    const concernShown = items.some(i => i.kind === 'concern');
    if (risk.level === 'concern' && !concernShown) items.push({ kind: 'concern' });
    save(); render();
  }

  async function askServer(riskLevel) {
    const messages = items
      .filter(i => i.kind === 'user' || (i.kind === 'bot' && !i.practice))
      .map(i => ({ role: i.kind === 'user' ? 'user' : 'assistant', content: i.text }))
      .slice(-20);
    while (messages.length && messages[0].role !== 'user') messages.shift();
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, clientRisk: riskLevel })
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if (!data.reply) throw new Error('Empty reply');
    return data.reply;
  }

  /* ── Practice mode: pre-written replies, no AI ───────────────
     Sky follows the same "listen first, then help" flow as in AI mode:
       1. A new problem → validate + ask follow-up questions (ASK). No tips yet.
       2. Once they've answered → 2–3 tips that fit, plus one more question.
       3. Safety always comes first: crisis/concern replies are immediate.

     Skin only comes up if THEY bring it up. If anything they've said
     mentions acne, skin, their face or how they look, Sky assumes skin
     is part of the problem. If not, Sky hears them out and helps with
     what they actually said — school, friends, family, stress…

     Each theme can have `skin` replies and `general` replies.
     `skinOnly` themes (picking, skincare, looks) only fire when skin
     has been mentioned. The first matching theme wins, so more
     specific themes come first. Tips stick to widely accepted, safe
     advice — no brands, no doses, no diagnosis. */
  const SKIN_WORDS = /acne|pimple|\bzits?\b|\bspots?\b|breakout|break out|blackhead|whitehead|\bcysts?\b|\bskin\b|my face|\bmirror|\bugly|look(s|ing)? (bad|awful|terrible|gross|horrible|disgusting)|i look terrible|cream|cleanser|moisturi[sz]er|dermatolog|picking at/;
  const skinMentioned = () => items.some(i => i.kind === 'user' && SKIN_WORDS.test(i.text.toLowerCase()));

  const THEMES = [
    { id: 'teasing', re: /teas|bull(y|ied|ies|ying)|made fun|laugh(ed|ing)? at|mean comment|called me|roast/,
      skin: [
        "Nobody deserves to be teased about their skin — that's on them, not you.\nA few things that actually help:\n• A short, flat reply takes the fun out of it: “It's acne. It's not contagious.” Then turn away.\n• If it's online, don't reply — screenshot, block and report.\n• If it keeps happening, tell a teacher, coach or your counselor. That's not snitching, it's getting backup.\nWas this in person or online?",
        "That sounds really hurtful. Comments about appearance hit hard, so your feelings make total sense.\n• Stay close to the people who make you feel safe, especially where it happens.\n• Write down when and where it happens — it helps adults step in.\nDo you have one friend who has your back with this?" ],
      general: [
        "That sounds really hurtful — nobody deserves to be treated like that.\n• A calm, short reply (or no reply at all) takes the fun out of it for them. Then walk toward people you trust.\n• If it's online: screenshot, block and report.\n• If it keeps happening, tell a teacher, coach or counselor. That's getting backup, not snitching.\nWhat did they say or do?",
        "I'm sorry you're dealing with that. Being picked on can make you dread whole parts of your day.\n• Write down what happens and when — it makes it easier for adults to act.\n• Spend time with people who make you feel like yourself.\nIs it one person, or a group?" ] },

    { id: 'social-media', re: /instagram|tiktok|snapchat|\bsnap\b|filter|influencer|scroll|my feed|\bads?\b|online/,
      skin: [
        "Comparing your skin to what's online is SO hard — and unfair, because a lot of those faces are filtered, edited or perfectly lit. You're comparing your real face to a highlight reel.\n• Mute or unfollow 3 accounts that make you feel worse.\n• Follow a couple of creators who show real skin texture.\n• Ignore “clear skin in 3 days” ads — real treatments take weeks.\nHow much of your scrolling happens late at night?",
        "Makes sense — the algorithm loves showing flawless skin.\n• Put your phone across the room 30 minutes before bed; late-night scrolling makes mirror-checking worse the next morning.\n• When you catch yourself comparing, name it: “that's a filter, not a fact.”\nWhich app makes you feel the worst?" ],
      general: [
        "Social media can make everyone else's life look perfect — but you're seeing their highlight reel, not their real days.\n• Mute accounts that leave you feeling worse (they won't know).\n• Put your phone across the room 30 minutes before bed.\n• Notice how you feel after scrolling — that's useful information.\nWhat's been getting to you on there?",
        "That sounds draining. Online stuff can follow you everywhere, which makes it hard to switch off.\n• Try one app-free hour today and see how it feels.\n• If someone's being mean, screenshot, block and report — you don't owe anyone a reply.\nIs it something someone posted, or more the comparing in general?" ] },

    { id: 'picking', skinOnly: true, re: /pick|squeez|\bpop(ped|ping)?\b/,
      skin: [
        "The urge to pick is really common, especially when you're stressed — it's not a weakness.\nWhat genuinely helps:\n• Keep your hands busy: a fidget, a stress ball, or squeezing a pillow for 60 seconds.\n• Put a hydrocolloid (pimple) patch on spots so they're harder to reach.\n• Skip close-up mirrors and bright bathroom lights when the urge hits.\nPicking pushes inflammation deeper and can leave marks, so every time you skip it, you're helping your skin heal. When does the urge usually hit you?",
        "Thanks for being honest about that. If you've already picked, be gentle: wash your hands, clean the spot with a mild cleanser, and leave it alone so it can heal. Don't punish yourself — just reset.\nIf a spot gets hot, swollen or the redness spreads, tell a parent and see a doctor.\nDo you notice picking more when you're bored, stressed, or in front of the mirror?" ] },

    { id: 'family', re: /\bmom\b|\bmum\b|\bdad\b|parent|family|\baunt|\buncle|sister|brother|grand(ma|pa|mother|father)/,
      skin: [
        "Comments from family about your skin can sting extra, even when they mean well.\n• A short script helps: “Thanks, I've got a plan for my skin” — then change the subject.\n• Later, tell one parent privately how those comments make you feel. Most families don't realize.\n• Fact to remember: acne isn't caused by being dirty or not washing enough — it's mostly hormones, oil and inflammation. Over-washing can actually irritate skin.\nWhat else have they been saying?",
        "Family stuff around skin can be tricky. If you want their support, try being specific: “It would really help if you didn't comment on my skin — could you help me see a doctor about it instead?” Clear asks usually work better than hints.\nDo you think they know how much this has been weighing on you?" ],
      general: [
        "Family stuff can be really draining, especially when it feels like they don't get it.\n• Pick a calm moment and try “I feel ___ when ___” — it lands better than an argument.\n• If things get heated, it's okay to step away (your room, a walk, music) and come back later.\nWhat's been happening at home?",
        "That sounds frustrating. You're allowed to have big feelings about your family.\n• Writing down what you want to say first can help you say it calmly.\n• If home feels heavy a lot, your school counselor is a really good person to talk to.\nIs it one person in particular, or the whole situation?" ] },

    { id: 'treatment', skinOnly: true, re: /cream|product|routine|skincare|skin care|cleanser|treatment|medicine|not working|doesn'?t work|isn'?t working|what (should|can) i use|dermatolog|doctor/,
      skin: [
        "Skin treatments are frustratingly slow — most take 6–12 weeks of steady use before you see a real difference, and some get a little worse first. That doesn't mean you're doing it wrong.\nThe basics dermatologists recommend:\n• A gentle cleanser twice a day — no harsh scrubbing.\n• An oil-free moisturizer, and sunscreen in the morning.\n• Add one new product at a time so you can tell what's working.\nCommon over-the-counter ingredients include benzoyl peroxide, salicylic acid and adapalene — check with a pharmacist or doctor before starting one, especially if you already use a prescription. What are you using right now?",
        "If you've tried things for a few months and it's not improving, or it's painful or leaving marks, that's exactly when a doctor or dermatologist can help — there are stronger treatments they can prescribe. Asking a parent to book an appointment is a really good move.\nTip: write down what you've tried and for how long, and bring your KindSkin monthly report.\nHave you been able to talk to a doctor about it yet?" ] },

    { id: 'presentation', re: /present|speech|perform|on stage|in front of (the )?class|photo day|picture day/,
      skin: [
        "Presenting when your skin feels loud is so nerve-wracking. Things that help:\n• Do your normal routine, then hands off — extra fixing usually makes it redder.\n• Box breathing before you start: in 4, hold 4, out 4, hold 4, twice.\n• Put your attention on your first sentence, not your face. People remember what you say much more than how your skin looked.\nWhat's the presentation about?" ],
      general: [
        "Presentations are nerve-wracking for almost everyone — you're not alone in that.\n• Box breathing before you start: in 4, hold 4, out 4, hold 4, twice.\n• Practice your first sentence out loud three times; nerves usually drop after the first 30 seconds.\n• People notice our mistakes way less than we think — psychologists call it the “spotlight effect.”\nWhat's the presentation about?",
        "Here's something that genuinely helps: pick one friendly face in the room and talk to them. And it's fine to pause and breathe — a pause feels much longer to you than to the audience.\nWhen is it?" ] },

    { id: 'school', re: /school|class|teacher|homework|grades?\b/,
      skin: [
        "Waking up to a breakout before school is genuinely rough. A few things that help:\n• Do your normal routine, then leave it alone — picking or scrubbing makes redness worse.\n• If you wear makeup, a light non-comedogenic (won't-clog-pores) concealer is totally fine.\n• Plan one thing to look forward to today, even something small.\nMost people are too busy worrying about themselves to study your skin. What part of the day are you dreading most?",
        "I get it — some mornings it feels easier to just stay home. But skipping usually makes the next day feel even harder.\n• Walk in with a friend if you can.\n• Have a “reset spot” — the library, a bathroom break, a quiet corner — for when it feels like too much.\n• If it's happening a lot, your school counselor can help. That's literally their job.\nIs there someone at school you feel comfortable with?" ],
      general: [
        "Some days school just feels like too much — that's really human.\n• Break the day into chunks: just get to first break, then lunch, then home.\n• Plan one thing to look forward to today, even something small.\nWhat's making today feel hard — a class, people, or just energy?",
        "Not wanting to go happens to everyone sometimes, but if it's happening a lot, it's worth paying attention to.\n• Have a “reset spot” at school — the library or a quiet corner — for when it gets too much.\n• Your school counselor is there for exactly this, no big deal needed.\nWhat's been going on lately?" ] },

    { id: 'stress', re: /stress|exam|\btests?\b|tired|sleep|anxious|anxiety|overwhelm|pressure/,
      skin: [
        "Stress really can show up on your skin — stress hormones can increase oil and inflammation, so this isn't in your head.\nThings that help skin AND mood:\n• Keep a steady bedtime and put your phone away 30 minutes before.\n• Study in short blocks (around 25 minutes) with real breaks.\n• Move your body for 10 minutes — a walk counts.\nWhat's stressing you out most this week?" ],
      general: [
        "That sounds like a lot of pressure. A few things that genuinely help:\n• Write down everything on your mind, then pick just ONE thing to do next.\n• Study in short blocks (about 25 minutes) with real breaks.\n• Two slow breaths: in for 4, out for 6 — a longer out-breath tells your body to calm down.\nWhat's stressing you out most right now?",
        "Being overwhelmed makes everything feel heavier.\n• Protect your sleep: a steady bedtime, phone away 30 minutes before.\n• Move for 10 minutes — even a walk resets your head.\n• Tell someone how much is on your plate; teachers can sometimes adjust deadlines if they know.\nHow have you been sleeping?" ] },

    { id: 'lonely', re: /lonely|alone|left out|leav(e|es|ing) me out|without me|no friends|nobody (likes|cares|talks)|ignor(e|es|ed|ing) me|excluded/,
      general: [
        "Feeling left out really hurts — I'm glad you told me.\n• Reach out to just one person with something small (“want to sit together at lunch?”).\n• Clubs, teams or activities are easier ways to meet people because there's something to do together.\nWhat happened that made you feel this way?",
        "That's a heavy feeling, and it doesn't mean something's wrong with you. Friendships shift a lot at your age.\n• Think of one person who's been kind to you, even a little, and say hi to them this week.\n• Your counselor can also help if school feels lonely.\nHas it been feeling like this for a while?" ] },

    { id: 'angry', re: /\bangry\b|\bmad\b|furious|pissed|so annoyed|rage|frustrat/,
      general: [
        "It makes sense to be angry — something clearly got to you.\n• Before reacting, give it 10 minutes: walk, music, or squeeze something hard.\n• Then try putting it into words: “I'm angry because ___.” Naming it takes some of the heat out.\nWhat happened?",
        "Anger is usually telling you something matters to you. You're allowed to feel it.\n• Moving your body (a fast walk, a few push-ups) helps burn it off.\n• Writing out everything you'd want to say — without sending it — can help too.\nWho or what is it about?" ] },

    { id: 'social', re: /stare|staring|everyone|people|friend|party|hang ?out|go out|social|crush/,
      skin: [
        "Feeling watched when your skin is flaring is exhausting. A few things that make it easier:\n• Go with a plan: focus on one thing (the conversation, the game, the person you're with).\n• Set an exit time if you need one — knowing you can leave makes it easier to go.\n• Anxiety usually peaks before an event and drops once you're there.\nReal friends are looking at you, not your skin. Is there someone going who makes you feel at ease?",
        "It makes sense to want to hide when your skin flares — but avoiding people tends to make you feel worse over time.\nMiddle-ground idea: if a big group feels like too much, suggest a smaller hangout, like a movie at someone's place. You stay connected without the pressure.\nWhat's the plan you're thinking of skipping?" ],
      general: [
        "Friend stuff can be really confusing and tiring.\n• It's okay to take some space, but try not to go quiet on everyone — reach out to the one person you trust most.\n• If something's bothering you with a friend, a calm “hey, can we talk about…” usually goes better than hinting.\nWhat's going on with your friends?",
        "Social situations take a lot of energy, especially when you're not feeling your best.\n• Go with a plan and an exit time if you need one.\n• A smaller hangout is a great middle ground when big groups feel like too much.\nWhat's the situation you're worried about?" ] },

    { id: 'looks', skinOnly: true, re: /mirror|ugly|terrible|gross|disgusting|hideous|look(ing)? (bad|awful|horrible)|my face|hate my skin|my skin/,
      skin: [
        "Ugh, that feeling is so heavy. How your skin looks today isn't a verdict on you.\nSomething counselors suggest for days like this:\n• Do your routine, then step away from the mirror. Set a 2-minute timer if it helps.\n• When you do look, describe it neutrally (“there's some redness on my chin”) instead of judging it.\n• Name three things about today that have nothing to do with your face.\nWhat's been making it feel worse lately?",
        "I hear you. When your skin flares, it can feel like it's all anyone notices — but it really isn't.\nTwo things to remember: acne is incredibly common at your age, and it's caused by hormones and oil, not by anything you did wrong. And it's treatable — a doctor can help with the skin, and a counselor can help with the feelings.\nWould it help to talk about the skin side or the feelings side first?" ] }
  ];

  // Step 1 for each theme: validate + follow-up questions to understand the situation (no advice yet).
  const ASK = {
    'teasing': {
      skin: "I'm really sorry — being teased about your skin hurts, and it's not okay. Can you tell me what happened? Was it in person or online, and has it happened before?",
      general: "That sounds really hurtful, and you didn't deserve it. What happened? And is this the first time, or has it been going on for a while?" },
    'social-media': {
      skin: "Comparing yourself to people online can feel awful. What kind of posts get to you most? And do you notice it more at certain times, like late at night?",
      general: "Online stuff can really stick with you. What's been happening on there — is it something someone posted, or more comparing yourself to others?" },
    'picking': {
      skin: "Thanks for being honest about that — it's way more common than people think. When does the urge usually hit you? Like when you're stressed, bored, or in front of the mirror?" },
    'family': {
      skin: "Comments from family about your skin can really sting. What have they been saying, and how does it make you feel when they do?",
      general: "That sounds hard. What's been going on at home? Is it one person, or the whole situation?" },
    'treatment': {
      skin: "Ugh, it's so frustrating when it feels like nothing's working. What are you using right now, and how long have you been using it?" },
    'presentation': {
      skin: "Presenting when your skin feels loud is so nerve-wracking. When is it, and what worries you most — being looked at, or forgetting what to say?",
      general: "Presentations are nerve-wracking for almost everyone. When is it, and what part worries you most — speaking, being looked at, or forgetting what to say?" },
    'school': {
      skin: "That sounds really rough — facing school when your skin is flaring takes a lot. What part of the day feels hardest? A class, certain people, or just walking in?",
      general: "That's a really human feeling. Can you tell me a bit more? Is it a class, people, schoolwork, or are you just exhausted?" },
    'stress': {
      skin: "That sounds like a lot to carry. What's piling up the most right now? And how have you been sleeping?",
      general: "That sounds like a lot of pressure. What's piling up the most right now? And how have you been sleeping?" },
    'lonely': {
      general: "Feeling left out really hurts, and I'm glad you told me. What happened? Is this new, or has it felt this way for a while?" },
    'angry': {
      general: "It sounds like something really got to you. What happened? Take your time — I'm listening." },
    'social': {
      skin: "That makes sense — being around people when you feel self-conscious about your skin is exhausting. What's the situation? Is there a plan coming up, or is it more day-to-day at school?",
      general: "Friend stuff can be really confusing. What's going on? Did something happen, or has it been building up?" },
    'looks': {
      skin: "That sounds like such a heavy feeling, and I'm sorry you're dealing with it. What's been making it feel worse lately — something someone said, or how you feel when you look in the mirror?" }
  };

  // They asked for advice before telling Sky much → one quick question first.
  const CLARIFY = {
    skin: "I'd really like to help, and I want the advice to actually fit you. Can you tell me what's going on? Is it mostly your skin, or are things like school or friends part of it too?",
    general: "I'd really like to help, and I want the advice to actually fit you. Can you tell me a bit about what's going on? Is it school, friends, family, or something else?"
  };

  const THANKS = ['Thanks for telling me more — that helps.', 'Okay, that makes a lot of sense.', 'Got it — thank you for explaining.'];

  const ASKING_FOR_ADVICE = /what (should|do|can) i do|any (tips|advice|ideas)|help me|how (do|can|should) i|what helps|advice/;

  const ADVICE_TOOLBOX = {
    skin: "Here are a few things that genuinely help a lot of people:\n• Skin: gentle cleanser twice a day, oil-free moisturizer, sunscreen, and hands off — no picking or scrubbing.\n• Patience: most treatments take 6–12 weeks, so give one routine a fair try before switching.\n• Mind: limit mirror checks, mute accounts that make you feel worse, and don't skip plans just because of a breakout.\n• Support: if it's really getting to you, a doctor can treat the skin and a counselor can help with the feelings.\nWhat would you like help with most — your skin, school, friends, or how you're feeling?",
    general: "Happy to help. A few things that genuinely help most people when life feels heavy:\n• Look after the basics: sleep, food, and 10 minutes of movement.\n• Break the problem into one small next step.\n• Talk to someone you trust — a friend, a parent, or your school counselor.\n• Do one thing today just because you enjoy it.\nTell me a bit about what's going on and I can get more specific — is it school, friends, family, or something else?"
  };

  // Mid-conversation messages that don't match a topic: keep listening, don't start over.
  const CONTINUE = [
    "That sounds really painful. How did you feel when that happened?",
    "It makes sense you'd feel that way. What's the hardest part about it for you right now?",
    "Thanks for telling me that. What do you wish would happen next?"
  ];

  // First message with no topic: just listen and ask.
  const GENERIC = {
    skin: [
      "That sounds genuinely hard, and I'm glad you said it out loud. What's been the heaviest part?",
      "Skin stuff affects how you feel, not just how you look — that's real, and you're not being dramatic. What happened today?" ],
    general: [
      "I'm here and I'm listening — no judgment. What's been going on?",
      "Thanks for telling me. Do you want to just get it all out, or would some ideas help later? Either is totally fine.",
      "That sounds like a lot. Tell me more — what's weighing on you most?" ]
  };

  const CONCERN_REPLIES = {
    'eating': "Thank you for telling me. Please keep eating regular meals — skipping food makes you feel much worse, physically and emotionally, and your body needs fuel to feel okay.\nThis is really worth talking to someone about: a parent, the school nurse or your counselor, or a doctor. Is there an adult you could tell this week?",
    'picking-injury': "That sounds really hard, and I'm glad you told me. Right now: wash your hands, gently clean the area, and cover it with a plaster or hydrocolloid patch so it can heal. If it's hot, swollen, or the redness is spreading, tell a parent and see a doctor.\nPicking that hurts your skin is something a doctor or counselor can really help with — it's common and treatable. Could you talk to someone about it this week?",
    'mirror-checking': "That sounds exhausting. When worries about how you look take up hours of your day, that's more than “just insecurity” — and it's something a counselor or doctor can really help with.\nFor today: try a mirror limit (2 minutes for your routine, then cover it or leave the room).\nWho's an adult you trust that you could talk to about this?",
    'appearance-distress': "I'm really sorry you feel that way about yourself. You are not a monster — you're a person going through something that feels huge right now.\nWhen thoughts like these get this loud, talking to a school counselor or doctor genuinely helps. Is there someone you could reach out to this week?",
    'withdrawal': "It makes sense to want to hide when you feel this way, but staying in for days usually makes the feelings heavier.\nOne small step: message one friend today, or step outside for 10 minutes. And please tell a parent or your counselor how much this is affecting you — you deserve support.\nWhat would make leaving the house feel even a little easier?",
    'hopeless': "I'm really sorry it feels this heavy. Feelings like this are a sign you deserve real support, not something to push through alone.\nPlease talk to someone you trust soon — a parent, your school counselor, or a doctor. I'm still here to listen too. What's been weighing on you the most?"
  };

  // Conversation memory (practice mode only).
  let used = {};          // which reply each theme gave last, so Sky doesn't repeat itself
  let pending = null;     // the topic Sky just asked questions about → their next message is the answer
  let understood = {};    // topics Sky already has context for → no need to ask again
  let lastTopic = null;   // the topic Sky last gave advice on
  const nextFrom = (key, list) => { const i = used[key] || 0; used[key] = i + 1; return list[i % list.length]; };
  const pick = (obj, skin) => (skin && obj.skin) || obj.general || obj.skin;
  function resetPractice() { used = {}; pending = null; understood = {}; lastTopic = null; }

  function adviceFor(theme, skin, mode, opener = nextFrom('thanks', THANKS)) {
    if (!theme) return opener + '\n' + ADVICE_TOOLBOX[mode];
    understood[theme.id] = true;
    lastTopic = theme.id;
    return opener + '\n' + nextFrom(`${theme.id}:${mode}`, pick(theme, skin));
  }

  function practiceReply(text, risk) {
    // Safety first: never make someone answer questions before they get support.
    if (risk.level === 'crisis') { pending = null; return "I'm really glad you told me. What you're feeling matters, and you deserve support from a real person right now. Are you safe at the moment? Please reach out to someone you trust or one of the contacts above — I'm still right here too."; }
    if (risk.level === 'concern') {
      pending = null;
      const match = risk.matches.find(m => CONCERN_REPLIES[m]);
      return CONCERN_REPLIES[match] || CONCERN_REPLIES.hopeless;
    }

    const t = text.toLowerCase();
    const skin = skinMentioned();
    const mode = skin ? 'skin' : 'general';
    const theme = THEMES.find(th => th.re.test(t) && (skin || !th.skinOnly));

    // 2 · They just answered Sky's questions → now there's enough context for advice.
    if (pending) {
      const topic = theme || THEMES.find(th => th.id === pending);
      pending = null;
      return adviceFor(topic, skin, mode);
    }

    // A topic Sky already understands → advise directly.
    if (theme && understood[theme.id]) return adviceFor(theme, skin, mode);
    // "What should I do?" about the topic they've already explained → more advice on it.
    if (!theme && lastTopic && ASKING_FOR_ADVICE.test(t)) return adviceFor(THEMES.find(th => th.id === lastTopic), skin, mode, 'Here are a couple more ideas that might help.');

    // 1 · New problem → validate and ask follow-up questions first.
    if (theme) {
      pending = theme.id;
      return pick(ASK[theme.id], skin);
    }
    if (ASKING_FOR_ADVICE.test(t)) {
      pending = 'toolbox';
      return CLARIFY[mode];
    }
    if (lastTopic) return nextFrom('continue', CONTINUE);
    return nextFrom(`generic:${mode}`, GENERIC[mode]);
  }

  /* ── Wiring ──────────────────────────────────────────────── */
  fab.addEventListener('click', open);
  $('#ventClose').addEventListener('click', close);
  $('#ventClear').addEventListener('click', () => { items = []; practiceNoticeShown = false; chatCounted = false; resetPractice(); save(); open(); });
  form.addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; input.style.height = ''; send(v); });
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
  input.addEventListener('input', () => { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 128) + 'px'; });
  root.addEventListener('click', e => { const b = e.target.closest('[data-starter]'); if (b) send(b.dataset.starter); });
  panel.addEventListener('keydown', e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } });

  // "2 of 3 free chats left today" line under the header.
  function updatePlan() {
    const el = $('#ventPlan');
    if (!Premium) { el.classList.add('hidden'); return; }
    if (Premium.isPremium()) { el.innerHTML = '<span>✨ Premium · unlimited chats</span>'; return; }
    const left = Premium.skyChatsLeft(), total = Premium.FREE.skyChats;
    el.innerHTML = `<span>${chatCounted ? 'This chat is open · ' : ''}${left} of ${total} free chats left today</span>
      <button type="button" data-vent-upgrade class="shrink-0 rounded-full bg-slate-900 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-slate-700">✨ Premium</button>`;
  }
  root.addEventListener('click', e => { if (e.target.closest('[data-vent-upgrade]') && Premium) Premium.showUpgrade('sky'); });
  if (Premium) Premium.onChange(updatePlan);
  updatePlan();

  window.KindSkinVent = { open, close };
})();
