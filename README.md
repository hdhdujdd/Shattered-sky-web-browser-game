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

## Online play
`/api/room/new` returns a 5-letter code; clients connect to `/ws/CODE` (host adds `?host=1`). Up to 3 players per room. Guests send to the host, the host broadcasts. Share the invite link `/?room=CODE`.
Status: lobby, rooms and relay work; syncing live gameplay between players is not built yet (hook: `window.NET.send` / `NET.onmsg`).
