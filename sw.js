/**
 * ============================================================================
 * ASIX TOKO ROTI - SERVICE WORKER (sw.js)
 * Strategi: Network-First untuk file domain sendiri (update Vercel langsung tampil)
 * Bypass total untuk Google Apps Script agar data Google Sheet selalu LIVE.
 * ============================================================================
 */

const CACHE_NAME = "asix-toko-roti-v1";
const PRECACHE_URLS = ["/", "/index.html", "/manifest.json", "/logo-asix.png"];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS).catch(() => {}))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);

  // JANGAN PERNAH cache API Google Apps Script agar data Sheet selalu real-time
  if (
    url.hostname.includes("script.google.com") ||
    url.hostname.includes("script.googleusercontent.com")
  ) {
    return;
  }

  // Network-First hanya untuk aset domain sendiri
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, clone));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
  }
});