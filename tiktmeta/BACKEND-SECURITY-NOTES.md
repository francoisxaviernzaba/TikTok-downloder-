# TiktMeta backend security patch

This commit ports the backend hardening changes from the repaired source package.

## Included
- Provider API requests use the TIKLIVE_API_KEY Cloudflare secret, with no committed fallback.
- All provider-backed API routes share the Cloudflare rate-limit binding. Requests fail closed if protection is missing or unavailable.
- TikTok URL validation requires HTTPS and an exact supported TikTok hostname.
- Request bodies and upstream response bodies are size-limited.
- Upstream calls have a timeout and reject redirects.
- API responses avoid exposing provider error details.
- CORS reflects only configured allowed origins.
- A local development vars example is provided; actual secrets remain untracked.

## Deployment notes
Before deploying, rotate any TikLive key that was previously committed, set the replacement with `wrangler secret put TIKLIVE_API_KEY`, and verify the rate-limit namespace ID in `backend/wrangler.toml` is available in the target Cloudflare account. Configure `CORS_ORIGINS` for the production website origin(s).

This patch is limited to backend/API hardening. It does not replace the original repository's root application.
