// Minimal service worker: makes the site installable.
// No caching, so users always get the latest prices.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim()),
);
