/* Séances 2027 (Poupet et Grand Colombier) : garde une copie de l'appli pour l'ouvrir sans réseau. */
const CACHE = "ventoux-v4";
const BASE = ["./", "index.html", "seances.json", "figures.js", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-180.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)).then(() => self.skipWaiting()));
});
/* Ne supprime que les anciennes copies de cette appli : les autres applis du site gardent les leurs. */
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("ventoux-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
/* Réseau d'abord (toujours la dernière version), copie locale si pas de réseau. */
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  e.respondWith(
    fetch(req).then((res) => {
      if (res && (res.ok || res.type === "opaque")) { const copie = res.clone(); caches.open(CACHE).then((c) => c.put(req, copie)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then((m) => m || (req.mode === "navigate" ? caches.match("index.html") : Response.error())))
  );
});
