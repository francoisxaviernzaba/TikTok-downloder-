// URL + payload validation helpers.
const TIKTOK_HOSTS = new Set([
  'tiktok.com', 'www.tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com', 'm.tiktok.com',
]);

export function isTikTokUrl(input) {
  try {
    const url = new URL(input);
    return url.protocol === 'https:' && TIKTOK_HOSTS.has(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function normalizeUrl(input) {
  const url = new URL(input);
  url.hash = '';
  return url.toString();
}

export function badRequest(message) {
  return new Response(JSON.stringify({ ok: false, error: message }), {
    status: 400,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}
