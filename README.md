# Tap Terminal

Turns an iPhone into a terminal for your own NFC cards (NTAG stickers / cards).
Tap a card → the card's page opens → **Add money** or **Receive payment** → enter amount → confirm.

Balances live in Upstash Redis via a few Vercel functions (`/api`). A terminal PIN protects them,
so someone else tapping a card with their phone can't change anything.

## Deploy (Vercel)

1. Push this folder to a new GitHub repo and import it in Vercel (no framework, no build command).
2. Vercel project → **Storage** → add **Upstash for Redis** (Marketplace) and connect it to the project.
   It sets `KV_REST_API_URL` and `KV_REST_API_TOKEN` automatically.
3. Vercel project → **Settings → Environment Variables** → add `TERMINAL_PIN` (e.g. `4826`).
4. Redeploy.

## Add a card

1. Open the site on your iPhone, enter the PIN, type a name under **New card** → **Add**.
2. Copy the link it shows (`https://<your-app>.vercel.app/?c=XXXXXXXXXX`).
3. In the free **NFC Tools** app: Write → Add a record → URL → paste → Write → hold the sticker to the phone.

Now hold the card near the top of the iPhone (screen unlocked) and tap the notification. The card opens in Safari.

## API

| Method | Path | Body |
|---|---|---|
| GET | `/api/cards` | – |
| POST | `/api/cards` | `{ name }` |
| DELETE | `/api/cards?id=` | – |
| GET | `/api/card?id=` | – |
| POST | `/api/tx` | `{ id, type: "add" \| "pay", amount }` (amount in cents) |

All requests need header `x-pin: <TERMINAL_PIN>`. Payments that would go below 0 € are refused (HTTP 402).
