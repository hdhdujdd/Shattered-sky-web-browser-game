# Shattered Sky

3D dieselpunk RTS (Three.js) as a Cloudflare Worker: static game in `public/`, plus a Durable Object that relays room traffic for online play.

## Deploy from GitHub (no local tools needed)
1. Push this folder to a GitHub repo.
2. Cloudflare dashboard -> **Workers & Pages -> Create -> Import a repository**, pick the repo.
3. Build command: *(empty)*. Deploy command: `npx wrangler deploy`. Save and deploy.

The `wrangler.jsonc` already binds the assets and the `Room` Durable Object (free-plan compatible, SQLite-backed).

Alternative: add repo secrets `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID`; `.github/workflows/deploy.yml` deploys on every push to `main`.

## Local
`npm install && npm run dev`, then open the printed URL (open it in two tabs to try the lobby).

## Online duo co-op
Two players fight the AI together (the enemy is scaled up for two). 
1. Open the game, press **Create room**, copy the invite link (it carries the level) and send it to your friend.
2. The friend opens the link (or types the 5-letter code and presses **Join**). When the lobby says *Friend joined*, the host presses **Begin**.
3. The host's browser runs the whole simulation; the friend sends orders (move, attack, train, build, superweapons) and receives state snapshots about 8 times per second. Each player has their own HQ, credits, derricks and shop. Superweapon cooldowns are shared.

Relay API: `/api/room/new` returns a 5-letter code; clients connect to `/ws/CODE` (host adds `?host=1`). 2 players per room. Rooms live in a Durable Object and disappear when the host leaves.

## Performance
The game lowers its own quality automatically if the frame rate drops (bloom, then shadows and grass, then resolution).
