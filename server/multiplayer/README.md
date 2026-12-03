# Highland Trails online multiplayer (Cloudflare)

A tiny relay that lets 2–4 players drive together. Each phone runs its own vehicle physics and
sends its position about 12 times a second; this service just passes those messages around a room.
It runs on Cloudflare's free plan (Workers + Durable Objects).

## One-time setup (about 5 minutes)

1. Create a free account at https://dash.cloudflare.com/sign-up (no card needed).
2. On your computer, in this folder:
   ```
   cd server/multiplayer
   npm install
   npx wrangler login        # opens the browser; allow access
   npx wrangler deploy
   ```
   The last command prints your address, for example
   `https://highland-trails-mp.YOUR-NAME.workers.dev`.
3. Put that address in `multiplayer.json` at the root of the repo:
   ```json
   { "url": "https://highland-trails-mp.YOUR-NAME.workers.dev" }
   ```
4. Rebuild and publish as usual:
   ```
   node scripts/bundle-game.cjs && node scripts/build-site.cjs
   git add -A && git commit -m "Online multiplayer server" && git push
   npx eas-cli update --channel production --message "Online multiplayer"
   ```

Opening the address in a browser should show "Highland Trails multiplayer relay is running."

## Playing

Both players open the same map (main valley or the same mission). One taps **Online → Create room**
and shares the 4-letter code; the other taps **Online → Join**. **Go to friend** puts you right behind them.

## Free plan limits

Durable Objects on the free plan allow 100,000 requests a day. WebSocket messages count 20:1,
so two players driving use about 4,300 requests an hour, roughly 20 hours of two-player driving a day.

## Use your own domain (mp.keralagames.world)

Cloudflare can only attach a Worker to a domain whose DNS it manages. The domain stays registered
at GoDaddy; only the nameservers change.

1. Cloudflare dashboard → **Add a domain** → `keralagames.world` → **Free** plan.
2. Cloudflare imports your DNS records. Check these exist (add any that are missing), all set to
   **DNS only** (grey cloud), so GitHub Pages keeps working and keeps its HTTPS certificate:
   - `A  @  185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME  www  alanjoseph77.github.io`
3. Cloudflare shows two nameservers. In GoDaddy → keralagames.world → **Nameservers** →
   **Change** → **I'll use my own nameservers** → paste both → Save.
4. Wait until Cloudflare says the domain is **Active** (usually under an hour, sometimes up to 24 hours).
5. In `wrangler.toml`, remove the `#` in front of the `routes = ...` line, then run `npx wrangler deploy`.
6. Set `multiplayer.json` to `{ "url": "https://mp.keralagames.world" }`, rebuild and publish.
