// TiktMeta API entry (Cloudflare Workers, API-only).
import { downloadVideo } from './routes/download-video.js';
import { downloadMusic } from './routes/download-music.js';
import { downloadPhoto } from './routes/download-photo.js';
import { postDetail } from './routes/post-detail.js';
import { userInfo } from './routes/user-info.js';
import { transcript } from './routes/transcript.js';
import { health } from './routes/health.js';
import { rateLimit } from './middlewares/rateLimit.js';
import { json } from './utils/response.js';

const ROUTES = {
  '/api/download-video': downloadVideo,
  '/api/download-music': downloadMusic,
  '/api/download-photo': downloadPhoto,
  '/api/post-detail': postDetail,
  '/api/user-info': userInfo,
  '/api/transcript': transcript,
  '/api/health': health,
  '/health': health,
};

function allowedOrigins(env) {
  const configured = String(env.CORS_ORIGINS || 'https://tiktmeta.com,https://www.tiktmeta.com');
  return new Set(configured.split(',').map((value) => value.trim()).filter(Boolean));
}

function withCors(response, request, env) {
  const headers = new Headers(response.headers);
  const origin = request.headers.get('Origin');
  if (origin && allowedOrigins(env).has(origin)) headers.set('Access-Control-Allow-Origin', origin);
  headers.set('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  headers.append('Vary', 'Origin');
  headers.set('X-Content-Type-Options', 'nosniff');
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') {
      return withCors(new Response(null, { status: 204 }), request, env);
    }

    // Keep the lightweight discovery endpoint available for deployment checks.
    if (request.method === 'GET' && (url.pathname === '/' || url.pathname === '/api')) {
      return withCors(json({
        ok: true,
        name: 'TiktMeta API',
        upstream: (env.TIKLIVE_API_KEY || env.DOWNLOAD_API_KEY) ? 'configured' : 'missing',
        endpoints: Object.keys(ROUTES).filter((path) => path !== '/health'),
      }), request, env);
    }

    const handler = ROUTES[url.pathname];
    if (!handler) return withCors(json({ ok: false, error: 'Not found' }, 404), request, env);

    const isHealth = url.pathname === '/api/health' || url.pathname === '/health';
    if (isHealth) {
      if (request.method !== 'GET') {
        return withCors(json({ ok: false, error: 'Method not allowed' }, 405), request, env);
      }
      return withCors(await health(request, env), request, env);
    }
    if (request.method !== 'POST') {
      return withCors(json({ ok: false, error: 'Method not allowed' }, 405), request, env);
    }

    // Apply one shared allowance to every provider-backed endpoint, not only video.
    if (!isHealth) {
      const limit = await rateLimit(request, env);
      if (limit.unavailable) {
        return withCors(json({ ok: false, error: 'API protection is not configured. Please contact the site administrator.' }, 503), request, env);
      }
      if (!limit.ok) {
        return withCors(json({ ok: false, error: 'Rate limit exceeded. Please try again shortly.' }, 429), request, env);
      }
    }

    try {
      return withCors(await handler(request, env), request, env);
    } catch (error) {
      console.error('API route failed:', error?.code || error?.name || 'unknown');
      return withCors(json({ ok: false, error: 'The service is temporarily unavailable. Please try again.' }, 502), request, env);
    }
  },
};
