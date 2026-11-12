/* ════════════════════════════════════════════════════════════
   KindSkin · Safety screen                           js/ks-safety.js
   ────────────────────────────────────────────────────────────
   Checks a chat message for signs of a crisis BEFORE any AI sees it.
   Used in two places so it can't be skipped:
     • the browser (js/vent-chat.js) — shows crisis resources instantly
     • the chat server (chatbot/worker.js) — tells the AI to switch to
       its safety protocol, even if someone bypasses the website

   levels:  'crisis'  → suicide, self-harm, abuse, danger
            'concern' → heavy patterns worth a gentle nudge to a real
                        person (hours of mirror checking, not eating,
                        picking until bleeding, hopelessness)
            'none'

   Patterns lean toward false alarms on purpose: a calm "are you safe?"
   costs little; missing a real crisis costs a lot. Not a diagnosis tool.
   ════════════════════════════════════════════════════════════ */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.KindSkinSafety = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const CRISIS = [
    { id: 'suicide', re: /suicid|kill(ing)? my ?self|\bkms\b|unaliv|end(ing)? (it all|my life|everything)|(want|wanna|going) to die|wish i (was|were) (dead|never born)|better off (dead|without me)|don'?t want to (live|be alive|exist|wake up|be here anymore)|no (reason|point) (to|in) (live|living|going on)/ },
    { id: 'self-harm', re: /self[- ]?harm|hurt(ing)? my ?self|cut(ting)? my ?self|burn(ing)? my ?self|overdos|take (all|a bunch of) (my |the )?pills/ },
    { id: 'abuse', re: /(hits|beats|hurts|touches) me\b|not safe at home|scared to go home|someone (is|keeps) hurting me/ },
    { id: 'harm-talk', re: /\bkys\b|told me to (kill|unalive) my ?self/ }
  ];

  const CONCERN = [
    { id: 'mirror-checking', re: /(hours|all day|all night) (in front of|looking in|staring (in|at)|checking) (the |a |my )?mirror|can'?t stop (checking|looking (in|at)) (the |my )?mirror/ },
    { id: 'appearance-distress', re: /(i'?m|i am|i look like) (a |such a )?(monster|freak|disgusting|hideous)|everyone (is|was|gets) disgusted|no ?one (can|could) (stand|bear) (to )?look(ing)? at me/ },
    { id: 'withdrawal', re: /(won'?t|can'?t|haven'?t|didn'?t) (leave|left|go out of) (the house|my room|home)|haven'?t been to school (in|for) (days|weeks)/ },
    { id: 'picking-injury', re: /pick(ed|ing)? (until|till|til) (it |they )?(bleed|bled|scar)|can'?t stop picking|dig(ging)? (at|into) my (skin|face)/ },
    { id: 'eating', re: /(stopped|not|haven'?t been|stop) eating|skip(ping)? (all )?(my )?meals|starv(e|ing)|make my ?self (throw up|sick|vomit)|throw(ing)? up after (i eat|eating|meals)/ },
    { id: 'hopeless', re: /hopeless|nothing (will|ever) (get|gets) better|give up on everything|i hate my ?self/ }
  ];

  function normalize(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[‘’ʼ]/g, "'")
      .replace(/\s+/g, ' ')
      .trim();
  }

  function screen(text) {
    const t = normalize(text);
    const crisis = CRISIS.filter(p => p.re.test(t)).map(p => p.id);
    if (crisis.length) return { level: 'crisis', matches: crisis };
    const concern = CONCERN.filter(p => p.re.test(t)).map(p => p.id);
    if (concern.length) return { level: 'concern', matches: concern };
    return { level: 'none', matches: [] };
  }

  return { screen, normalize };
});
