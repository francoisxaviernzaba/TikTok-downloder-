// Shared JSON helpers. Detailed provider errors stay in server logs.
export function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });
}

export function fail(error) {
  const status = error?.code === 'NO_UPSTREAM' ? 503 : error?.code === 'UNSUPPORTED' ? 501 : 502;
  const message = error?.code === 'NO_UPSTREAM'
    ? 'The download service is not configured.'
    : error?.code === 'UNSUPPORTED'
      ? 'This feature is not supported yet.'
      : 'The download provider is temporarily unavailable. Please try again.';
  console.error('Provider request failed:', error?.code || error?.name || 'unknown');
  return json({ ok: false, error: message }, status);
}
