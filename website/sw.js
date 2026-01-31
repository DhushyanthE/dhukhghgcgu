
// Kontour Coin Service Worker
const CACHE_NAME = 'kontour-coin-v1.0.0';
const urlsToCache = [
    '/',
    '/styles/main.min.css',
    '/styles/wallet.min.css',
    '/styles/workflow.min.css',
    '/styles/roadmap.min.css',
    '/styles/realtime.min.css',
    '/styles/logo.min.css',
    '/scripts/main.js',
    '/scripts/wallet.js',
    '/scripts/workflow.js',
    '/scripts/roadmap.js',
    '/scripts/realtime.js',
    '/assets/kontour-logo.svg'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.addAll(urlsToCache))
    );
});

self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                if (response) {
                    return response;
                }
                return fetch(event.request);
            })
    );
});