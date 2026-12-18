/* ScriptLoaderGenerator service worker */
"use strict";

const CACHE_NAME = "scriptloadergenerator-static-v2";
const APP_SCOPE = self.registration.scope;
const OFFLINE_URL = new URL("./offline.html", APP_SCOPE).href;
const PRECACHE_URLS = [
  new URL("./", APP_SCOPE).href,
  new URL("./index.html", APP_SCOPE).href,
  OFFLINE_URL,
  new URL("./icons/favicon-32.png", APP_SCOPE).href,
  new URL("./icons/icon-192.png", APP_SCOPE).href,
  new URL("./icons/icon-512.png", APP_SCOPE).href,
  new URL("./icons/icon-512-maskable.png", APP_SCOPE).href
];

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(PRECACHE_URLS);
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith("scriptloadergenerator-static-") && key !== CACHE_NAME)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const response = await fetch(request);
        if (response && response.ok && response.type === "basic") {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, response.clone());
        }
        return response;
      } catch (_) {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match(request)) ||
          (await cache.match(new URL("./index.html", APP_SCOPE).href)) ||
          (await cache.match(OFFLINE_URL)) ||
          new Response("Anda sedang offline.", {
            status:503,
            headers:{"Content-Type":"text/plain; charset=utf-8"}
          });
      }
    })());
    return;
  }

  if (!PRECACHE_URLS.includes(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response && response.ok && response.type === "basic") {
        await cache.put(request, response.clone());
      }
      return response;
    } catch (_) {
      return new Response("",{status:504,statusText:"Gateway Timeout"});
    }
  })());
});
