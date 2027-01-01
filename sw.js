// Opens instantly from the saved copy, then fetches updates for the next launch
const PREFIX = 'workout-builder-', CACHE = PREFIX + 'v1';
const FILES = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png',
  'fonts/saira-400.woff2', 'fonts/saira-500.woff2', 'fonts/saira-600.woff2', 'fonts/saira-semi-700.woff2'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const fresh = caches.open(CACHE).then(async c => {
    const r = await fetch(e.request.mode === 'navigate' ? './' : e.request, { cache: 'no-cache' });
    if (r.ok) await c.put(key, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => hit || fresh));
});
