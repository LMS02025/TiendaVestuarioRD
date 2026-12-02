// Service worker de Vestuario RD Girls.
// Recibe las fotos compartidas desde WhatsApp (u otra app) cuando la tienda está instalada
// en el celular, las guarda temporalmente y abre la tienda para publicarlas.
const SHARE_CACHE = 'vrg-compartido';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method === 'POST' && url.pathname === '/compartir') {
    e.respondWith((async () => {
      let n = 0;
      try {
        const form = await e.request.formData();
        const files = form.getAll('fotos').filter((f) => f && f.size);
        const cache = await caches.open(SHARE_CACHE);
        for (const k of await cache.keys()) await cache.delete(k);
        for (const f of files.slice(0, 20)) {
          await cache.put(`/compartido/${n++}`, new Response(f, { headers: { 'content-type': f.type || 'image/jpeg' } }));
        }
      } catch (err) { /* si falla, se abre la tienda sin fotos */ }
      return Response.redirect(`/?compartido=${n}`, 303);
    })());
  }
});
