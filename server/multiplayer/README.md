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
