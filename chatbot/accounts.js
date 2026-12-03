// KindSkin accounts: sign up, log in, and keep each person's saved data.
//
// Used by worker.js. Everything is stored in the USERS storage (Cloudflare KV):
//   user:<username>      → { salt, hash, created }   (the password itself is never stored)
//   session:<token>      → username                   (expires after 60 days)
//   data:<username>      → { savedAt, keys: { kindSkinLogs: "…", kindSkinProfile: "…", … } }
//
// Routes (all need a website from ALLOWED_ORIGINS):
//   POST   /auth/signup   { username, password }  → { username, token }
//   POST   /auth/login    { username, password }  → { username, token }
//   POST   /auth/logout   (Authorization: Bearer <token>)
//   GET    /data          (token)                 → { data: { savedAt, keys } | null }
//   PUT    /data          (token) { data: { kindSkin…: "…" } }
//   DELETE /account       (token)                 → deletes the account and all its data
//
// Usernames only — no email — because users are teens. That also means a
// forgotten password can't be reset, so the sign-up screen says so.

const enc = new TextEncoder();
const USERNAME = /^[a-z0-9_.]{3,24}$/;
const ITERATIONS = 100000;          // PBKDF2 rounds (the most Cloudflare allows)
const SESSION_DAYS = 60;
const MAX_DATA_CHARS = 2_000_000;   // about 2 MB of check-ins is many years of use

const toB64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
const fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const randomHex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');

// A slow, salted hash: even if the storage leaked, passwords can't be read back.
async function hashPassword(password, saltB64) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromB64(saltB64), iterations: ITERATIONS }, key, 256);
  return toB64(bits);
}
// Compare without leaking timing information.
function sameText(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function readBody(request) {
  try { return await request.json(); } catch { return null; }
}

// Who is logged in? (also used by billing.js)
export async function userFromToken(request, env) {
  const token = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  const username = /^[0-9a-f]{64}$/.test(token) ? await env.USERS.get('session:' + token) : null;
  return username && (await env.USERS.get('user:' + username)) ? username : null;   // the account may have been deleted
}

export async function handleAccount(request, env, url, json) {
  if (!env.USERS) return json({ error: 'accounts_not_configured' }, 501);
  const path = url.pathname;

  /* ── Sign up / log in ── */
  if (request.method === 'POST' && (path === '/auth/signup' || path === '/auth/login')) {
    const body = await readBody(request);
    if (!body) return json({ error: 'bad_json' }, 400);
    const username = String(body.username || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!USERNAME.test(username)) return json({ error: 'bad_username' }, 400);
    if (password.length < 8 || password.length > 200) return json({ error: 'bad_password' }, 400);

    const userKey = 'user:' + username;
    const user = await env.USERS.get(userKey, 'json');
    if (path === '/auth/signup') {
      if (user) return json({ error: 'username_taken' }, 409);
      await Promise.all([env.USERS.delete('data:' + username), env.USERS.delete('premium:' + username)]);   // never inherit anything from an old, deleted account
      const salt = toB64(crypto.getRandomValues(new Uint8Array(16)));
      await env.USERS.put(userKey, JSON.stringify({ salt, hash: await hashPassword(password, salt), created: Date.now() }));
    } else if (!user || !sameText(await hashPassword(password, user.salt), user.hash)) {
      return json({ error: 'wrong_login' }, 401);   // same message for "no such user" and "wrong password"
    }
    const token = randomHex(32);
    await env.USERS.put('session:' + token, username, { expirationTtl: SESSION_DAYS * 86400 });
    return json({ ok: true, username, token });
  }

  /* ── Everything else needs a logged-in session ── */
  const token = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '').trim();
  const username = /^[0-9a-f]{64}$/.test(token) ? await env.USERS.get('session:' + token) : null;
  if (!username || !(await env.USERS.get('user:' + username))) return json({ error: 'not_logged_in' }, 401);   // the account may have been deleted

  if (path === '/auth/logout' && request.method === 'POST') {
    await env.USERS.delete('session:' + token);
    return json({ ok: true });
  }

  if (path === '/data' && request.method === 'GET') {
    const data = await env.USERS.get('data:' + username, 'json');
    return json({ ok: true, username, data: data || null });
  }

  if (path === '/data' && request.method === 'PUT') {
    const text = await request.text();
    if (text.length > MAX_DATA_CHARS) return json({ error: 'too_big' }, 413);
    let body;
    try { body = JSON.parse(text); } catch { return json({ error: 'bad_json' }, 400); }
    if (!body || typeof body.data !== 'object' || body.data === null || Array.isArray(body.data)) return json({ error: 'bad_data' }, 400);
    // Only KindSkin's own saved items, and only as text.
    const keys = {};
    for (const [k, v] of Object.entries(body.data)) if (/^kindSkin[A-Za-z0-9]{1,40}$/.test(k) && typeof v === 'string') keys[k] = v;
    const savedAt = Date.now();
    await env.USERS.put('data:' + username, JSON.stringify({ savedAt, keys }));
    return json({ ok: true, savedAt });
  }

  if (path === '/account' && request.method === 'DELETE') {
    await Promise.all([env.USERS.delete('user:' + username), env.USERS.delete('data:' + username), env.USERS.delete('premium:' + username), env.USERS.delete('session:' + token)]);
    return json({ ok: true });
  }

  return json({ error: 'not_found' }, 404);
}
