/* Service Worker: macht die App nach dem ersten Laden offline nutzbar.
   Strategie: App-Dateien und CDN-Bibliotheken „stale-while-revalidate“ (sofort aus dem Cache,
   im Hintergrund aktualisieren). Anfragen an Supabase werden nie zwischengespeichert. */
const CACHE = 'formel-trainer-v1';
const CORE = [
  './', 'index.html', 'css/style.css', 'js/config.js', 'js/symbols.js', 'js/mathcore.js', 'data/aufgaben.js',
  'js/storage.js', 'js/app.js', 'manifest.webmanifest', 'icon.svg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.hostname.endsWith('supabase.co') || url.hostname.endsWith('supabase.in')) return; // Datenbank nie cachen
  const sameOrigin = url.origin === self.location.origin;
  const cdn = url.hostname === 'cdn.jsdelivr.net';
  if (!sameOrigin && !cdn) return;
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const cached = await cache.match(req, { ignoreSearch: sameOrigin });
    const fresh = fetch(req).then((res) => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
      return res;
    }).catch(() => cached);
    return cached || fresh;
  }));
});
