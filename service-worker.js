const CACHE_NAME = "nutririse-app-v11-feature-restore";
const FILES = ["./", "./index.html", "./style.css", "./data.js", "./app.js", "./manifest.json", "./icon.svg", "./nutririse-features.js", "./nutririse-phase1.js", "./nutririse-phase2.js", "./nutririse-phase3.js", "./nutririse-phase4.js"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(FILES)));
  self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))));
  self.clients.claim();
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  // Network-first for app files so Vercel deployments update instead of staying stale.
  event.respondWith(fetch(event.request).then(response => {
    if (response && response.ok) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
    }
    return response;
  }).catch(() => caches.match(event.request)));
});
