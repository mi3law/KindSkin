// KindSkin server for Google Cloud Run.
//
// One server does two jobs, like a shop with a front counter and a back office:
//   • front counter: hands out the website files (index.html, app.html, js/, icons/)
//   • back office:   the API — accounts, saved data, site counters, optional AI chat
//                    (the same code as the Cloudflare version: worker.js + accounts.js)
//
//   browser ──GET /app.html──────────▶ website file
//   browser ──POST /auth/login───────▶ worker.js ──▶ accounts.js ──▶ Firestore (store.js)
//
// Because the website and the API live at the same address, the pages find
// the server by themselves (see fillInServerAddress below).
//
// Run it on your computer:   node chatbot/server.js   → http://localhost:8080
// Put it online:             deploy-google-cloud.ps1  (steps in docs/INTEGRATION.md)

import http from 'node:http';
import path from 'node:path';
import { readFile, readdir, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import worker from './worker.js';
import { makeStores } from './store.js';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');   // the KindSkin folder
const PORT = Number(process.env.PORT) || 8080;
const MAX_BODY = 2_200_000;   // a little above the 2 MB limit for saved data in accounts.js

// Only these files are public. Server code (chatbot/), docs and settings are never sent.
const PUBLIC_FILES = new Set(['index.html', 'app.html', 'manifest.json', 'sw.js']);
const PUBLIC_FOLDERS = new Set(['js', 'icons', 'css']);
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webp': 'image/webp'
};
// Addresses that belong to the API (everything in worker.js).
const API = /^\/(auth\/|billing\/|data$|account$|stats$|hit$|chat$)/;

const SECURITY_HEADERS = { 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'strict-origin-when-cross-origin' };

const stores = await makeStores();

// index.html and app.html ship with  statsEndpoint: ''  (no server).
// When this server sends them, it fills in its own address so accounts and counters switch on.
const fillInServerAddress = html => html.replace(/statsEndpoint:\s*''/, 'statsEndpoint: location.origin');

// Styles: the HTML files build their CSS in the browser with the Tailwind CDN (handy while editing).
// When tools/build-css.mjs has made css/app.css and css/index.css (Google Cloud does this while
// building, see Dockerfile), swap the CDN for that finished file: faster, and it works on every iPhone.
// A built file older than the page or the scripts is out of date (it would be missing new styles,
// like the home page preview's height), so then the CDN is used instead. Run tools/build-css.mjs to refresh it.
async function newestSource(page) {
  const files = [page + '.html', ...(await readdir(path.join(SITE, 'js'))).map(f => 'js/' + f)];
  const times = await Promise.all(files.map(f => stat(path.join(SITE, f)).then(s => s.mtimeMs, () => 0)));
  return Math.max(...times);
}
async function builtCssVersion(page) {
  try {
    const built = (await stat(path.join(SITE, 'css', page + '.css'))).mtimeMs;
    // Online (Google Cloud) the CSS is always built fresh by the Dockerfile, so trust it.
    // (Comparing file times there fails: the uploaded files keep this computer's clock.)
    if (process.env.NODE_ENV === 'production') return built.toFixed(0);
    return built >= await newestSource(page) ? built.toFixed(0) : null;
  } catch { return null; }   // not built: keep the CDN
}
function useBuiltCss(html, rel, version) {
  if (!version) return html;
  return html
    .replace(/<script src="https:\/\/cdn\.tailwindcss\.com[^"]*"><\/script>\s*<script>\s*tailwind\.config[\s\S]*?<\/script>/,
      `<link rel="stylesheet" href="css/${rel.replace('.html', '')}.css?v=${version}" />`)
    .replace(/<style type="text\/tailwindcss">[\s\S]*?<\/style>/, '');
}

function publicFile(pathname) {
  let rel;
  try { rel = decodeURIComponent(pathname).replace(/^\/+/, '') || 'index.html'; } catch { return null; }
  const parts = rel.split('/');
  if (parts.some(p => !p || p.startsWith('.'))) return null;                    // no "..", no hidden files
  if (parts.length === 1 ? !PUBLIC_FILES.has(rel) : !PUBLIC_FOLDERS.has(parts[0])) return null;
  if (!TYPES[path.extname(rel)]) return null;
  return rel;
}

