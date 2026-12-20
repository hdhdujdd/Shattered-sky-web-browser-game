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

## Long-form progression update

The current build adds a persistent commander profile (stored in the browser's local storage), campaign operation unlocks, War Bonds, XP/ranks, and three permanent upgrades:
- Supply Corps: more starting credits.
- Industrial Network: increased income and faster unit queue production.
- Fortified HQ: increased player HQ durability.

The menu now has two play styles:
- **Campaign**: complete the 20 theatres in sequence. Winning an operation unlocks the next theatre and grants XP/War Bonds.
- **Endless Front**: after destroying an enemy HQ, the enemy regroups at a new location with stronger forces. Each new front increases enemy durability, damage, economy and pressure. The run ends only when your HQ is destroyed; front records and rewards persist.

Progress is saved automatically in the same browser profile. Clearing browser site data or switching browsers/devices will not carry the local profile over.

## Visual direction

This build deliberately keeps the playable centre clear: vegetation and rocks are sharply reduced and pushed to the map perimeter; mountain ridges are shorter and farther out; only a small number of low industrial silhouettes remain at the edge. Rendering uses a lower terrain mesh budget, mobile-aware resolution and shadow settings, restrained bloom, and a smoother camera response.

Abandoned building ruins now appear across the contested centre and persist after structures are destroyed. Only a Combat Engineer can reclaim a ruin: train one from the Barracks, select it, then tap a ruin. After the engineer reaches it and completes the repair, it becomes a free forward Repair Bay. Ruins have animated embers and smoke. Explosions now add an expanding shockwave, units kick up movement dust, and weapons produce additional muzzle flashes.

Three.js and the existing UI fonts are loaded from public CDNs, so an internet connection is required when playing the hosted build. The environment remains procedural; this is not yet a photorealistic asset pack or a fully destructible city simulation.


## Visual rendering update

The renderer now starts with a higher device-pixel-ratio budget (with a mobile-aware cap), stronger anti-aliasing on desktop, higher-resolution shadow maps, more restrained full-resolution bloom, and a warmer/cooler cinematic lighting balance. Terrain shading uses smoother, more natural colour variation and a less saturated temperate palette so the opening theatre does not read as a uniformly green field. Vehicle animation includes improved suspension motion and animated tracked wheels; buildings receive subtle idle motion and their existing powered elements pulse more clearly.

The adaptive quality system remains in place for long sessions. It first removes the subtle bloom pass, then reduces shadow/vegetation cost, and only then reduces render resolution, with a clarity floor rather than forcing every device down to a 1x pixel ratio. These are procedural-rendering improvements; the game still uses its existing procedural models and does not yet include a new photogrammetry/texture asset pack.

## Stability repair (December 2026)

Fixed a runtime exception in the vehicle animation routine: it referenced an
out-of-scope `k` variable when calculating the vehicle bob amplitude. The
routine now reads the unit type from the current entity (`e.k`). This exception
could interrupt the animation/update frame as soon as moving vehicles were
processed after entering the game.

The rest of the existing project and its gameplay systems are retained.
The current game still uses its existing procedural Three.js models; a Blender
asset pipeline and Blender-authored GLB models have not been added in this
repair, so this package should not be mistaken for a photorealistic asset
replacement.

## Cinematic 3D asset upgrade

The visual upgrade adds a `public/assets/models/` GLB asset library and a Three.js GLTFLoader pipeline. The game loads detailed tank, heavy tank, artillery, buggy, infantry, headquarters, generator, refinery, Tesla tower, repair bay, radar and missile-silo models asynchronously. Existing entities are upgraded in place after their assets load; newly spawned entities use cached assets. The original procedural model remains as a fallback if an asset cannot be loaded. Team markings are recoloured for each faction, and vehicle wheels / turret pivots remain available to the existing animation and combat systems.

The renderer retains cinematic tone mapping, bloom, lighting and shadows during adaptive quality adjustment rather than disabling the major visual effects at the first performance dip. The GLB assets are generated in a Blender-compatible glTF format; Blender itself was not available in the build environment, so these are not claimed to be Blender-authored `.blend` projects.


## Visual correction update

This update reduces exposure, directional/hemisphere light intensity, fog density at gameplay distances, and bloom to prevent snow maps from clipping to white. Alpine snow now uses a blue-grey ice and snow palette with darker rock separation. The minimap now uses the active biome palette instead of a fixed green temperate palette.
