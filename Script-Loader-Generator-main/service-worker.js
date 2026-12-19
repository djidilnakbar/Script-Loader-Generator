/* ScriptLoaderGenerator - service worker cache dasar, tanpa alur pembaruan UI. */
"use strict";

const CACHE_NAME = "scriptloadergenerator-shell-v4";
const APP_BASE = self.registration.scope;
const OFFLINE_URL = new URL("./offline.html", APP_BASE).href;
const INDEX_URL = new URL("./index.html", APP_BASE).href;
const PRECACHE_URLS = [
  INDEX_URL,
  OFFLINE_URL,
  new URL("./manifest.json", APP_BASE).href,
  new URL("./icons/favicon-32.png", APP_BASE).href,
  new URL("./icons/icon-192.png", APP_BASE).href,
  new URL("./icons/icon-512.png", APP_BASE).href,
  new URL("./icons/icon-512-maskable.png", APP_BASE).href
];

// Respons hasil redirect tidak boleh dipakai untuk navigasi; salin menjadi respons biasa.
async function cleanRedirect(response) {
  if (!response.redirected) return response;
  const body = await response.blob();
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers
  });
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      for (const url of PRECACHE_URLS) {
        const response = await fetch(url, { cache: "reload" });
        if (!response.ok || response.type !== "basic") {
          throw new Error(`Precache gagal untuk aset: ${new URL(url).pathname}`);
        }
        await cache.put(url, await cleanRedirect(response));
      }
    })
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith("scriptloadergenerator-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const requestUrl = new URL(request.url);
  if (requestUrl.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        return await fetch(request);
      } catch (_) {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match(request, { ignoreSearch: true })) ||
          (await cache.match(INDEX_URL)) ||
          (await cache.match(OFFLINE_URL)) ||
          new Response("Anda sedang offline.", {
            status: 503,
            statusText: "Service Unavailable",
            headers: { "Content-Type": "text/plain; charset=utf-8" }
          });
      }
    })());
    return;
  }

  const isPrecachedAsset = PRECACHE_URLS.includes(requestUrl.href);
  if (!isPrecachedAsset) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cachedResponse = await cache.match(request);
    if (cachedResponse) return cachedResponse;

    try {
      const response = await fetch(request);
      if (response.ok && response.type === "basic") {
        await cache.put(request, response.clone());
      }
      return response;
    } catch (_) {
      return new Response("", { status: 504, statusText: "Gateway Timeout" });
    }
  })());
});