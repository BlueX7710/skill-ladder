// Skill Ladder offline worker.
// The page itself is fetched network-first, so a new version shows up the next time the app opens online.
// Icons and fonts come from the cache, and everything works offline from the last version seen.
// Raise the number whenever a file next to the page changes (the manifest, an icon), because those are served from the cache.
const CACHE = "skill-ladder-v3";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];
const isFont = url => url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";

self.addEventListener("install", e => {
  // "reload" goes past the browser's own cache, which may still hold the previous files
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil((async () => {
    // only this app's own older caches: other sites can share this address
    const now = await caches.open(CACHE), old = (await caches.keys()).filter(k => k !== CACHE && k.startsWith("skill-ladder-"));
    for (const name of old) {
      // a new version loads its fonts while the previous worker is still in charge: keep them, or the first time offline has none
      const was = await caches.open(name);
      for (const req of await was.keys()) if (isFont(new URL(req.url)) && !(await now.match(req))) await now.put(req, await was.match(req));
      await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // the app page: newest from the network, cached copy when offline
  if (req.mode === "navigate" || (url.origin === location.origin && url.pathname.endsWith(".html"))) {
    e.respondWith(
      fetch(req, { cache: "no-store" })
        .then(res => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put("./index.html", copy)); } return res; })
        .catch(() => caches.match("./index.html"))
    );
    return;
  }

  // Google Fonts: serve cached, refresh in the background
  if (isFont(url)) {
    e.respondWith(
      caches.open(CACHE).then(c => c.match(req).then(hit => {
        const net = fetch(req).then(res => { if (res.ok || res.type === "opaque") c.put(req, res.clone()); return res; }).catch(() => hit);
        return hit || net;
      }))
    );
    return;
  }

  // other files from this site: cache first
  if (url.origin === location.origin) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    })));
  }
});

// tapping a "Rest is over" notification brings the app back to the front
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(list => {
    const open = list.find(c => c.url.startsWith(self.registration.scope));
    return open ? open.focus() : self.clients.openWindow("./");
  }));
});
