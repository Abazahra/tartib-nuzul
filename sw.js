// Increment for each release so the complete offline catalog updates together.
const prefix = "tartib-nuzul-";
const version = prefix + "10.3-dev";
const assets = [
  "./", "manifest.webmanifest", "icon-192.png", "icon-512.png",
  "install.js", "pattern.svg", "tartib.svg", "config.js", "data.js", "study.js",
  "ayat-1.js?v=4", "ayat-20.js?v=4", "ayat-39.js?v=4",
  "ayat-59.js?v=4", "ayat-78.js?v=4", "riwayat.js?v=4", "themes.js?v=9", "history.js?v=10.3", "history-ui.js?v=10", "app.js?v=10"
].map(path => new URL(path, self.registration.scope).href);

self.oninstall = event => event.waitUntil(
  caches.open(version).then(cache =>
    cache.addAll(assets.map(url => new Request(url, {cache:"reload"}))))
);
self.onactivate = event => event.waitUntil((async () => {
  for (const key of await caches.keys())
    if (key.startsWith(prefix) && key !== version) await caches.delete(key);
  await self.clients.claim();
})());
self.onfetch = event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (request.mode === "navigate") {
    url.search = "";
    if (url.href === assets[0] + "index.html") url.href = assets[0];
  }
  if (!assets.includes(url.href)) return;
  event.respondWith(caches.match(url.href, {cacheName:version})
    .then(response => response || fetch(request)));
};