async function serveFile(req, res, pathname) {
  const rel = publicFile(pathname);
  let body = null;
  if (rel) { try { body = await readFile(path.join(SITE, rel)); } catch { /* not found */ } }
  if (!body) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', ...SECURITY_HEADERS });
    return res.end('Not found');
  }
  const ext = path.extname(rel);
  if (ext === '.html') body = Buffer.from(useBuiltCss(fillInServerAddress(body.toString('utf8')), rel, await builtCssVersion(rel.replace('.html', ''))));
  // Pages and the service worker: always check for a newer copy. Scripts/icons: keep for 5 minutes.
  const cache = ext === '.html' || rel === 'sw.js' || rel === 'manifest.json' ? 'no-cache' : 'public, max-age=300';
  // A "fingerprint" of the file. If the browser already has this exact copy, answer "not changed" (304)
  // instead of sending it all again — like a teacher saying "you already have this worksheet".
  const etag = '"' + createHash('sha1').update(body).digest('base64url').slice(0, 20) + '"';
  const headers = { 'Content-Type': TYPES[ext], 'Cache-Control': cache, ETag: etag, Vary: 'Accept-Encoding', ...SECURITY_HEADERS };
  if (req.headers['if-none-match'] === etag) { res.writeHead(304, headers); return res.end(); }
  // Text files shrink to about a third when zipped (gzip), so they download much faster.
  if (ext !== '.png' && ext !== '.webp' && /\bgzip\b/.test(req.headers['accept-encoding'] || '')) {
    body = zipped(etag, body);
    headers['Content-Encoding'] = 'gzip';
  }
  res.writeHead(200, { ...headers, 'Content-Length': body.length });
  res.end(req.method === 'HEAD' ? undefined : body);
}
// Zip each file once and remember it (files don't change while the server runs).
const ZIPPED = new Map();
function zipped(etag, body) {
  if (!ZIPPED.has(etag)) ZIPPED.set(etag, gzipSync(body));
  return ZIPPED.get(etag);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []; let size = 0;
    req.on('data', c => { size += c.length; if (size > MAX_BODY) { reject(Object.assign(new Error('too big'), { status: 413 })); req.destroy(); } else chunks.push(c); });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

// Turn Node's request into the standard Request that worker.js expects, then send its answer back.
async function serveApi(req, res, url) {
  const proto = String(req.headers['x-forwarded-proto'] || 'http').split(',')[0].trim();
  const ownOrigin = `${proto}://${req.headers.host}`;

  const headers = new Headers();
  for (const [k, v] of Object.entries(req.headers)) if (typeof v === 'string') headers.set(k, v);
  // Browsers leave out "Origin" on same-site GETs; the page came from us, so fill it in.
  if (!headers.has('origin') && req.headers['sec-fetch-site'] === 'same-origin') headers.set('origin', ownOrigin);
  // worker.js rate-limits by visitor IP. Cloud Run's front door adds the real IP last in X-Forwarded-For.
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',').map(s => s.trim()).filter(Boolean);
  headers.set('CF-Connecting-IP', forwarded.at(-1) || req.socket.remoteAddress || 'unknown');

  const hasBody = !['GET', 'HEAD', 'OPTIONS'].includes(req.method);
  const request = new Request(new URL(url.pathname + url.search, ownOrigin), { method: req.method, headers, body: hasBody ? await readBody(req) : undefined });

  const env = {
    ...stores,
    // This server's own address is always allowed; add others (e.g. a GitHub Pages copy) in ALLOWED_ORIGINS.
    ALLOWED_ORIGINS: [ownOrigin, process.env.ALLOWED_ORIGINS || ''].join(','),
    ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
    MYFATOORAH_TOKEN: process.env.MYFATOORAH_TOKEN,   // Premium payments (billing.js)
    MYFATOORAH_BASE: process.env.MYFATOORAH_BASE
  };
  const response = await worker.fetch(request, env);
  const body = Buffer.from(await response.arrayBuffer());
  res.writeHead(response.status, { ...Object.fromEntries(response.headers), ...SECURITY_HEADERS });
  res.end(req.method === 'HEAD' ? undefined : body);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  try {
    if (API.test(url.pathname) || !['GET', 'HEAD'].includes(req.method)) await serveApi(req, res, url);
    else await serveFile(req, res, url.pathname);
  } catch (error) {
    console.error(`${req.method} ${url.pathname} failed:`, error);
    if (!res.headersSent) res.writeHead(error.status || 500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: error.status === 413 ? 'too_big' : 'server_error' }));
  }
});

server.listen(PORT, () => console.log(`KindSkin is running at http://localhost:${PORT}`));
// Cloud Run asks the server to stop politely before replacing it.
process.on('SIGTERM', () => server.close(() => process.exit(0)));
