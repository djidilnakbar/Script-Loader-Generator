'use strict';

/*
  Service worker ScriptLoaderGenerator.
  Semua path dihitung dari scope service worker, sehingga aman di domain utama
  maupun di subfolder (misalnya GitHub Pages).
  Ubah CACHE_VERSION setiap kali file di PRECACHE_URLS diperbarui.
*/

const CACHE_PREFIX = 'script-loader-generator-';
const CACHE_VERSION = 'v1';
const CACHE_NAME = CACHE_PREFIX + CACHE_VERSION;

const SCOPE_URL = self.registration.scope;
const SCOPE_PATH = new URL(SCOPE_URL).pathname;
const OFFLINE_URL = new URL('offline.html', SCOPE_URL).href;

const PRECACHE_URLS = [
  SCOPE_URL,
  OFFLINE_URL,
  new URL('manifest.json', SCOPE_URL).href,
  new URL('icons/icon-192.png', SCOPE_URL).href,
  new URL('icons/icon-512.png', SCOPE_URL).href,
  new URL('icons/icon-maskable-512.png', SCOPE_URL).href,
  new URL('icons/apple-touch-icon.png', SCOPE_URL).href,
  new URL('icons/favicon-32.png', SCOPE_URL).href
];

function isCacheable(response) {
  return Boolean(response) && response.status === 200 && response.type === 'basic';
}

function isHomePath(pathname) {
  return pathname === SCOPE_PATH || pathname === SCOPE_PATH + 'index.html';
}

// Respons hasil redirect tidak boleh dipakai untuk navigasi, jadi dibangun ulang.
async function cleanResponse(response) {
  if (!response.redirected) {
    return response;
  }
  const body = await response.blob();
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers
  });
}

async function precache() {
  const cache = await caches.open(CACHE_NAME);
  await Promise.all(
    PRECACHE_URLS.map(async (url) => {
      const response = await fetch(new Request(url, { cache: 'reload' }));
      if (!response.ok) {
        throw new Error('Gagal memuat ' + url + ' (status ' + response.status + ')');
      }
      await cache.put(url, await cleanResponse(response));
    })
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const names = await caches.keys();
      await Promise.all(
        names
          .filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      );
      await self.clients.claim();
    })()
  );
});

// Versi baru hanya diaktifkan setelah pengguna menekan tombol Perbarui di halaman.
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

async function handleNavigation(request) {
  const url = new URL(request.url);
  const home = isHomePath(url.pathname);
  try {
    const response = await fetch(request);
    if (isCacheable(response)) {
      try {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(home ? SCOPE_URL : url.origin + url.pathname, response.clone());
      } catch (err) {
        // Gagal menyimpan ke cache tidak boleh menggagalkan halaman.
      }
    }
    return response;
  } catch (err) {
    const cache = await caches.open(CACHE_NAME);
    const cached = home
      ? await cache.match(SCOPE_URL)
      : await cache.match(request, { ignoreSearch: true });
    if (cached) {
      return cached;
    }
    const offline = await cache.match(OFFLINE_URL);
    if (offline) {
      return offline;
    }
    return new Response('Anda sedang offline.', {
      status: 503,
      headers: { 'Content-Type': 'text/plain; charset=utf-8' }
    });
  }
}

async function handleAsset(event, request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);

  const network = fetch(request).then(async (response) => {
    if (isCacheable(response)) {
      try {
        await cache.put(request, response.clone());
      } catch (err) {
        // Abaikan: respons tetap dikembalikan ke halaman.
      }
    }
    return response;
  });

  if (cached) {
    event.waitUntil(network.catch(() => undefined));
    return cached;
  }

  try {
    return await network;
  } catch (err) {
    return Response.error();
  }
}

self.addEventListener('fetch', (event) => {
  const request = event.request;

  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);

  if (url.origin !== self.location.origin) {
    return;
  }

  if (url.pathname === new URL('service-worker.js', SCOPE_URL).pathname) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request));
    return;
  }

  event.respondWith(handleAsset(event, request));
});
