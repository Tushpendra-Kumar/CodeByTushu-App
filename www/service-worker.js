/**
 * CodeByTushu Mobile App - Service Worker v0.1
 * Caches core app shell for instant offline loading
 */
const CACHE_NAME = 'cbt-app-cache-v30';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './favicon.ico',
  './css/app.css',
  './js/app.js',
  './js/update-service.js',
  './js/leetcode-data.js',
  './js/courses-data.js',
  './js/blogs-data.js',
  './js/ecosystem-data.js',
  './assets/logo.png',
  './assets/icon-192.png',
  './assets/icon.png',
  './assets/apps/icons/chronabook.png',
  './assets/apps/icons/gym.svg',
  './assets/apps/icons/routine.svg',
  './assets/apps/icons/utility.svg',
  './assets/story/gubbu-logo.jpg',
  './assets/story/gubbu-banner.jpg',
  './assets/story/ramcharitmanas-ep1.jpg'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((k) => {
          if (k !== CACHE_NAME) {
            return caches.delete(k);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const reqUrl = new URL(e.request.url);
  if (reqUrl.origin !== self.location.origin) {
    e.respondWith(fetch(e.request).catch(() => caches.match(e.request)));
    return;
  }

  // Network first, falling back to cache
  e.respondWith(
    fetch(e.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const cloned = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(e.request, cloned);
          });
        }
        return networkResponse;
      })
      .catch(() => {
        return caches.match(e.request).then((cachedResponse) => {
          if (cachedResponse) return cachedResponse;
          if (e.request.destination === 'document') {
            return caches.match('./index.html');
          }
        });
      })
  );
});
