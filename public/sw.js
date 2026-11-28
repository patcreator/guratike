/* GURATIKE service worker
 * - Pages: network-first, offline fallback (HTML is never cached, so
 *   Clerk sessions, tickets and payment screens are never served stale)
 * - /_next/static/*: cache-first (files are content-hashed)
 * - Images, icons, fonts: stale-while-revalidate
 * - Never touches: non-GET, cross-origin, /api, Clerk, auth and payment routes
 *
 * Bump VERSION whenever you change this file or the precache list.
 */
const VERSION = "v1";
const STATIC_CACHE = `guratike-static-${VERSION}`;
const ASSET_CACHE = `guratike-assets-${VERSION}`;
const OFFLINE_URL = "/offline.html";

const PRECACHE = [
  OFFLINE_URL,
  "/appstore-images/android/launchericon-192x192.png",
  "/appstore-images/android/launchericon-512x512.png",
];

// Paths the service worker must never intercept.
const BYPASS = [
  /^\/api\//,
  /^\/_next\/data\//,
  /^\/__clerk/,
  /^\/sign-in/,
  /^\/sign-up/,
  /^\/pay/,
  /^\/checkout/,
  /^\/tickets?\//,
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("guratike-") && k !== STATIC_CACHE && k !== ASSET_CACHE)
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (BYPASS.some((re) => re.test(url.pathname))) return;

  // 1. Page navigations: network first, offline page as fallback.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(STATIC_CACHE);
        return (await cache.match(OFFLINE_URL)) || Response.error();
      })
    );
    return;
  }

  // 2. Hashed Next.js build files: cache first.
  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  // 3. Images, icons, fonts, screenshots: stale while revalidate.
  if (
    ["image", "font"].includes(request.destination) ||
    url.pathname.startsWith("/appstore-images/") ||
    url.pathname.startsWith("/Screenshots/") ||
    url.pathname.startsWith("/images/")
  ) {
    event.respondWith(staleWhileRevalidate(request, ASSET_CACHE));
  }
  // Everything else falls through to the network untouched.
});

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) cache.put(request, res.clone());
  return res;
}

async function staleWhileRevalidate(request, cacheName) {
  const cache = await caches.open(cacheName);
  const hit = await cache.match(request);
  const network = fetch(request)
    .then((res) => {
      if (res.ok) cache.put(request, res.clone());
      return res;
    })
    .catch(() => hit);
  return hit || network;
}
