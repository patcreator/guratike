/* GURATIKE service worker (v2)
 *
 * Offline        : offline fallback page + offline copy of PUBLIC pages
 * Caching        : static assets cache-first, images/fonts stale-while-revalidate
 * Background sync: queued requests are replayed when the connection returns
 * Periodic sync  : public pages are refreshed in the background (installed PWA, Chromium)
 * Push           : push + notificationclick handlers
 *
 * Never intercepted: non-GET, cross-origin, /api, Clerk, auth, payment and
 * private organizer routes. Those always go straight to the network.
 *
 * Bump VERSION whenever you change this file or the precache list.
 */
const VERSION = "v2";
const STATIC_CACHE = `guratike-static-${VERSION}`;
const ASSET_CACHE = `guratike-assets-${VERSION}`;
const PAGE_CACHE = `guratike-pages-${VERSION}`;
const OFFLINE_URL = "/offline.html";
const ICON = "/appstore-images/android/launchericon-192x192.png";
const BADGE = "/appstore-images/android/launchericon-96x96.png";
const MAX_PAGES = 30;

const OUTBOX_TAG = "guratike-outbox";
const PERIODIC_TAG = "guratike-refresh";
const DB_NAME = "guratike-sw";
const STORE = "outbox";

const PRECACHE = [OFFLINE_URL, ICON, BADGE, "/appstore-images/android/launchericon-512x512.png"];

// Never touched by the service worker.
const BYPASS = [
  /^\/api\//,
  /^\/_next\/data\//,
  /^\/__clerk/,
  /^\/sign-in/,
  /^\/sign-up/,
  /^\/pay/,
  /^\/checkout/,
  /^\/tickets?\//,
  /^\/organizer/, // private portal: never cache
  /^\/dashboard/,
  /^\/admin/,
];

// Public pages that are safe to keep an offline copy of. Edit to match your routes.
const CACHEABLE_PAGES = [
  /^\/$/,
  /^\/events(\/[^/]+)?\/?$/,
  /^\/organizers(\/[^/]+)?\/?$/,
  /^\/news(\/[^/]+)?\/?$/,
];

// Refreshed by periodic background sync.
const PERIODIC_URLS = ["/", "/events", "/organizers", "/news"];

// Only requests to these paths can be queued for background sync.
// Use it for things like favourites or reminders. NEVER for payments or tickets.
const OUTBOX_ALLOWED = [/^\/api\/outbox\//];

/* ---------------------------------------------------------------- lifecycle */

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(STATIC_CACHE);
      // allSettled: one missing file must never stop the worker from installing
      const results = await Promise.allSettled(PRECACHE.map((u) => cache.add(new Request(u, { cache: "reload" }))));
      results.forEach((r, i) => {
        if (r.status === "rejected") console.warn("[SW] precache failed:", PRECACHE[i]);
      });
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = [STATIC_CACHE, ASSET_CACHE, PAGE_CACHE];
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k.startsWith("guratike-") && !keep.includes(k)).map((k) => caches.delete(k))
      );
      if (self.registration.navigationPreload) {
        await self.registration.navigationPreload.enable();
      }
      await self.clients.claim();
    })()
  );
});

self.addEventListener("message", (event) => {
  const data = event.data;
  const type = typeof data === "string" ? data : data && data.type;
  switch (type) {
    case "SKIP_WAITING":
      self.skipWaiting();
      break;
    case "CLEAR_PAGES": // call on sign-out so cached pages never leak between users
      event.waitUntil(caches.delete(PAGE_CACHE));
      break;
    case "QUEUE_REQUEST":
      event.waitUntil(queueRequest(data.payload));
      break;
    case "FLUSH_OUTBOX":
      event.waitUntil(flushOutbox().catch(() => {}));
      break;
  }
});

/* -------------------------------------------------------------------- fetch */

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (BYPASS.some((re) => re.test(url.pathname))) return;

  if (request.mode === "navigate") {
    event.respondWith(handleNavigation(event));
    return;
  }

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  if (
    ["image", "font"].includes(request.destination) ||
    url.pathname.startsWith("/appstore-images/") ||
    url.pathname.startsWith("/Screenshots/") ||
    url.pathname.startsWith("/images/")
  ) {
    event.respondWith(staleWhileRevalidate(request, ASSET_CACHE));
  }
});

