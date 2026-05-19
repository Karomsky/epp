const CACHE_NAME = 'epp-offline-v2';
const ASSETS_TO_CACHE = [
    '/',
    '/index.html',
    '/event-details.html',
    '/event-form.html',
    '/place.html',
    '/place-details.html',
    '/place-form.html',
    '/person.html',
    '/person-details.html',
    '/person-form.html',
    '/person-attendance.html',
    '/doktrina.html',
    '/migrate-to-pwa.html',
    '/styles.css',
    '/localforage.min.js',
    '/sql-wasm.js',
    '/sql-wasm.wasm',
    '/db.js',
    '/fetch-interceptor.js',
    '/manifest.json',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css',
    'https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;1,600&display=swap'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                return cache.addAll(ASSETS_TO_CACHE);
            })
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cache => {
                    if (cache !== CACHE_NAME) {
                        return caches.delete(cache);
                    }
                })
            );
        })
    );
});

self.addEventListener('fetch', event => {
    // Only intercept GET requests, ignore API calls (our interceptor handles them)
    if (event.request.method !== 'GET' || event.request.url.includes('/api/')) return;
    
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                if (response) {
                    return response;
                }
                return fetch(event.request).then(
                    function(response) {
                        if(!response || response.status !== 200 || response.type !== 'basic') {
                            return response;
                        }
                        var responseToCache = response.clone();
                        caches.open(CACHE_NAME)
                            .then(function(cache) {
                                cache.put(event.request, responseToCache);
                            });
                        return response;
                    }
                );
            })
    );
});
