// KindSkin Vent Chat server (a Cloudflare Worker).
//
// Why a server? The Claude API key must stay secret. If it were inside
// index.html, anyone could copy it. This tiny server keeps the key,
// checks every message, and passes the conversation to Claude.
//
//   website (js/vent-chat.js) ──POST {messages}──▶ this worker ──▶ Claude API
//                                              ◀── {reply, risk} ◀──
//
// Setup steps are in docs/INTEGRATION.md → "Deploy the Vent chat server".

import Anthropic from "@anthropic-ai/sdk";
import Safety from "../js/ks-safety.js";
import { SYSTEM_PROMPT } from "./system-prompt.js";

const MODEL = "claude-opus-5-5";
const MAX_TURNS = 20;          // only the most recent messages are sent
const MAX_CHARS = 1500;        // per message
const RATE_LIMIT = 20;         // requests per minute per visitor (best-effort)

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

function rateLimited(request) {
  const ip = request.headers.get("CF-Connecting-IP") || "unknown";
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || now > entry.resetAt) { hits.set(ip, { count: 1, resetAt: now + 60_000 }); return false; }
  entry.count += 1;
  return entry.count > RATE_LIMIT;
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

function json(body, status, cors) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...cors } });
}

export default {
  async fetch(request, env) {
    const allowed = (env.ALLOWED_ORIGINS || "").split(",").map(s => s.trim()).filter(Boolean);
    const origin = request.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": allowed.includes(origin) ? origin : allowed[0] || "",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Vary": "Origin"
    };

    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
    if (request.method !== "POST") return json({ error: "method_not_allowed" }, 405, cors);
    if (!allowed.includes(origin)) return json({ error: "origin_not_allowed" }, 403, cors);
    if (rateLimited(request)) return json({ error: "rate_limited" }, 429, cors);

    let body;
    try { body = await request.json(); } catch { return json({ error: "bad_json" }, 400, cors); }
    const messages = cleanHistory(body.messages);
    if (!messages) return json({ error: "invalid_messages" }, 400, cors);

    // Screen on the server too — never trust the browser alone.
    const risk = Safety.screen(messages[messages.length - 1].content);
    const note = SAFETY_NOTES[risk.level];
    const requestMessages = note ? [...messages, { role: "system", content: note }] : messages;

    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY });
    try {
      const response = await client.beta.messages.create({
        model: MODEL,
        max_tokens: 4096,
        output_config: { effort: "low" },          // chat replies are short; low effort keeps them fast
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
