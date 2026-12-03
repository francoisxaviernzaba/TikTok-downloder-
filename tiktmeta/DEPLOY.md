# TiktMeta — Live Setup

The site is **live now** in this workspace at:

```
https://w5000-1075aa0c617440159a85e69d5441b18a.cloud-agent.kiloapps.ai/
```

The frontend is generated as a static site. Verify every downloader endpoint
against the current TikLive account and production Worker before launch; do not
advertise formats or actions until their upstream support has been tested.

## How it is wired

- **Frontend** (`frontend/`, static): the downloader calls `/api/download-video`
  on the same origin by default. Override with `window.TIKTMETA_API` (a base URL)
  loaded before `downloader.js` if the API is hosted separately.
- **Live sandbox server** (`generator/server.mjs`): serves the static build and
  implements `/api/*` by calling `https://api.tikliveapi.com` with the
  `X-Api-Key` header. Start with `PORT=5000 node generator/server.mjs`.
- **Cloudflare Worker backend** (`backend/`): production API. The TikLive key
  must be stored as a Worker secret, never in source control.

## Endpoints (all POST JSON `{ "url": "<tiktok url>" }`)

| Path | Returns |
| --- | --- |
| `/api/download-video` | `{ ok, links:[{label,url}] }` — HD + SD, no watermark |
| `/api/download-music` | `{ ok, links:[…] }` — MP3 audio |
| `/api/download-photo` | `{ ok, links:[…] }` — image stills |
| `/api/post-detail` | full post metadata |
| `/api/user-info` | public profile by username |
| `/api/health` | GET status |

## Deploy to Cloudflare (production)

```bash
# Backend (Workers)
cd backend
npx wrangler login
npx wrangler secret put TIKLIVE_API_KEY   # paste the key; removes need for the var
npx wrangler deploy

# Frontend (Pages) — build output is ../frontend
cd ../generator && npm install --no-audit --no-fund
npm run build
npm run build:css
npx wrangler pages deploy ../frontend --project-name=tiktmeta
```

Then set `window.TIKTMETA_API = 'https://<worker>.workers.dev'` on the Pages
project (or add a `_redirects`/Pages Function mapping `/api/*` to the Worker).

## Notes

- Each successful upstream request costs 1 TikLive credit; standard limit is
  200 req/min per key. Responses are cached 5 min when a KV `CACHE` binding exists.
- Only public TikTok posts are supported. Private/deleted content returns an error.
- Rotate the previously exposed TikLive key immediately. A key removed from the
  current files can remain visible in Git history. Add the replacement with
  `npx wrangler secret put TIKLIVE_API_KEY` from the backend directory.
- Confirm the `API_RATE_LIMITER` Durable Object/namespace binding and its ID in
  your Cloudflare account, and set production `CORS_ORIGINS` to the exact site
  origins before deployment.
- The generator build compiles Tailwind locally; production pages do not load
  the Tailwind CDN at runtime.