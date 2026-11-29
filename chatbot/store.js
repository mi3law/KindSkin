// KindSkin storage for the Google Cloud server (chatbot/server.js).
//
// worker.js and accounts.js were written for Cloudflare, where storage is a
// simple "key → text" box with three actions: get, put and delete.
// This file gives them the SAME three actions, but saves into Google's
// Firestore database instead. Think of it as a travel plug adapter:
// the plug (our code) stays the same, only the socket (the database) changes.
//
//   Firestore collection   what's inside
//   kv_stats               views, checkins                 (site counters)
//   kv_users               user:…, session:…, data:…       (accounts, see accounts.js)
//
// On your own computer (no Google Cloud), everything is kept in memory instead,
// so you can test without a database. It's wiped when the server stops.

import { gzipSync, gunzipSync } from 'node:zlib';

const BIG = 900_000;   // Firestore documents max out at 1 MB, so big saves are zipped first

// A key like "user:alice" becomes the document's name. Names can't contain "/".
const docName = key => String(key).replace(/\//g, '%2F');

function firestoreKV(db, Timestamp, collection) {
  const col = db.collection(collection);
  return {
    async get(key, type) {
      const snap = await col.doc(docName(key)).get();
      if (!snap.exists) return null;
      const d = snap.data();
      if (d.expireAt && d.expireAt.toMillis() <= Date.now()) return null;   // expired (Firestore deletes it later)
      const text = d.gz ? gunzipSync(d.gz).toString('utf8') : d.value;
      return type === 'json' ? JSON.parse(text) : text;
    },
    async put(key, value, options = {}) {
      const text = String(value);
      const doc = text.length > BIG ? { gz: gzipSync(text) } : { value: text };
      if (options.expirationTtl) doc.expireAt = Timestamp.fromMillis(Date.now() + options.expirationTtl * 1000);
      await col.doc(docName(key)).set(doc);
    },
    async delete(key) {
      await col.doc(docName(key)).delete();
    }
  };
}

function memoryKV() {
  const box = new Map();   // key → { text, expireAt }
  return {
    async get(key, type) {
      const item = box.get(key);
      if (!item || (item.expireAt && item.expireAt <= Date.now())) return null;
      return type === 'json' ? JSON.parse(item.text) : item.text;
    },
    async put(key, value, options = {}) {
      box.set(key, { text: String(value), expireAt: options.expirationTtl ? Date.now() + options.expirationTtl * 1000 : 0 });
    },
    async delete(key) { box.delete(key); }
  };
}

// Cloud Run sets K_SERVICE. USE_FIRESTORE=1 lets you try the real database from your own computer.
export async function makeStores() {
  if (process.env.K_SERVICE || process.env.USE_FIRESTORE === '1') {
    const { Firestore, Timestamp } = await import('@google-cloud/firestore');
    const db = new Firestore({ ignoreUndefinedProperties: true });
    console.log('Storage: Firestore');
    return { STATS: firestoreKV(db, Timestamp, 'kv_stats'), USERS: firestoreKV(db, Timestamp, 'kv_users') };
  }
  console.log('Storage: memory only (test mode, wiped when the server stops)');
  return { STATS: memoryKV(), USERS: memoryKV() };
}
