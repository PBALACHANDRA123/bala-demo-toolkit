import page from './index.html';
import css from './style.css';
import client from './ui.client';
import {cards, byId} from '../demos/catalog.mjs';

const VERSION = '1.0.0';
const MAX_BODY = 65536;
const SECURITY = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Content-Security-Policy': "default-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
  'Cache-Control': 'no-store'
};
const assets = new Map([
  ['/', [page, 'text/html']],
  ['/app.js', [client, 'text/javascript']],
  ['/style.css', [css, 'text/css']]
]);
const json = (value, status = 200) => Response.json(value, {status, headers: SECURITY});
const hits = new Map();
function limited(key, limit, windowMs) {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || now > entry.reset) { hits.set(key, {count: 1, reset: now + windowMs}); return false; }
  entry.count += 1;
  return entry.count > limit;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const rid = crypto.randomUUID();
    try {
      if (request.method === 'GET' && assets.has(url.pathname)) {
        const [body, type] = assets.get(url.pathname);
        return new Response(body, {headers: {...SECURITY, 'Content-Type': `${type}; charset=utf-8`}});
      }
      if (url.pathname === '/health') {
        return json({ok: true, service: 'demo-toolkit', version: VERSION, demos: cards().length});
      }
      if (url.pathname === '/api/demos' && request.method === 'GET') {
        return json({demos: cards()});
      }
      const match = /^\/api\/([a-z]+)\/run$/.exec(url.pathname);
      if (match && request.method === 'POST') {
        const demo = byId.get(match[1]);
        if (!demo) return json({error: 'Unknown demo.', requestId: rid}, 404);
        if (limited(request.headers.get('cf-connecting-ip') || 'local', 60, 60000)) {
          return json({error: 'That is a lot of requests. Give it a minute.', requestId: rid}, 429);
        }
        const type = (request.headers.get('content-type') || '').split(';')[0].trim();
        if (type !== 'application/json') return json({error: 'Use application/json.', requestId: rid}, 415);
        const text = await request.text();
        if (!text.length) return json({error: 'Expected a JSON body.', requestId: rid}, 400);
        if (text.length > MAX_BODY) return json({error: 'Body must contain 1-65536 bytes.', requestId: rid}, 413);
        let payload;
        try { payload = JSON.parse(text); } catch { return json({error: 'Body is not valid JSON.', requestId: rid}, 400); }
        const result = await demo.run(payload);
        return json(result);
      }
      if (url.pathname.startsWith('/api/')) return json({error: 'Unknown route.', requestId: rid}, 404);
      return json({error: 'Unknown route.', requestId: rid}, 404);
    } catch (error) {
      const message = String(error?.message || error);
      if (/Expected an object|Provide|must be|Unknown|Choose|invalid|Invalid|Phase|No GPU|Depth|Quota|rate|tokens/.test(message)) {
        return json({error: message, requestId: rid}, 400);
      }
      console.error(JSON.stringify({rid, error: String(error?.stack || error)}));
      return json({error: 'Something went wrong.', requestId: rid}, 500);
    }
  }
};
