import { db, authorized } from './_lib.js';

// POST /api/tx { id, type: 'add' | 'pay', amount (cents), note? }
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!authorized(req, res)) return;

  const { id, type } = req.body || {};
  const amount = Number(req.body?.amount);
  if (!['add', 'pay'].includes(type)) return res.status(400).json({ error: 'Bad type' });
  if (!Number.isInteger(amount) || amount < 1 || amount > 1_000_000) {
    return res.status(400).json({ error: 'Bad amount' });
  }

  const r = db();
  const key = `card:${id}`;
  if (!(await r.exists(key))) return res.status(404).json({ error: 'Unknown card' });

  // HINCRBY is atomic; if a payment would go below zero, roll it back.
  let balance = await r.hincrby(key, 'balance', type === 'add' ? amount : -amount);
  if (balance < 0) {
    balance = await r.hincrby(key, 'balance', amount);
    return res.status(402).json({ error: 'Insufficient balance', balance });
  }

  const note = String(req.body?.note || '').slice(0, 60);
  await r.lpush(`tx:${id}`, JSON.stringify({ t: Date.now(), type, amount, balance, note }));
  await r.ltrim(`tx:${id}`, 0, 199);
  res.status(200).json({ balance });
}
