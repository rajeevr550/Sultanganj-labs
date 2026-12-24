const CACHE_NAME = 'sultanganj-labs-v12';
const SHELL_ASSETS = [
  './',
  './index.html',
  './tests.html',
  './home-sample-collection-sultanganj.html',
  './full-body-checkup-sultanganj.html',
  './privacy.html',
  './favicon.ico',
  './styles.css?v=20261224c',
  './site-config.js?v=20261224c',
  './app.js?v=20261224c',
  './live-rates.js?v=20261224c',
  './manifest.webmanifest',
  './assets/favicon-48.png',
  './assets/favicon-96.png',
  './assets/favicon-192.png',
  './assets/apple-touch-icon.png',
  './assets/logo.jpg',
  './assets/hero.jpg',
  './assets/hero-square.jpg',
  './assets/hero-4x3.jpg',
  './assets/home-collection.jpg',
  './assets/health-checkup.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS).catch(() => {}))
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

function staleWhileRevalidate(req, event) {
  return caches.match(req).then((cached) => {
    const networkFetch = fetch(req)
      .then((res) => {
        if (res && (res.status === 200 || res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => null);

    if (cached) {
      if (event && event.waitUntil) event.waitUntil(networkFetch);
      return cached;
    }
    return networkFetch.then((res) => res || caches.match('./index.html'));
  });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Cache Google Fonts stylesheets & woff2 with Stale-While-Revalidate for instant typography
  if (url.origin === 'https://fonts.googleapis.com' || url.origin === 'https://fonts.gstatic.com') {
    event.respondWith(staleWhileRevalidate(req, event));
    return;
  }

  // Never cache Firestore/Auth/admin requests so live bookings, configs & reports stay fresh
  if (
    url.origin !== self.location.origin ||
    url.pathname.endsWith('admin.html') ||
    url.pathname.endsWith('admin.css') ||
    url.pathname.endsWith('admin.js') ||
    url.pathname.endsWith('admin-reports.js')
  ) {
    return;
  }

  // HTML navigations stay Network-First so new deployments appear immediately
  const isNavigation =
    req.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('.html');

  if (isNavigation) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match(req).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  // Static CSS, JS, and images load instantaneously via Stale-While-Revalidate
  event.respondWith(staleWhileRevalidate(req, event));
});
