// Lets the site be installed as an app and shows the last-seen pages when there is no connection.
// Network first: visitors always get the current site; the saved copy is used only when the network fails.
// The management area and the site's server (/admin, /api) are never touched or saved.
const CACHE = "site-v1";
const PUBLIC = /^\/(?:$|[^?]*\.(?:html|css|js|json|jpg|jpeg|png|svg|webp|woff2)$)/;
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["/", "/offline.html"])).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin !== location.origin || u.pathname.startsWith("/api/") || u.pathname.startsWith("/admin") || !PUBLIC.test(u.pathname)) return;
  e.respondWith(
    fetch(r).then((res) => {
      if (res.ok && res.type === "basic") { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(r, copy)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: r.mode === "navigate" }).then((hit) => hit || (r.mode === "navigate" ? caches.match("/offline.html") : Response.error())))
  );
});
