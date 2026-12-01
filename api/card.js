import { db, authorized, cleanCard, parseTx } from './_lib.js';

// GET /api/card?id=... -> card + latest 50 transactions
export default async function handler(req, res) {
  if (!authorized(req, res)) return;
  const id = String(req.query?.id || '');
  const r = db();
  const card = cleanCard(id, await r.hgetall(`card:${id}`));
  if (!card) return res.status(404).json({ error: 'Unknown card' });
  const tx = ((await r.lrange(`tx:${id}`, 0, 49)) || []).map(parseTx);
  res.status(200).json({ card, tx });
}
