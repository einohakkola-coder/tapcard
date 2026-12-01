import { db, authorized, cleanCard, newId } from './_lib.js';

// GET    /api/cards          -> list all cards
// POST   /api/cards {name}   -> register a new card
// DELETE /api/cards?id=...   -> remove a card (lost / broken sticker)
export default async function handler(req, res) {
  if (!authorized(req, res)) return;
  const r = db();

  if (req.method === 'GET') {
    const ids = (await r.smembers('cards')) || [];
    const cards = [];
    for (const id of ids) {
      const c = cleanCard(id, await r.hgetall(`card:${id}`));
      if (c) cards.push(c);
    }
    cards.sort((a, b) => a.name.localeCompare(b.name));
    return res.status(200).json({ cards });
  }

  if (req.method === 'POST') {
    const name = String(req.body?.name || '').trim().slice(0, 40);
    if (!name) return res.status(400).json({ error: 'Name required' });
    const id = newId();
    const card = { name, balance: 0, created: Date.now() };
    await r.hset(`card:${id}`, card);
    await r.sadd('cards', id);
    return res.status(201).json({ card: { id, ...card } });
  }

  if (req.method === 'DELETE') {
    const id = String(req.query?.id || '');
    if (!id) return res.status(400).json({ error: 'id required' });
    await r.del(`card:${id}`, `tx:${id}`);
    await r.srem('cards', id);
    return res.status(200).json({ ok: true });
  }

  res.status(405).json({ error: 'Method not allowed' });
}
