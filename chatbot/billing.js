// KindSkin Premium payments, through MyFatoorah (Kuwait: KNET, Visa/Mastercard, Apple Pay).
//
// Used by worker.js. Premium is a 30-day pass: the first month costs less,
// after that each month is bought again (nothing renews by itself).
//
//   1. POST /billing/checkout  (logged in)  → the server asks MyFatoorah for a payment page
//                                             and sends the browser there
//   2. the person pays on MyFatoorah's page (we never see card or KNET details)
//   3. GET  /billing/return?paymentId=…     → MyFatoorah sends them back here; the server
//                                             asks MyFatoorah "was this really paid?" and only
//                                             then adds 30 days of Premium to their account
//   4. GET  /billing/status    (logged in)  → { premium, until, introUsed, payments }
//
// Saved in the USERS storage:
//   invoice:<InvoiceId>   { username, kind, amount, created, paidAt? }
//   premium:<username>    { until, introUsed, history: [{ invoiceId, amount, at }] }
//
// Settings (Cloud Run secrets / env vars; see set-payment-key.ps1):
//   MYFATOORAH_TOKEN   the API token from your MyFatoorah account (test or live)
//   MYFATOORAH_BASE    https://apitest.myfatoorah.com (test, the default) or https://api.myfatoorah.com (live, Kuwait)
// Without a token, checkout answers "payments_not_configured" and nobody gets Premium for free.

// The first month is free (POST /billing/free-month, once per account). After that: just 0.950 KD per 30 days.
// Until a MyFatoorah key is added, POST /billing/test-pay is a PLACEHOLDER payment (student project:
// no real money) that adds the 30 days, so the whole Premium flow can be shown.
export const PRICES = { introKwd: 0, monthKwd: 0.95, days: 30 };   // keep in step with PRICING in js/ks-premium.js
const DAY = 86_400_000;

async function myFatoorah(env, path, body) {
  const base = (env.MYFATOORAH_BASE || 'https://apitest.myfatoorah.com').replace(/\/+$/, '');
  const res = await fetch(base + path, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + env.MYFATOORAH_TOKEN, 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.IsSuccess) {
    console.error(`MyFatoorah ${path} failed (${res.status}):`, data.Message || '', JSON.stringify(data.ValidationErrors || ''));
    return null;
  }
  return data.Data;
}

const premiumOf = async (env, username) => (await env.USERS.get('premium:' + username, 'json')) || { until: 0, introUsed: false, history: [] };

function statusOf(p) {
  return { premium: p.until > Date.now(), until: p.until || 0, introUsed: !!p.introUsed, payments: (p.history || []).length };
}

export async function handleBilling(request, env, url, json, username) {
  const path = url.pathname;

  /* ── Coming back from MyFatoorah's payment page (a normal browser visit, no log-in token) ── */
  if (path === '/billing/return' && request.method === 'GET') {
    const back = result => Response.redirect(new URL('/app.html#premium-' + result, url.origin).toString(), 302);
    const paymentId = url.searchParams.get('paymentId') || url.searchParams.get('Id') || '';
    if (!env.MYFATOORAH_TOKEN || !/^[A-Za-z0-9-]{1,80}$/.test(paymentId)) return back('failed');
    const info = await myFatoorah(env, '/v2/GetPaymentStatus', { Key: paymentId, KeyType: 'PaymentId' });
    if (!info || info.InvoiceStatus !== 'Paid') return back('failed');

    const key = 'invoice:' + info.InvoiceId;
    const invoice = await env.USERS.get(key, 'json');
    // Only invoices this server created, for the same person and the same amount.
    if (!invoice || invoice.username !== info.CustomerReference || Math.abs(Number(info.InvoiceValue) - invoice.amount) > 0.0005) return back('failed');
    if (!invoice.paidAt) {
      const p = await premiumOf(env, invoice.username);
      const from = Math.max(Date.now(), p.until || 0);   // buying early adds on to the days left
      p.until = from + PRICES.days * DAY;
      if (invoice.kind === 'intro') p.introUsed = true;
      p.history = [...(p.history || []), { invoiceId: info.InvoiceId, amount: invoice.amount, at: Date.now() }].slice(-50);
      await env.USERS.put('premium:' + invoice.username, JSON.stringify(p));
      await env.USERS.put(key, JSON.stringify({ ...invoice, paidAt: Date.now() }));
    }
    return back('done');
  }

  /* ── Everything else needs a logged-in person ── */
  if (!username) return json({ error: 'not_logged_in' }, 401);

  if (path === '/billing/status' && request.method === 'GET') {
    return json({ ok: true, ...statusOf(await premiumOf(env, username)), paymentsOn: !!env.MYFATOORAH_TOKEN });
  }

  // Adds 30 days (on top of any days left) and remembers why.
  async function addMonth(kind, amount) {
    const p = await premiumOf(env, username);
    p.until = Math.max(Date.now(), p.until || 0) + PRICES.days * DAY;
    if (kind === 'free') p.introUsed = true;
    p.history = [...(p.history || []), { invoiceId: kind, amount, at: Date.now() }].slice(-50);
    await env.USERS.put('premium:' + username, JSON.stringify(p));
    return json({ ok: true, ...statusOf(p) });
  }

  // The free first month: one per account, no payment.
  if (path === '/billing/free-month' && request.method === 'POST') {
    if ((await premiumOf(env, username)).introUsed) return json({ error: 'free_month_used' }, 409);
    return addMonth('free', 0);
  }

  // Placeholder payment while real payments are off (student project: no money changes hands).
  if (path === '/billing/test-pay' && request.method === 'POST') {
    if (env.MYFATOORAH_TOKEN) return json({ error: 'not_found' }, 404);   // real payments are on: use checkout
    let body = {};
    try { body = await request.json(); } catch { /* empty body */ }
    if (body.parentOk !== true) return json({ error: 'parent_permission_needed' }, 400);
    return addMonth('test', PRICES.monthKwd);
  }

  if (path === '/billing/checkout' && request.method === 'POST') {
    if (!env.MYFATOORAH_TOKEN) return json({ error: 'payments_not_configured' }, 501);
    let body = {};
    try { body = await request.json(); } catch { /* empty body is fine */ }
    if (body.parentOk !== true) return json({ error: 'parent_permission_needed' }, 400);
    const p = await premiumOf(env, username);
    const kind = 'month';                // the free first month has its own button (free-month above)
    const amount = PRICES.monthKwd;      // the price is decided here, never by the browser
    const lang = body.lang === 'ar' ? 'ar' : 'en';
    const data = await myFatoorah(env, '/v2/SendPayment', {
      CustomerName: username,
      NotificationOption: 'LNK',
      InvoiceValue: amount,
      DisplayCurrencyIso: 'KWD',
      CallBackUrl: url.origin + '/billing/return',
      ErrorUrl: url.origin + '/billing/return',
      Language: lang,
      CustomerReference: username,
      UserDefinedField: kind,
      InvoiceItems: [{ ItemName: kind === 'intro' ? 'KindSkin Premium · first month (30 days)' : 'KindSkin Premium · 30 days', Quantity: 1, UnitPrice: amount }]
    });
    if (!data || !data.InvoiceURL) return json({ error: 'payment_service_error' }, 502);
    await env.USERS.put('invoice:' + data.InvoiceId, JSON.stringify({ username, kind, amount, created: Date.now() }), { expirationTtl: 90 * 86400 });
    return json({ ok: true, url: data.InvoiceURL, kind, amount });
  }

  return json({ error: 'not_found' }, 404);
}
