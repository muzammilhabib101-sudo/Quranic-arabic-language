// Service worker: makes the installed app open fast and work offline.
// Pages: network first, falling back to the cached copy.
// Build files, fonts, icons, audio, slides: cache first (they rarely change).
const VERSION = "v3";
const PAGES = `pages-${VERSION}`;
const ASSETS = `assets-${VERSION}`;
const BASE = new URL(self.registration.scope).pathname; // "/" or "/repo/"

const PRECACHE = ["", "ur/", "en/", "offline/", "manifest.webmanifest", "icons/icon-192.png"].map((p) => BASE + p);

self.addEventListener("install", (event) => {
  event.waitUntil(
    // One by one, so a single missing file can't stop the worker from installing.
    caches
      .open(PAGES)
      .then((cache) => Promise.allSettled(PRECACHE.map((url) => cache.add(url))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== PAGES && k !== ASSETS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const isAsset = (path) =>
  /\/_next\/static\/|\/icons\/|\/audio\/|\/slides\/|\.(woff2?|png|jpg|jpeg|webp|svg|mp3|ogg|ico)$/.test(path);

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  // 206 partial responses (audio range requests) cannot be cached.
  if (response.ok && response.status === 200) {
    const copy = response.clone();
    caches.open(ASSETS).then((cache) => cache.put(request, copy));
  }
  return response;
}

async function networkFirst(request) {
  try {
    const response = await fetch(request);
    if (response.ok) {
      const copy = response.clone();
      caches.open(PAGES).then((cache) => cache.put(request, copy));
    }
    return response;
  } catch {
    const cached = await caches.match(request, { ignoreSearch: true });
    if (cached) return cached;
    if (request.mode === "navigate") {
      const lang = new URL(request.url).pathname.startsWith(BASE + "en/") ? "en/" : "ur/";
      const home = await caches.match(BASE + lang);
      if (home && new URL(request.url).pathname === BASE + lang) return home;
      const offline = await caches.match(BASE + "offline/");
      if (offline) return offline;
      if (home) return home;
    }
    return Response.error();
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (request.headers.has("range")) return; // let audio seeking go straight to the network
  if (url.pathname.startsWith(BASE + "pagefind/")) return; // search index changes every deploy
  event.respondWith(isAsset(url.pathname) ? cacheFirst(request) : networkFirst(request));
});