async function handleNavigation(event) {
  const { request } = event;
  const url = new URL(request.url);
  const cacheable = CACHEABLE_PAGES.some((re) => re.test(url.pathname));

  try {
    const preload = await event.preloadResponse;
    const res = preload || (await fetch(request));

    if (cacheable && isCacheableHtml(res)) {
      const copy = res.clone();
      event.waitUntil(
        caches
          .open(PAGE_CACHE)
          .then((c) => c.put(request, copy))
          .then(() => trimCache(PAGE_CACHE, MAX_PAGES))
      );
    }
    return res;
  } catch (err) {
    if (cacheable) {
      const hit = await caches.match(request, { cacheName: PAGE_CACHE, ignoreVary: true });
      if (hit) return hit;
    }
    const offline = await caches.match(OFFLINE_URL, { cacheName: STATIC_CACHE });
    return offline || Response.error();
  }
}

function isCacheableHtml(res) {
  return (
    res &&
    res.status === 200 &&
    res.type === "basic" &&
    !res.redirected &&
    (res.headers.get("content-type") || "").includes("text/html")
  );
}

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

async function trimCache(cacheName, max) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

/* ---------------------------------------------------------- background sync */

function openDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: "id", autoIncrement: true });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

function run(db, mode, fn) {
  return new Promise((resolve, reject) => {
    const t = db.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(req && req.result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  });
}

async function queueRequest(payload) {
  if (!payload || !payload.url) return;
  const url = new URL(payload.url, self.location.origin);
  if (url.origin !== self.location.origin) return;
  if (!OUTBOX_ALLOWED.some((re) => re.test(url.pathname))) return;

  const db = await openDb();
  await run(db, "readwrite", (s) =>
    s.add({
      url: url.pathname + url.search,
      method: payload.method || "POST",
      headers: payload.headers || { "Content-Type": "application/json" },
      body: payload.body || null,
      queuedAt: Date.now(),
    })
  );

  if (self.registration.sync) {
    await self.registration.sync.register(OUTBOX_TAG);
  } else {
    await flushOutbox().catch(() => {}); // browsers without Background Sync
  }
}

async function flushOutbox() {
  const db = await openDb();
  const items = await run(db, "readonly", (s) => s.getAll());
  for (const item of items) {
    const res = await fetch(item.url, {
      method: item.method,
      headers: item.headers,
      body: item.body,
      credentials: "same-origin",
    });
    if (res.status >= 500) throw new Error("Server error, will retry");
    await run(db, "readwrite", (s) => s.delete(item.id)); // success or a 4xx that retrying cannot fix
  }
}

self.addEventListener("sync", (event) => {
  if (event.tag === OUTBOX_TAG) event.waitUntil(flushOutbox());
});

/* ---------------------------------------------------------- periodic sync */

async function refreshPublicPages() {
  const cache = await caches.open(PAGE_CACHE);
  await Promise.allSettled(
    PERIODIC_URLS.map(async (u) => {
      // credentials: "omit" so we only ever store the anonymous public version
      const res = await fetch(u, { credentials: "omit" });
      if (isCacheableHtml(res)) await cache.put(u, res);
    })
  );
}

self.addEventListener("periodicsync", (event) => {
  if (event.tag === PERIODIC_TAG) event.waitUntil(refreshPublicPages());
});

/* --------------------------------------------------------------------- push */

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { body: event.data ? event.data.text() : "" };
  }

  const title = data.title || "GURATIKE";
  const options = {
    body: data.body || "",
    icon: data.icon || ICON,
    badge: data.badge || BADGE,
    image: data.image,
    tag: data.tag,
    renotify: Boolean(data.tag),
    data: { url: data.url || "/" },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  let target = new URL("/", self.location.origin);
  try {
    const wanted = new URL((event.notification.data && event.notification.data.url) || "/", self.location.origin);
    if (wanted.origin === self.location.origin) target = wanted; // never open external URLs
  } catch (e) {}

  event.waitUntil(
    (async () => {
      const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const w of wins) {
        if (new URL(w.url).origin === self.location.origin && "focus" in w) {
          await w.focus();
          if ("navigate" in w) await w.navigate(target.href);
          return;
        }
      }
      await self.clients.openWindow(target.href);
    })()
  );
});