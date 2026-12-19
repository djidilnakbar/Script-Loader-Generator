/* ScriptLoaderGenerator - service worker
 * Cache dasar + halaman offline. Tidak ada logika pembaruan (tanpa skipWaiting/postMessage).
 * Semua path dihitung dari scope pendaftaran sehingga aman di domain utama maupun subfolder.
 */
'use strict';

const CACHE_NAME = 'scriptloadergenerator-v1';
const SCOPE_URL = new URL('./', self.registration.scope);

function scoped(path) {
  return new URL(path, SCOPE_URL).href;
}

const INDEX_URL = scoped('index.html');
const OFFLINE_URL = scoped('offline.html');

// Hanya file yang benar-benar ada di proyek.
const PRECACHE_URLS = [
  scoped('./'),
  INDEX_URL,
  OFFLINE_URL,
  scoped('manifest.json'),
  scoped('icons/icon-192.png'),
  scoped('icons/icon-512.png'),
  scoped('icons/icon-maskable-512.png'),
  scoped('icons/apple-touch-icon.png')
];

function isCacheable(response) {
  return Boolean(response) && response.status === 200 && response.type === 'basic';
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.all(
        PRECACHE_URLS.map((url) => {
          return fetch(new Request(url, { cache: 'reload' })).then((response) => {
            if (!isCacheable(response)) {
              throw new Error('Gagal menyimpan ke cache: ' + url + ' (status ' + response.status + ')');
            }
            return cache.put(url, response);
          });
        })
      );
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key.indexOf('scriptloadergenerator-') === 0)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;

  // Abaikan non-GET dan permintaan lintas domain (font Google, dsb.).
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navigasi halaman: jaringan dulu, lalu cache, terakhir halaman offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (isCacheable(response) && (url.href === INDEX_URL || url.href === scoped('./'))) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(() => {
          return caches.match(request)
            .then((cached) => cached || caches.match(INDEX_URL))
            .then((cached) => cached || caches.match(OFFLINE_URL));
        })
    );
    return;
  }

  // Aset same-origin: cache dulu, jaringan sebagai cadangan.
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (isCacheable(response)) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy)).catch(() => {});
        }
        return response;
      });
    })
  );
});
