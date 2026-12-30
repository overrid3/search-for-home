const CACHE = "lista-v3";

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(["./", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png"]))
    .then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", event => {
  const { request } = event;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  event.respondWith(fetch(request, { cache: "no-cache" })
    .then(response => {
      if (response.ok) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE).then(cache => cache.put(request, copy)));
      }
      return response;
    })
    .catch(async () => (await caches.match(request, { ignoreSearch: true })) || Response.error()));
});
