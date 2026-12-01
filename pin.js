import { db, authorized, validPin, hashPin } from './_lib.js';

// POST /api/pin { id, pin } -> set a new card PIN (also unlocks a locked card)
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!authorized(req, res)) return;
  const id = String(req.body?.id || '');
  const pin = String(req.body?.pin ?? '');
  if (!validPin(pin)) return res.status(400).json({ error: 'PIN must be 4–6 digits' });
  const r = db();
  if (!(await r.exists(`card:${id}`))) return res.status(404).json({ error: 'Unknown card' });
  await r.hset(`card:${id}`, { pinHash: await hashPin(id, pin), pinFails: 0 });
  res.status(200).json({ ok: true });
}
