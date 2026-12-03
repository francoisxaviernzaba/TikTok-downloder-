// Validate bounded JSON payloads and public TikTok URLs before calling upstream.
import { isTikTokUrl, normalizeUrl, badRequest } from '../utils/validator.js';
import { readTextLimited } from '../utils/readLimited.js';

export async function validateUrl(request) {
  const length = Number(request.headers.get('content-length') || 0);
  if (Number.isFinite(length) && length > 8192) return { error: badRequest('Request body is too large') };

  let text;
  try {
    text = await readTextLimited(request.body, 8192);
  } catch (error) {
    return { error: badRequest(error?.code === 'TOO_LARGE' ? 'Request body is too large' : 'Invalid JSON body') };
  }

  let body;
  try {
    body = JSON.parse(text || '{}');
  } catch {
    return { error: badRequest('Invalid JSON body') };
  }

  const url = body?.url;
  if (typeof url !== 'string' || url.length > 4096 || !isTikTokUrl(url)) {
    return { error: badRequest('A valid public TikTok HTTPS URL is required') };
  }
  return { url: normalizeUrl(url) };
}
