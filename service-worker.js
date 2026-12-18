/* ScriptLoaderGenerator PWA service worker */
"use strict";

const CACHE_NAME = "scriptloadergenerator-static-v1";
const APP_BASE = self.registration.scope;
const PRECACHE_URLS = [
  new URL("./", APP_BASE).href,
  new URL("./index.html", APP_BASE).href,
  new URL("./offline.html", APP_BASE).href,
  new URL("./icons/icon-192.png", APP_BASE).href,
  new URL("./icons/icon-512.png", APP_BASE).href,
  new URL("./icons/icon-512-maskable.png", APP_BASE).href
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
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
    event.respondWith(
      fetch(request)
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          const exactMatch = await cache.match(request, { ignoreSearch: true });
          if (exactMatch) return exactMatch;
          return (await cache.match(new URL("./offline.html", APP_BASE).href)) ||
            new Response("Anda sedang offline.", {
              status: 503,
              statusText: "Service Unavailable",
              headers: { "Content-Type": "text/plain; charset=utf-8" }
            });
        })
    );
    return;
  }

  const precached = PRECACHE_URLS.includes(requestUrl.href);
  if (!precached) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response && response.ok && response.type === "basic") {
          await cache.put(request, response.clone());
        }
        return response;
      } catch (error) {
        return new Response("", { status: 504, statusText: "Gateway Timeout" });
      }
    })
  );
});
