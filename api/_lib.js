import { Redis } from '@upstash/redis';

let client;
export function db() {
  if (!client) {
    client = new Redis({
      url: process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL,
      token: process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN,
    });
  }
  return client;
}
// for tests
export function setDb(c) { client = c; }

// Every request must carry the terminal PIN (if TERMINAL_PIN is set in Vercel).
export function authorized(req, res) {
  const pin = process.env.TERMINAL_PIN;
  if (!pin || req.headers['x-pin'] === pin) return true;
  res.status(401).json({ error: 'pin' });
  return false;
}

export function cleanCard(id, h) {
  if (!h || !h.name) return null;
  return { id, name: String(h.name), balance: Number(h.balance) || 0, created: Number(h.created) || 0 };
}

export function parseTx(e) {
  return typeof e === 'string' ? JSON.parse(e) : e;
}

export function newId() {
  const abc = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return Array.from(bytes, b => abc[b % abc.length]).join('');
}
