/* ScriptLoaderGenerator - service worker
 * Strategi: navigasi = jaringan dulu, lalu cache, lalu offline.html.
 *           aset sama-origin = cache dulu, lalu jaringan.
 * Semua path dihitung relatif terhadap scope sehingga aman di domain utama maupun subfolder.
 */
'use strict';

var CACHE_PREFIX = 'slg-static-';
var CACHE_NAME = CACHE_PREFIX + 'v2';
var NAVIGATION_TIMEOUT_MS = 6000;

function scoped(path) {
  return new URL(path, self.registration.scope).href;
}

/* Wajib: kegagalan salah satu file ini menggagalkan install SW (sengaja, agar terlihat saat pengujian). */
var REQUIRED = [
  './',
  'offline.html',
  'manifest.json',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png'
];

/* Opsional: kegagalan tidak membatalkan install. */
var OPTIONAL = [
  'index.html',
  'icons/apple-touch-icon.png'
];

function precacheOne(cache, path, mandatory) {
  var url = scoped(path);
  return fetch(url, { cache: 'reload' }).then(function (response) {
    if (!response.ok || response.redirected) {
      throw new Error('Precache ditolak (' + response.status + (response.redirected ? ', redirect' : '') + '): ' + url);
    }
    return cache.put(url, response);
  }).catch(function (err) {
    if (mandatory) { throw err; }
    console.warn('[SW] Aset opsional dilewati:', err && err.message);
  });
}

self.addEventListener('install', function (event) {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      var jobs = REQUIRED.map(function (p) { return precacheOne(cache, p, true); })
        .concat(OPTIONAL.map(function (p) { return precacheOne(cache, p, false); }));
      return Promise.all(jobs);
    })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (key) {
        return key.indexOf(CACHE_PREFIX) === 0 && key !== CACHE_NAME;
      }).map(function (key) { return caches.delete(key); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function cacheKeyFor(url) {
  var u = new URL(url);
  u.search = '';
  u.hash = '';
  return u.href;
}

function storeIfValid(request, response) {
  if (!response || !response.ok || response.type !== 'basic' || response.redirected) { return; }
  var copy = response.clone();
  caches.open(CACHE_NAME).then(function (cache) {
    return cache.put(cacheKeyFor(request.url), copy);
  }).catch(function (err) {
    console.warn('[SW] Gagal menyimpan ke cache:', err && err.message);
  });
}

function offlineFallback(request) {
  return caches.match(cacheKeyFor(request.url)).then(function (hit) {
    return hit || caches.match(scoped('./'));
  }).then(function (hit) {
    return hit || caches.match(scoped('offline.html'));
  }).then(function (hit) {
    return hit || new Response('Offline', { status: 503, statusText: 'Offline', headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  });
}

function handleNavigation(request) {
  var network = fetch(request).then(function (response) {
    storeIfValid(request, response);
    return response;
  });
  var timeout = new Promise(function (resolve) {
    setTimeout(function () { resolve(null); }, NAVIGATION_TIMEOUT_MS);
  });
  return Promise.race([network, timeout]).then(function (response) {
    if (response) { return response; }
    /* Jaringan lambat: pakai cache bila ada, bila tidak tunggu jaringan. */
    return caches.match(cacheKeyFor(request.url)).then(function (hit) {
      return hit || network;
    });
  }).catch(function () {
    return offlineFallback(request);
  });
}

function handleAsset(request) {
  return caches.match(request).then(function (hit) {
    if (hit) { return hit; }
    return fetch(request).then(function (response) {
      storeIfValid(request, response);
      return response;
    });
  }).catch(function () {
    return new Response('', { status: 504, statusText: 'Offline' });
  });
}

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET') { return; }
  var url = new URL(request.url);
  if (url.origin !== self.location.origin) { return; }
  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request));
    return;
  }
  event.respondWith(handleAsset(request));
});
