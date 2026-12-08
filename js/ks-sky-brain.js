/* ════════════════════════════════════════════════════════════
   KindSkin · Sky's guided chat                       js/ks-sky-brain.js
   ────────────────────────────────────────────────────────────
   Sky is a tap-only chat buddy: there is no typing. Sky asks a
   question, the teen taps one of the answers, and Sky's next reply
   depends on EVERYTHING they picked so far:

     How do you feel?  →  What's it about?  →  How big is it?
       →  What would help?  →  let it out / ideas / calm down / distract

   Why tap-only? Every reply is written and checked ahead of time, so
   Sky never says something wrong or unsafe, works with no internet or
   AI server, and every line can be translated into Arabic.

   "Smart" parts:
     • Replies change with the feeling, the topic and how big it feels
       (a "huge" feeling → Sky slows down and offers calming first).
     • Sky remembers which thoughts were already picked and never offers
       the same idea twice in a row.
     • Sky remembers last time's topic (on this device only).
     • If the teen switches on "Let Sky see my check-ins", Sky also notices
       high stress, little sleep and upcoming big days.
     • Safety: "I'm not safe right now" is offered every time Sky asks how
       they feel (↺ goes straight back there) and when calming didn't help; heavy
       answers (not eating, picking until it bleeds…) get support at once.

   To add a new answer: add it to the lists below (THOUGHTS, TIPS…).
   Every reply is a list of short lines; each line becomes one sentence
   in the chat bubble.
   ════════════════════════════════════════════════════════════ */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.KindSkinSkyBrain = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (root) {
  'use strict';

  const store = (() => { try { return root.localStorage || null; } catch { return null; } })();
  const read = (k, fb) => { try { const v = JSON.parse(store.getItem(k) || 'null'); return v ?? fb; } catch { return fb; } };
  const write = (k, v) => { try { store.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } };
  const opt = (id, label, tone) => (tone ? { id, label, tone } : { id, label });
  const UNSAFE = opt('feel:unsafe', "I'm not safe right now", 'danger');

  /* ── 1 · Feelings ──────────────────────────────────────────── */
  const FEELINGS = [
    { id: 'low',      label: 'Really low',                mood: 'listen', say: "I'm really sorry it feels heavy right now. I'm glad you came to talk." },
    { id: 'stressed', label: 'Stressed or worried',       mood: 'listen', say: "Worry can make everything feel louder. Let's untangle it together." },
    { id: 'skin',     label: 'Embarrassed about my skin', mood: 'listen', say: "Skin days like that can feel so loud. You're not being dramatic." },
    { id: 'angry',    label: 'Angry or frustrated',       mood: 'listen', say: 'Something clearly got to you, and that’s okay. Anger usually means something matters.' },
    { id: 'lonely',   label: 'Lonely or left out',        mood: 'listen', say: "Feeling left out really hurts. I'm glad you're not keeping it in." },
    { id: 'tired',    label: 'Tired or just meh',         mood: 'calm',   say: "Running on empty makes everything heavier. Let's go gently." },
    { id: 'good',     label: 'Actually pretty good',      mood: 'wave',   say: 'Yay, I love hearing that!' }
  ];

  /* ── 2 · Topics ────────────────────────────────────────────── */
  const TOPICS = [
    { id: 'skin',    label: 'My skin' },
    { id: 'school',  label: 'School or exams' },
    { id: 'friends', label: 'Friends or people at school' },
    { id: 'family',  label: 'Family' },
    { id: 'online',  label: 'Social media' },
    { id: 'event',   label: 'Something coming up' },
    { id: 'unsure',  label: "I'm not sure" }
  ];
  const TOPIC_SAY = {
    skin: 'Okay, your skin. That’s one of the most common things teens tell me about.',
    school: 'School stuff can take over everything. Let’s look at it together.',
    friends: 'People stuff is one of the hardest kinds of stuff.',
    family: 'Family things can be extra hard because you can’t just walk away from them.',
    online: 'What we see online can follow us around all day.',
    event: 'Big days can bring up a lot, even good ones.',
    unsure: "That's completely okay. Feelings don't always come with a label."
  };
  const LAST_TIME = {
    skin: 'Last time we talked about your skin. I hope it’s been a bit kinder to you since.',
    school: 'Last time we talked about school. I hope it’s been a bit easier since.',
    friends: 'Last time we talked about friends. I hope things feel a little better.',
    family: 'Last time we talked about family. I hope home has felt a bit calmer.',
    online: 'Last time we talked about social media. I hope your feed has been kinder.',
    event: 'Last time we talked about a big day coming up. I hope it went okay.',
    unsure: 'Good to see you again. I hope you’ve had some lighter moments since we last talked.'
  };

  /* ── 3 · How big does it feel? ─────────────────────────────── */
  const SIZES = [
    { id: 'small',  label: 'A little',                say: 'Okay, good that we’re catching it early.' },
    { id: 'medium', label: 'Pretty big',              say: "That's a real weight. Let's take it seriously." },
    { id: 'huge',   label: "Huge, it's taking over",  say: "Okay. That's a lot, and we'll go slowly. You're not alone in this." }
  ];

  /* ── 4 · "Which sounds most like what's in your head?" ──────────
     concern: a heavy pattern → Sky gives support straight away (CONCERN). */
  const THOUGHTS = {
    skin: [
      { id: 'stare',   label: 'Everyone is staring at my skin', say: ['That feeling of being watched is exhausting.', 'Here’s something true: most people are busy worrying about how THEY look. Psychologists call it the spotlight effect. People notice us far less than it feels.'] },
      { id: 'nowork',  label: 'Nothing I try works', say: ['That is so frustrating.', 'Most treatments take 6–12 weeks to show a difference, and some get a bit worse first. So it might not be “nothing works”. It might be “not yet”.'] },
      { id: 'hide',    label: "I don't want to go out like this", say: ['It makes sense to want to hide.', 'The tricky part is that hiding usually makes the feeling bigger over time. Even a small plan with one safe person counts.'] },
      { id: 'pick',    label: 'I keep picking at my skin', say: ['That urge is really common, especially when you’re stressed. It’s not a weakness.', 'Every time you pause before picking, you’re helping your skin heal.'] },
      { id: 'bleed',   label: 'I pick until it bleeds', concern: 'picking-injury' },
      { id: 'meals',   label: 'I skip meals because of my skin', concern: 'eating' },
      { id: 'mirror',  label: 'I spend hours checking mirrors', concern: 'mirror-checking' }
    ],
    school: [
      { id: 'much',    label: 'I have too much to do', say: ['When the list is that long, your brain treats it like one giant monster.', 'Breaking it down really helps, even if it’s just the next 25 minutes.'] },
      { id: 'fail',    label: "I'm scared I'll fail", say: ['That fear is so heavy.', 'One test or one grade is a snapshot, not a verdict on you or your future.'] },
      { id: 'teacher', label: 'A teacher or class is stressing me', say: ['That’s hard, especially when you can’t avoid it.', 'You’re allowed to ask for help. A calm chat after class often goes better than you’d expect.'] },
      { id: 'nogo',    label: "I don't want to go to school", say: ['Some days it just feels like too much. That’s human.', 'If it’s happening a lot, tell your school counselor. That’s exactly what they’re there for.'] }
    ],
    friends: [
      { id: 'leftout', label: 'My friends left me out', say: ['Being left out stings, and it doesn’t mean something is wrong with you.', 'Friend groups shift a lot at this age, and it often has nothing to do with you.'] },
      { id: 'mean',    label: 'Someone said something mean', say: ['Nobody deserves that.', 'What they said says more about them than it does about you.'] },
      { id: 'getme',   label: 'I feel like nobody gets me', say: ['That’s a really lonely feeling.', 'Sometimes it just means you haven’t found your people yet. They exist.'] },
      { id: 'fight',   label: 'I had a fight with a friend', say: ['Fights with friends hurt extra because you care about them.', 'Most friendships can bounce back with a calm “hey, can we talk?”.'] }
    ],
    family: [
      { id: 'unheard', label: "They don't understand me", say: ['It’s so draining to feel unheard at home.', 'They might not get it yet. That doesn’t make your feelings any less real.'] },
      { id: 'comment', label: 'They comment on my skin', say: ['Comments from family can sting extra, even when they mean well.', 'And for the record: acne isn’t caused by being dirty. It’s mostly hormones, oil and inflammation.'] },
      { id: 'arguing', label: "There's a lot of arguing at home", say: ['That’s heavy to live with.', 'It’s not your job to fix it, and finding a calm corner for yourself is okay.'] },
      { id: 'perfect', label: 'I feel pressure to be perfect', say: ['That pressure is exhausting.', 'You’re allowed to be a work in progress. Everyone is.'] }
    ],
    online: [
      { id: 'perfect', label: 'Everyone online looks perfect', say: ['You’re comparing your real life to their highlight reel.', 'Filters, lighting and editing make it an unfair fight.'] },
      { id: 'meanol',  label: 'Someone was mean to me online', say: ['That’s not okay.', 'You don’t owe anyone a reply: screenshot, block and report.'] },
      { id: 'scroll',  label: "I can't stop scrolling", say: ['Apps are designed to be hard to put down, so it’s not just you.', 'Noticing it is already the first step.'] },
      { id: 'fomo',    label: 'I feel left out by what I see', say: ['Seeing everyone’s plans online can really hurt.', 'You’re seeing a few seconds of their day, not the whole story.'] }
    ],
    event: [
      { id: 'skinday', label: "I'm worried my skin will look bad", say: ['That worry before a big day is so common.', 'Anxiety usually peaks BEFORE an event and drops once you’re there.'] },
      { id: 'messup',  label: "I'm scared I'll mess up", say: ['Nerves mean you care.', 'People notice our mistakes far less than we think.'] },
      { id: 'skip',    label: "I don't want to go at all", say: ['That’s a valid feeling.', 'Going with a plan and an exit time can make it feel a lot smaller.'] },
      { id: 'excited', label: "I'm excited but nervous", say: ['Excited and nervous is a great mix. Your body is getting ready.', 'Same butterflies, different label.'] }
    ],
    unsure: [
      { id: 'toomuch', label: 'Everything feels like too much', say: ['When everything piles up, it’s hard to tell where one worry ends and the next begins.', 'You don’t have to sort it all out right now.'] },
      { id: 'why',     label: "I don't know why I feel like this", say: ['Feelings don’t always come with a reason, and that’s allowed.', 'Tiredness, hormones and stress can all turn the volume up.'] },
      { id: 'empty',   label: 'I just feel empty', say: ['Feeling empty is a feeling too, and it’s worth listening to.', 'If it sticks around for weeks, a counselor or doctor can really help.'] },
      { id: 'worth',   label: 'Nothing feels worth it anymore', concern: 'hopeless' }
    ]
  };

  const CONCERN = {
    'eating': ['Thank you for telling me. Please keep eating regular meals. Skipping food makes you feel worse, physically and emotionally.', 'This is really worth talking about with a parent, the school nurse, your counselor or a doctor.'],
    'picking-injury': ['That sounds really hard, and I’m glad you told me.', 'Right now: wash your hands, gently clean the area, and cover it with a plaster or pimple patch so it can heal. If it’s hot, swollen or the redness spreads, tell a parent and see a doctor.', 'Picking that hurts your skin is common and treatable. A doctor or counselor can really help.'],
    'mirror-checking': ['That sounds exhausting.', 'When worries about how you look take up hours of your day, it’s more than “just insecurity”, and a counselor or doctor can really help.', 'For today, try a mirror limit: 2 minutes for your routine, then leave the room.'],
    'hopeless': ['I’m really sorry it feels this heavy.', 'Feelings like this are a sign you deserve real support, not something to push through alone.', 'Please talk to someone you trust soon: a parent, your school counselor, or a doctor. I’m still here too.']
  };

  /* ── 5 · Ideas to try (two sets per topic, so "other ideas" works) ── */
  const TIPS = {
    skin: [
      ['Do your routine, then step away from the mirror. A 2-minute timer helps.', 'When you do look, describe it neutrally (“some redness on my chin”) instead of judging it.', 'Name three things about today that have nothing to do with your face.'],
      ['Keep your hands busy when the urge to pick hits: a fidget, a stress ball, or squeezing a pillow.', 'Pimple patches make spots harder to touch.', 'Gentle cleanser, oil-free moisturiser, sunscreen. Then hands off.']
    ],
    school: [
      ['Write everything down, then circle just ONE thing to do next.', 'Study in 25-minute blocks with real breaks.', 'Tell a teacher how much is on your plate. Deadlines can sometimes move.'],
      ['Protect your sleep: a steady bedtime, phone away 30 minutes before.', 'Move for 10 minutes. Even a walk resets your head.', 'Plan one small thing to look forward to today.']
    ],
    friends: [
      ['Message just one person with something small: “want to sit together tomorrow?”', 'Clubs and teams make it easier to connect, because there’s something to do together.'],
      ['If something’s bothering you with a friend, a calm “can we talk about…” beats hinting.', 'Spend time with the people who make you feel like yourself.', 'If someone keeps being mean, tell a teacher or counselor. That’s getting backup, not snitching.']
    ],
    family: [
      ['Pick a calm moment and try: “I feel ___ when ___.” It lands better than an argument.', 'If things get heated, it’s okay to step away and come back later.'],
      ['Write down what you want to say first, so you can say it calmly.', 'If home feels heavy a lot, your school counselor is a great person to talk to.']
    ],
    online: [
      ['Mute three accounts that make you feel worse. They won’t know.', 'Follow a few creators who show real, unfiltered skin and life.', 'Phone across the room 30 minutes before bed.'],
      ['Try one app-free hour today and notice how you feel.', 'When you catch yourself comparing, say: “that’s a filter, not a fact”.']
    ],
    event: [
      ['Box breathing before you go: in 4, hold 4, out 4, hold 4, twice.', 'Plan your first sentence or first move. Nerves drop after the first minute.', 'Go with a friend and an exit time if you need one.'],
      ['Do your normal routine, then hands off. Extra fixing usually makes skin redder.', 'Focus on one thing: the people, the game, the moment.', 'Plan something nice for afterwards.']
    ],
    unsure: [
      ['Look after the basics first: water, food, sleep, and 10 minutes outside.', 'Write down whatever is in your head, without sorting it.', 'Talk to one person you trust, even just a little.'],
      ['Do one small thing just because you enjoy it.', 'Notice when the feeling gets louder or quieter. That’s useful information.', 'A check-in in KindSkin can help you spot patterns over time.']
    ]
  };

  /* ── 6 · Taking your mind off it ───────────────────────────── */
  const DISTRACT = {
    kind: ['Drink a glass of water, slowly.', 'Text someone “thinking of you”.', 'Put on one song you love and really listen to it.', 'Step outside for 2 minutes and look up at the sky. Hi, it’s me.', 'Stretch your arms up as high as they go, then let them flop.'],
    fact: ['Octopuses have three hearts.', 'Otters hold hands while they sleep so they don’t drift apart.', 'Honey never goes off. Archaeologists found 3,000-year-old honey that was still fine to eat.', 'A group of flamingos is called a flamboyance.', 'Cows have best friends and get stressed when they’re apart.'],
    silly: ['Would you rather have a pet cloud or a dragon the size of a cat?', 'If you could rename Tuesday, what would you call it?', 'What food would you happily eat every day for a week?', 'If animals could talk, which one would be the rudest?']
  };

  const GOOD = [
    { id: 'skin', label: 'My skin felt better', say: 'Ahh, those days feel so good. Enjoy it!' },
    { id: 'fun',  label: 'Something fun happened', say: 'Yay! Fun moments are worth holding onto.' },
    { id: 'done', label: 'I got something done', say: 'Look at you! That deserves a little celebration.' },
    { id: 'mood', label: "I'm just in a good mood", say: 'Love that. No reason needed.' }
  ];

  /* ── 7 · The conversation ──────────────────────────────────── */
  function create(saved) {
    let m = saved && typeof saved === 'object' ? saved : null;
    function reset() { m = { feel: null, topic: null, size: null, picked: [], tipSet: 0, used: {}, ctxUsed: false, good: null, tried: false, calmed: false }; }
    if (!m) reset();

    const rot = (key, list) => { const i = m.used[key] || 0; m.used[key] = i + 1; return list[i % list.length]; };
    const feelOf = id => FEELINGS.find(f => f.id === id);
    const reply = (say, options, extra = {}) => ({ say: say.flat().filter(Boolean), options, mood: 'happy', ...extra });

    function contextLines(ctx) {
      if (!ctx || m.ctxUsed) return [];
      const out = [];
      if (ctx.stress != null && ctx.stress >= 7) out.push('Your check-ins say your stress has been high this week.');
      else if (ctx.sleep != null && ctx.sleep < 7) out.push('Your check-ins say you haven’t been sleeping much lately.');
      const ev = ctx.nextEvent;
      if (ev && ev.days <= 7) out.push(ev.days === 0 ? 'And you have a big day today.' : ev.days === 1 ? 'And you have a big day tomorrow.' : `And you have a big day in ${ev.days} days.`);
      if (out.length) m.ctxUsed = true;
      return out;
    }

    const feelOptions = () => [...FEELINGS.map(f => opt('feel:' + f.id, f.label)), UNSAFE];
    function topicOptions(ctx) {
      const list = TOPICS.map(t => opt('topic:' + t.id, t.label));
      if (ctx && ctx.nextEvent && ctx.nextEvent.days <= 7) list.unshift(list.splice(list.findIndex(o => o.id === 'topic:event'), 1)[0]);
      return list;
    }
    function wantOptions() {
      const list = [opt('want:vent', 'Just let it out'), opt('want:ideas', 'Give me ideas to try'), opt('want:calm', 'Help me calm down'), opt('want:distract', 'Take my mind off it')];
      if (m.size === 'huge') list.unshift(list.splice(2, 1)[0]);   // calming first when it feels huge
      return list;
    }
    function thoughtOptions() {
      const list = (THOUGHTS[m.topic] || THOUGHTS.unsure).filter(t => !m.picked.includes(t.id)).map(t => opt('thought:' + t.id, t.label, t.concern ? 'soft' : ''));
      return [...list, opt('thought:other', 'Something else')];
    }
    const wrapOptions = () => [opt('go:checkin', 'Save it in a check-in', 'go'), opt('nav:restart', 'Start over'), opt('nav:bye', 'Bye for now')];

    function askWant(lead) {
      return reply([lead, m.size === 'huge' ? 'When it feels this big, calming your body first usually helps. But you choose.' : null, 'What would help most right now?'], wantOptions(), { mood: 'listen' });
    }
    function tips(lead) {
      const sets = TIPS[m.topic] || TIPS.unsure;
      const set = sets[m.tipSet % sets.length];
      m.tipSet += 1;
      return reply([lead, m.size === 'huge' ? 'Small steps only today. Pick just one:' : 'Here are a few things that help a lot of people:', set.map(t => '• ' + t), 'Does any of that feel doable?'],
        [opt('tips:yes', "Yes, I'll try one", 'go'), opt('tips:more', 'Show me other ideas'), opt('want:calm', 'Help me calm down first'), opt('nav:wrap', "I'm good for now")], { mood: 'think' });
    }

    function start(ctx) {
      reset();
      const last = read('kindSkinSkyLast', null);
      const recent = last && last.topic && Date.now() - last.at < 14 * 864e5;
      return reply([
        recent ? LAST_TIME[last.topic] : "Hi, I'm Sky! I'm here to listen, no judgment.",
        contextLines(ctx),
        'How are you feeling right now?'
      ], feelOptions(), { mood: 'wave' });
    }

    function choose(id, ctx) {
      const [kind, val] = String(id).split(':');

      if (kind === 'feel') {
        if (val === 'unsafe') {
          return reply(['Thank you for telling me. You deserve help from a real person right now.', 'Are you safe at this moment?'],
            [opt('safe:yes', "I'm safe for now"), opt('safe:no', "I'm not safe", 'danger')], { card: 'crisis', mood: 'listen' });
        }
        m.feel = val;
        const f = feelOf(val);
        if (val === 'good') return reply([f.say, 'What made today good?'], GOOD.map(g => opt('good:' + g.id, g.label)), { mood: 'wave' });
        if (val === 'skin') { m.topic = 'skin'; return reply([f.say, 'How big does it feel right now?'], SIZES.map(s => opt('size:' + s.id, s.label)), { mood: f.mood }); }
        return reply([f.say, contextLines(ctx), 'What’s it mostly about?'], topicOptions(ctx), { mood: f.mood });
      }

      if (kind === 'safe') {
        if (val === 'no') return reply(['Please call 112 now, or go to an adult near you right away.', 'You matter so much, and you don’t have to handle this alone.'],
          [opt('safe:yes', "I'm safe now"), opt('feel:unsafe', 'Show the contacts again', 'danger')], { card: 'crisis', mood: 'listen' });
        return reply(['Okay. I’m really glad.', 'Please still tell a trusted adult or your school counselor today. You shouldn’t carry this alone.', 'I’m here too. What would help right now?'],
          [opt('want:calm', 'Help me calm down'), opt('nav:restart', 'Talk to Sky'), opt('feel:unsafe', 'Show the contacts', 'danger')], { mood: 'listen' });
      }

      if (kind === 'good') {
        const g = GOOD.find(x => x.id === val) || GOOD[3];
        m.good = g.id;
        save();
        return reply([g.say, 'Want to save this in a check-in? Good days help your patterns too.'], [opt('go:checkin', 'Open a check-in', 'go'), opt('nav:bye', 'Bye for now')], { mood: 'wave', confetti: true });
      }

      if (kind === 'topic') {
        m.topic = val;
        const ev = ctx && ctx.nextEvent && val === 'event' && ctx.nextEvent.days <= 7 && !m.ctxUsed ? 'Is it the big day coming up soon? Totally makes sense.' : null;
        return reply([TOPIC_SAY[val], ev, 'How big does it feel right now?'], SIZES.map(s => opt('size:' + s.id, s.label)), { mood: 'listen' });
      }

      if (kind === 'size') {
        m.size = val;
        save();
        return askWant((SIZES.find(s => s.id === val) || SIZES[1]).say);
      }

      if (kind === 'want') {
        if (val === 'vent') return reply(['Okay, I’m all ears.', 'Which of these sounds most like what’s in your head?'], thoughtOptions(), { mood: 'listen' });
        if (val === 'ideas') return tips(null);
        if (val === 'calm') return reply(['Let’s breathe together. Follow the circle: in for 4, out for 6.', 'A longer out-breath tells your body it’s safe.'],
          [opt('calm:done', "I'm done"), opt('calm:skip', 'Skip')], { card: 'breathe', mood: 'calm' });
        if (val === 'distract') return reply(['Okay, let’s give your brain a little break. Pick one:'],
          [opt('fun:kind', 'A tiny kind thing to do'), opt('fun:fact', 'A cool fact'), opt('fun:silly', 'A silly question'), opt('go:lessons', "Today's lesson with Kumi", 'go'), opt('nav:want', 'Back to talking')], { mood: 'wave' });
      }

      if (kind === 'thought') {
        if (val === 'other') return reply(['That’s okay. Not everything fits in a button.', 'You’re allowed to feel it even without saying it. Writing it in a check-in note can help, and only you can see it.'],
          [opt('go:checkin', 'Open a check-in', 'go'), opt('want:ideas', 'Give me ideas'), opt('want:calm', 'Help me calm down'), opt('nav:wrap', "I'm okay for now")], { mood: 'listen' });
        const t = (THOUGHTS[m.topic] || THOUGHTS.unsure).find(x => x.id === val);
        if (!t) return start(ctx);
        m.picked.push(t.id);
        if (t.concern) return reply(CONCERN[t.concern], [opt('talk:someone', "I'll talk to someone", 'go'), opt('want:calm', 'Help me calm down'), opt('want:ideas', 'Give me ideas')], { card: 'concern', mood: 'listen' });
        return reply([t.say], [opt('vent:yes', 'Yes, exactly'), opt('vent:more', "It's more than that"), opt('want:ideas', 'Can I have some ideas?'), opt('nav:wrap', 'I feel a bit lighter')], { mood: 'listen' });
      }

      if (kind === 'vent') {
        const more = thoughtOptions();
        if (val === 'yes') return reply(['Thanks for trusting me with that. Saying it out loud is a real step.', 'Anything else on your mind?'],
          [...more.slice(0, -1).slice(0, 3), opt('want:ideas', 'Can I have some ideas?'), opt('nav:wrap', "I think that's it")], { mood: 'happy' });
        return reply(['That makes sense. Feelings like this usually have layers.', 'Pick another one that fits too.'], more, { mood: 'listen' });
      }

      if (kind === 'tips') {
        if (val === 'more') return tips('Okay, let’s try a different angle.');
        m.tried = true;
        return reply(['Love that. Small steps really count.', 'Come back and tell me how it went next time.'], wrapOptions(), { mood: 'wave', confetti: true });
      }

      if (kind === 'calm') {
        if (val === 'done') m.calmed = true;
        return reply(['How do you feel now?'], [opt('after:better', 'A bit calmer'), opt('after:same', 'About the same'), opt('after:worse', 'Still really bad')], { mood: 'calm' });
      }

      if (kind === 'after') {
        if (val === 'better') return reply(['I’m glad. Your body just got the signal that it’s safe.', 'What next?'],
          [opt('want:vent', 'Let it out'), opt('want:ideas', 'Give me ideas'), opt('nav:wrap', "I'm okay now")], { mood: 'happy' });
        if (val === 'same') return reply(['That’s okay. It doesn’t always work the first time.', 'Want to try the 5-4-3-2-1 grounding trick?'],
          [opt('ground:go', 'Yes, try it'), opt('want:vent', 'Let it out instead'), opt('want:ideas', 'Give me ideas')], { mood: 'listen' });
        return reply(['I’m sorry it’s still so heavy.', 'When feelings stay this big, a real person can help more than I can: a parent, your school counselor, or another adult you trust.'],
          [opt('help:contacts', 'Show me who I can contact', 'go'), opt('nav:want', 'Keep talking with Sky'), UNSAFE], { mood: 'listen' });
      }

      if (kind === 'ground') {
        return reply(['Look around and find:', '• 5 things you can see', '• 4 things you can touch', '• 3 things you can hear', '• 2 things you can smell', '• 1 thing you can taste', 'Take your time. I’ll wait.'],
          [opt('calm:done', "I'm done")], { mood: 'calm' });
      }

      if (kind === 'help') return reply(['Here are people who can help. Talking to one of them is a strong move, not a weak one.'],
        [opt('nav:want', 'Keep talking with Sky'), opt('nav:bye', 'Bye for now')], { card: 'contacts', mood: 'listen' });

      if (kind === 'talk') return reply(['That’s a brave move.', 'A simple way to start: “Can I talk to you about something that’s been hard lately?”'], wrapOptions(), { mood: 'wave' });

      if (kind === 'fun') {
        const line = rot('fun:' + val, DISTRACT[val] || DISTRACT.kind);
        return reply([line], [opt('fun:' + val, 'Another one'), opt('want:distract', 'Something else'), opt('nav:wrap', 'I feel a bit better'), opt('nav:want', 'Back to talking')], { mood: 'wave' });
      }

      if (kind === 'nav') {
        if (val === 'restart') return start(ctx);
        if (val === 'want') return askWant('Okay, we can keep going.');
        if (val === 'bye') return reply(['Take care of yourself. I’m here whenever you need me.'], [opt('nav:restart', 'Start over')], { mood: 'wave' });
        return reply(['I’m really glad you talked with me today.', 'Want to save how you feel in a check-in? It helps you spot patterns.'], wrapOptions(), { mood: 'happy' });
      }

      if (kind === 'go') {
        if (val === 'lessons') return reply(['Opening today’s lesson.'], [opt('nav:restart', 'Start over')], { link: val, mood: 'wave' });
        return reply(['Done! I tucked a Breezy post-card into today’s check-in.', 'You’ll find it at the bottom, any time you look back.'], [opt('nav:restart', 'Start over')], { link: val, mood: 'wave', postcard: postcard() });
      }

      return start(ctx);
    }

    // A Breezy post-card: a short summary of this chat, saved into today's check-in.
    // It keeps the English labels; the Arabic version is looked up when it's shown.
    function postcard() {
      const label = (list, id) => (list.find(x => x.id === id) || {}).label || null;
      const thoughts = (THOUGHTS[m.topic] || THOUGHTS.unsure).filter(t => m.picked.includes(t.id)).map(t => t.label);
      const helped = [m.calmed ? 'Breathed with Sky' : null, m.tried ? 'Picked an idea to try' : null].filter(Boolean);
      return { feel: label(FEELINGS, m.feel), topic: label(TOPICS, m.topic), size: label(SIZES, m.size), good: label(GOOD, m.good), thoughts, helped };
    }

    // Remember the topic for next time (this device only).
    function save() { if (m.topic) write('kindSkinSkyLast', { topic: m.topic, at: Date.now() }); }

    return { start, choose, reset, state: () => m };
  }

  /* ── 8 · Optional: a short summary of their recent check-ins ─────
     Only when they switch on "Let Sky see my check-ins" in the chat.
     It never leaves this device. */
  const SHARE_KEY = 'kindSkinSkyContext';
  const sharing = () => read(SHARE_KEY, 0) === 1;
  const setSharing = on => write(SHARE_KEY, on ? 1 : 0);

  const pad = n => String(n).padStart(2, '0');
  const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00') - new Date(a + 'T12:00')) / 864e5);
  const avg = arr => (arr.length ? Math.round(arr.reduce((s, x) => s + x, 0) / arr.length * 10) / 10 : null);

  function appContext() {
    if (!sharing()) return null;
    const today = dayKey(new Date());
    const weekAgo = dayKey(new Date(Date.now() - 7 * 864e5));
    const logs = (read('kindSkinLogs', []) || []).filter(e => e && e.date && !e.demo && e.date >= weekAgo && e.date <= today);
    const events = (read('kindSkinEvents', []) || []).filter(e => e && e.date && !e.demo && e.date >= today).sort((a, b) => (a.date < b.date ? -1 : 1));
    const ev = events[0] && daysBetween(today, events[0].date) <= 14 ? events[0] : null;
    const ctx = {
      checkins: logs.length,
      stress: avg(logs.map(e => Number(e.stress)).filter(Number.isFinite)),
      sleep: avg(logs.map(e => e.sleep && Number(e.sleep.hours)).filter(x => Number.isFinite(x) && x > 0)),
      nextEvent: ev ? { days: daysBetween(today, ev.date) } : null
    };
    return ctx.checkins || ctx.nextEvent ? ctx : null;
  }

  return { create, appContext, sharing, setSharing, THOUGHTS, TIPS };
});
