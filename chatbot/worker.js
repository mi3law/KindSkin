// KindSkin Vent Chat server (a Cloudflare Worker).
//
// Why a server? The Claude API key must stay secret. If it were inside
// index.html, anyone could copy it. This tiny server keeps the key,
// checks every message, and passes the conversation to Claude.
//
//   website (js/vent-chat.js) ──POST {messages, lang, context?}──▶ this worker ──▶ Claude API
//                                              ◀── {reply, risk} ◀──
//
// It also runs KindSkin accounts (sign up / log in / saved data, see accounts.js)
// and keeps two site counters (js/ks-stats.js), stored in Cloudflare KV:
//   POST /hit   {"event":"view"|"checkin"}   → adds 1
//   GET  /stats                              → {"views": n, "checkins": n}
// No personal data is stored — just the two totals.
//
// It runs in two places with the same code:
//   • Google Cloud Run — chatbot/server.js wraps it and stores data in Firestore (chatbot/store.js)
//   • Cloudflare       — wrangler.toml, data in Cloudflare KV
// Setup steps are in docs/INTEGRATION.md → "Put KindSkin online with Google Cloud".

import Safety from "../js/ks-safety.js";
import { SYSTEM_PROMPT } from "./system-prompt.js";
import { handleAccount, userFromToken } from "./accounts.js";
import { handleBilling } from "./billing.js";

const MODEL = "claude-opus-5-5";
const MAX_TURNS = 20;          // only the most recent messages are sent
const MAX_CHARS = 1500;        // per message
const RATE_LIMIT = 20;         // requests per minute per visitor (best-effort)
const MAX_CONTEXT = 1200;      // characters of check-in summary the app may send

const SAFE_FALLBACK =
  "I'm here with you. I couldn't put a good reply together just now — could you tell me a bit more about what's going on? " +
  "And if you're in danger, please call 112 (Kuwait) or talk to a trusted adult right away.";

// Added after the latest message when the safety screen flags it.
const SAFETY_NOTES = {
  crisis:
    "Safety screen: the latest message shows possible signs of suicide, self-harm, abuse or immediate danger. " +
    "Follow the safety steps in your instructions now: warm and calm, ask whether they are safe right now, and point them to a trusted adult, their school counselor, 112 (Kuwait), 988 (US) or findahelpline.com.",
  concern:
    "Safety screen: the latest message shows a heavy pattern (for example appearance distress taking over their days, not eating, or picking that causes injury). " +
    "Stay gentle and non-diagnostic, and encourage them to talk with a school counselor, parent or doctor."
};

const hits = new Map();   // visitor → { count, resetAt }  (resets whenever the worker restarts)
const authHits = new Map();   // stricter limit for log-in attempts, so passwords can't be guessed quickly

function rateLimited(request, map = hits, limit = RATE_LIMIT) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const now = Date.now();
  const entry = map.get(ip);
  if (!entry || now > entry.resetAt) { map.set(ip, { count: 1, resetAt: now + 60_000 }); return false; }
  entry.count += 1;
  return entry.count > limit;
}

// Accept only well-formed text messages, newest last, starting with the user.
function cleanHistory(raw) {
  if (!Array.isArray(raw)) return null;
  const messages = raw
    .filter(m => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
    .map(m => ({ role: m.role, content: m.content.trim().slice(0, MAX_CHARS) }))
    .filter(m => m.content)
    .slice(-MAX_TURNS);
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") return null;
  return messages;
}

const COUNTERS = { view: "views", checkin: "checkins" };

// Site counters. Needs the STATS KV namespace from wrangler.toml.
async function handleStats(request, env, url, cors) {
  if (!env.STATS) return json({ error: "stats_not_configured" }, 501, cors);
  if (request.method === "GET" && url.pathname === "/stats") {
    const [views, checkins] = await Promise.all(Object.values(COUNTERS).map(k => env.STATS.get(k)));
    return json({ views: Number(views) || 0, checkins: Number(checkins) || 0 }, 200, { ...cors, "Cache-Control": "public, max-age=60" });
  }
  if (request.method === "POST" && url.pathname === "/hit") {
    let event;
    try { event = JSON.parse(await request.text()).event; } catch { return json({ error: "bad_json" }, 400, cors); }
    const key = COUNTERS[event];
    if (!key) return json({ error: "unknown_event" }, 400, cors);
    const now = Number(await env.STATS.get(key)) || 0;   // simple counter: good enough for a student site
    await env.STATS.put(key, String(now + 1));
    return json({ ok: true }, 200, cors);
  }
  return json({ error: "not_found" }, 404, cors);
}

function json(body, status, cors) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...cors } });
}

