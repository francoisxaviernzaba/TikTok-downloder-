// Use Cloudflare's native Rate Limiting binding. This binding is local to a
// Cloudflare location and approximate; use a Durable Object for strict global quotas.
export async function rateLimit(request, env) {
  const ip = request.headers.get('cf-connecting-ip');
  if (!ip || !env.API_RATE_LIMITER || typeof env.API_RATE_LIMITER.limit !== 'function') {
    return { ok: false, unavailable: true };
  }
  try {
    const result = await env.API_RATE_LIMITER.limit({ key: `ip:${ip}` });
    return { ok: Boolean(result?.success), unavailable: false };
  } catch {
    // Do not call a paid upstream API when protection cannot be evaluated.
    return { ok: false, unavailable: true };
  }
}
