# HaniaTravel

Family trip planning for anywhere in the world: travelers and destination, flight, leaving home, a day-by-day route, budget, sharing and a trip video. Live at https://travel.hania360.com

- `public/index.html` the app, one page with no build step.
- `src/worker.js` the server: a Cloudflare Worker with a D1 database.
- `migrations/` the database schema.
- `tests/` server tests. Run with `npm test` (Node 22).

## Deploy

Every push to `main` runs the tests and then deploys to Cloudflare. The deploy creates the `haniatravel` D1 database if it does not exist.

Set these once in GitHub, under Settings, Secrets and variables, Actions:

| Secret | Where from |
|---|---|
| `CLOUDFLARE_API_TOKEN` | Cloudflare, My Profile, API Tokens. Edit rights for Workers Scripts, D1 and Workers AI |
| `CLOUDFLARE_ACCOUNT_ID` | Shown on the Workers page of the account |

The custom domain `travel.hania360.com` is attached by the route in `wrangler.jsonc` on the first deploy.

## Data sources

Every source is optional. Without its key the endpoint answers `available: false` and the app falls back to an estimate or an outside link. Set them in Cloudflare, on the Worker, under Settings, Variables and Secrets.

| Secret | What it enables | Without it |
|---|---|---|
| `ADMIN_KEY` | Editor sign-in in the Community tab: approval queue, clicks and usage | No editor sign-in |
| `TRAVELPAYOUTS_TOKEN` | Flight list with prices from the last two days | A Skyscanner link only |
| `GOOGLE_KEY` | Drive time to the airport with traffic (Routes API) | Manual drive time from a maps app |

`GOOGLE_MONTHLY_CAP` in `wrangler.jsonc` stops calls to Google at 4,500 a month, under the free tier. `AI_DAILY_CAP` limits model calls to 300 a day.

## Health check

`/api/health` shows which sources are connected.

## Privacy and affiliate links

The app stores the trip on the traveler's own device and, only when sharing is used, on the server. Affiliate links (flights, hotels, tours, data plans) are marked as partner links in the app and never change the price.
