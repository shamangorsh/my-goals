// Lets the app open without internet.
// With internet it always takes the newest files, and keeps a copy for later.
const CACHE = 'my-goals';
const FILES = [
  './', 'css/style.css', 'manifest.webmanifest',
  ...['app', 'art', 'blog', 'config', 'data', 'defaults', 'flowers', 'health', 'i18n', 'later', 'progress', 'schedule', 'settings', 'store', 'studies', 'sync', 'time', 'today', 'ui'].map(x => `js/${x}.js`),
  ...['latin', 'latin-ext', 'cyrillic', 'vietnamese'].map(x => `fonts/manrope-${x}.woff2`),
  ...['today', 'health', 'blog', 'studies', 'later'].flatMap(x => [`img/page-${x}.webp`, `img/wide-${x}.webp`]),
  ...['pansy', 'poppy', 'ranunculus', 'sweetpea', 'iris', 'cosmos', 'columbine', 'magnolia'].map(x => `img/bloom-${x}.webp`),
  ...[1, 2, 3, 4, 5, 6, 7, 8].flatMap(x => [`img/petal-${x}.webp`, `img/face-${x}.webp`]), 'img/face-9.webp', 'img/face-10.webp',
  ...[180, 192, 512].map(x => `img/icon-${x}.png`),
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(request, { ignoreSearch: true });
    // 'no-cache' = always ask the server if there is a newer file, so updates show at once
    const fresh = fetch(request, { cache: 'no-cache' }).then(async response => {
      if (response.ok) await cache.put(request, response.clone());
      return response;
    });
    event.waitUntil(fresh.catch(() => {}));
    if (!saved) return fresh;
    // Slow or no internet: use the saved copy after 3 seconds
    const wait = new Promise(done => setTimeout(done, 3000, saved));
    return Promise.race([fresh.catch(() => saved), wait]);
  })());
});
