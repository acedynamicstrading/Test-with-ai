// ÉLUME Service Worker — caches the app shell for offline launch
const CACHE = 'elume-v1';
const SHELL  = ['/', '/index.html', '/manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  // Network-first for API calls and all external model/library files
  if (e.request.url.includes('ngrok-free.dev')         ||  // Kaggle API
      e.request.url.includes('storage.googleapis.com') ||  // MediaPipe models
      e.request.url.includes('googleapis.com')         ||  // Google APIs
      e.request.url.includes('jsdelivr.net')           ||  // MediaPipe JS
      e.request.url.includes('maps.google.com')) {         // Salon booking
    e.respondWith(fetch(e.request));
    return;
  }
  e.respondWith(
    caches.match(e.request).then(cached => cached || fetch(e.request))
  );
});
