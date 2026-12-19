const CACHE_NAME = 'careeros-v6';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './css/tokens.css',
  './css/layout.css',
  './css/components.css',
  './js/app.js',
  './js/data/roadmap.js',
  './js/data/seeds.js',
  './js/engine/store.js',
  './js/engine/adaptive.js',
  './js/engine/routine.js',
  './js/engine/mentor.js',
  './js/engine/analytics.js',
  './js/ui/icons.js',
  './js/ui/charts.js',
  './js/ui/toast.js',
  './js/ui/cmdk.js',
  './js/ui/markdown.js',
  './js/views/dashboard.js',
  './js/views/roadmap.js',
  './js/views/journal.js',
  './js/views/mentor.js',
  './js/views/routine.js',
  './js/views/analytics.js',
  './js/views/projects.js',
  './js/views/interviews.js',
  './js/views/notes.js',
  './js/views/calendar.js',
  './js/views/settings.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network-first for fresh dev/app updates, cache fallback for full offline PWA support
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request).then((c) => c || caches.match('./index.html')))
  );
});
