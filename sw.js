// CleanTrack Service Worker
const CACHE = "cleantrack-v60";
const SHELL = ["/", "/index.html", "/app.js", "/manifest.json", "/icon-192.png", "/icon-512.png", "/rate"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => self.clients.matchAll({ type: "window", includeUncontrolled: true }))
      .then(clients => clients.forEach(c => c.postMessage({ type: "SW_UPDATED" })))
  );
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  const isAppFile = e.request.mode === "navigate"
    || url.pathname === "/app.js"
    || url.pathname.startsWith("/app.js?")
    || url.pathname === "/index.html";

  if (isAppFile) {
    // Network-first: always load latest code, fall back to cache if offline
    e.respondWith(
      fetch(e.request, { cache: "no-store" })
        .then(res => {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
          return res;
        })
        .catch(() => caches.match(e.request).then(c => c || caches.match("/index.html")))
    );
  } else {
    // Cache-first for icons, manifest, etc.
    e.respondWith(
      caches.match(e.request).then(cached => cached || fetch(e.request).catch(() => caches.match("/index.html")))
    );
  }
});

// Push notifications
self.addEventListener("push", e => {
  const data = e.data ? e.data.json() : { title: "CleanTrack", body: "New update" };
  e.waitUntil(
    self.registration.showNotification(data.title || "CleanTrack", {
      body: data.body || "",
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      tag: data.tag || "cleantrack",
      data: data.url || "/",
      vibrate: [200, 100, 200],
    })
  );
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(clients.openWindow(e.notification.data || "/"));
});
