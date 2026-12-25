/* RV-19 — Juego sin conexión. La página se pide primero a la red (así llega cada versión nueva);
   los archivos con huella en el nombre nunca cambian y salen de la copia guardada. */
const CACHE = 'orbi-nexus-v2';
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const page = await fetch('./', { cache: 'no-store' });
    const html = await page.clone().text();
    await cache.put('./', page);
    const files = [...html.matchAll(/(?:src|href)="(\.?\/?(?:assets|icons)\/[^"]+|\.?\/?manifest\.webmanifest)"/g)].map(m => m[1]);
    const extra = ['portada-v-fondo', 'portada-v-serpiente', 'portada-h-fondo', 'portada-h-serpiente', 'vortice', 'assault', 'red-vital', 'supervivencia', 'vital-flow'].map(n => new URL(`assets/shell/${n}.webp`, self.registration.scope).href);
    for (const css of files.filter(f => f.endsWith('.css'))) {
      const base = new URL(css, self.registration.scope), text = await (await fetch(base)).text();
      for (const m of text.matchAll(/url\(["']?([^"')]+)["']?\)/g)) if (!m[1].startsWith('data:')) extra.push(new URL(m[1], base).href);
    }
    await Promise.allSettled([...new Set([...files, ...extra])].map(f => cache.add(f)));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('orbi-nexus-') && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin) return;
  if (event.request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try { const fresh = await fetch(event.request); if (fresh.ok) await cache.put('./', fresh.clone()); return fresh; }
      catch { return (await cache.match('./')) ?? Response.error(); }
    })());
    return;
  }
  event.respondWith((async () => {
    const cache = await caches.open(CACHE), hit = await cache.match(event.request);
    if (hit) return hit;
    const fresh = await fetch(event.request);
    if (fresh.ok) await cache.put(event.request, fresh.clone());
    return fresh;
  })());
});
