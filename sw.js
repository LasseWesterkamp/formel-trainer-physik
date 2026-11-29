/* Service Worker: macht die App nach dem ersten Laden offline nutzbar.
   Strategie: eigene App-Dateien „network-first“ (Updates kommen sofort an, offline aus dem Cache),
   CDN-Bibliotheken „stale-while-revalidate“. Anfragen an Supabase werden nie zwischengespeichert. */
const CACHE = 'formel-trainer-v2';
const CORE = [
  './', 'index.html', 'css/style.css', 'js/config.js', 'js/symbols.js', 'js/mathcore.js', 'data/aufgaben.js',
  'js/storage.js', 'js/app.js', 'manifest.webmanifest', 'icon.svg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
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
    if (sameOrigin) {
      // App-Dateien: erst Netzwerk (immer aktuell, am HTTP-Cache vorbei), offline aus dem Cache
      try {
        const res = await fetch(req, { cache: 'no-cache' });
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      } catch (err) {
        const cached = await cache.match(req, { ignoreSearch: true });
        if (cached) return cached;
        throw err;
      }
    }
    // Bibliotheken vom CDN (versioniert): sofort aus dem Cache, im Hintergrund aktualisieren
    const cached = await cache.match(req);
    const fresh = fetch(req).then((res) => {
      if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
      return res;
    }).catch(() => cached);
    return cached || fresh;
  }));
});
