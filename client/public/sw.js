// Lets the app open without a connection. It never stores anything from /api.
const CACHE = 'electionsaathi-1', LIMIT = 80;

self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE), page = await fetch('/', { cache: 'no-store' }), html = await page.clone().text();
  await cache.put('/', page); await cache.addAll(['/favicon.svg', ...new Set(html.match(/\/assets\/[^"']+/g) ?? [])]); await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k); await self.clients.claim(); })()));

async function page(request) {
  try { const res = await fetch(request); if (res.ok && res.headers.get('content-type')?.includes('text/html')) await (await caches.open(CACHE)).put('/', res.clone()); return res; }
  catch { return (await caches.match('/')) ?? Response.error(); }
}
// Built files have a new name whenever they change, so a stored copy is always right.
async function asset(request) {
  const cache = await caches.open(CACHE), hit = await cache.match(request); if (hit) return hit;
  const res = await fetch(request); if (res.ok) { await cache.put(request, res.clone()); const keys = await cache.keys(); if (keys.length > LIMIT) await cache.delete(keys.find(k => k.url.includes('/assets/'))); } return res;
}
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url); if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  if (e.request.mode === 'navigate') e.respondWith(page(e.request)); else if (url.pathname.startsWith('/assets/') || url.pathname === '/favicon.svg') e.respondWith(asset(e.request));
});