export default {
  async fetch(request, env) {
    const allowed = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
    const origin = request.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : allowed[0] || "",
      "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Vary": "Origin"
    };

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    const url = new URL(request.url);
    // Accounts: sign up, log in, saved data
    if (url.pathname.startsWith("/auth/") || url.pathname === "/data" || url.pathname === "/account") {
      if (!allowed.includes(origin)) return json({ error: "origin_not_allowed" }, 403, cors);
      if (rateLimited(request, hits, 60) || (url.pathname.startsWith("/auth/") && rateLimited(request, authHits, 8))) return json({ error: "rate_limited" }, 429, cors);
      return handleAccount(request, env, url, (body, status = 200) => json(body, status, cors));
    }
    // Premium payments (billing.js). The return from MyFatoorah is a normal page visit, so it has no Origin.
    if (url.pathname.startsWith("/billing/")) {
      if (!env.USERS) return json({ error: "accounts_not_configured" }, 501, cors);
      if (url.pathname !== "/billing/return" && !allowed.includes(origin)) return json({ error: "origin_not_allowed" }, 403, cors);
      if (rateLimited(request, hits, 60)) return json({ error: "rate_limited" }, 429, cors);
      return handleBilling(request, env, url, (body, status = 200) => json(body, status, cors), await userFromToken(request, env));
    }
    if (url.pathname === "/stats" || url.pathname === "/hit") {
      if (request.method === "POST" && (!allowed.includes(origin) || rateLimited(request))) return json({ error: "not_allowed" }, 403, cors);
      return handleStats(request, env, url, cors);
    }
    if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405, cors);
    if (!allowed.includes(origin)) return json({ error: "origin_not_allowed" }, 403, cors);
    if (rateLimited(request)) return json({ error: "rate_limited" }, 429, cors);

    if (!env.ANTHROPIC_API_KEY) return json({ error: "chat_not_configured" }, 501, cors);   // optional: the tap-only Sky works without it

    let body;
    try { body = await request.json(); } catch { return json({ error: "bad_json" }, 400, cors); }
    const messages = cleanHistory(body.messages);
    if (!messages) return json({ error: "invalid_messages" }, 400, cors);

    // Screen on the server too — never trust the browser alone.
    const risk = Safety.screen(messages[messages.length - 1].content);

    // Notes for Sky, added as ONE system message after their latest message
    // (keeps the cached start of the conversation the same every turn).
    const notes = [];
    if (SAFETY_NOTES[risk.level]) notes.push(SAFETY_NOTES[risk.level]);
    if (body.lang === "ar") notes.push("The website is set to Arabic. Reply in Arabic unless they write to you in English.");
    const context = typeof body.context === "string" ? body.context.replace(/[<>]/g, "").trim().slice(0, MAX_CONTEXT) : "";
    if (context) notes.push("Their recent KindSkin check-ins (shared with their permission — use gently, see your instructions): " + context);
    const requestMessages = notes.length ? [...messages, { role: "system", content: notes.join(" ") }] : messages;

    // Loaded only when the AI chat is used, so the rest of the server starts without it.
    const { default: Anthropic } = await import("@anthropic-ai/sdk");
    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    try {
      const response = await client.beta.messages.create({
        model: MODEL,
        max_tokens: 16000,                         // room for Sky to think before a short reply
        output_config: { effort: "medium" },       // enough thinking to read the room; still quick for chat
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",                      // if a request is declined, the API retries on a fallback model
        cache_control: { type: "ephemeral" },
        system: SYSTEM_PROMPT,
        messages: requestMessages
      });

      if (response.stop_reason === "refusal") return json({ reply: SAFE_FALLBACK, risk: risk.level }, 200, cors);
      const reply = response.content.filter(b => b.type === "text").map(b => b.text).join("\n").trim();
      return json({ reply: reply || SAFE_FALLBACK, risk: risk.level }, 200, cors);
    } catch (error) {
      if (error instanceof Anthropic.RateLimitError) return json({ error: "busy" }, 503, cors);
      if (error instanceof Anthropic.APIError) {
        console.error(`Claude API error ${error.status}:`, error.message);
        return json({ error: "upstream_error" }, 502, cors);
      }
      throw error;
    }
  }
};
