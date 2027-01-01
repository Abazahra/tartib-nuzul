// Increment for each release so the complete offline catalog updates together.
const prefix = "tartib-nuzul-";
const version = prefix + "10.10";
const assets = [
  "./", "manifest.webmanifest", "icon-192.png", "icon-512.png",
  "install.js?v=10.8.1", "pattern.svg", "tartib.svg", "config.js", "data.js", "study.js",
  "ayat-1.js?v=4", "ayat-20.js?v=4", "ayat-39.js?v=4",
  "ayat-59.js?v=4", "ayat-78.js?v=4", "riwayat.js?v=4", "themes.js?v=9", "history.js?v=10.10", "history-ui.js?v=10.9", "app.js?v=10"
].map(path => new URL(path, self.registration.scope).href);

self.oninstall = event => event.waitUntil((async () => {
  // A CDN may expose the new worker before the matching HTML. Never activate a
  // worker whose cached shell is still an older release.
  const shell = await fetch(new Request(assets[0], {cache:"reload"}));
  if (!shell.ok || !(await shell.clone().text()).includes("Versi " + version.slice(prefix.length) + " ·"))
    throw new Error("Halaman versi baru belum tersedia");
  const cache = await caches.open(version);
  await cache.addAll(assets.slice(1).map(url => new Request(url, {cache:"reload"})));
  await cache.put(assets[0], shell);
})());
// The update page asks the fully installed worker to take over only after
// explicit user action. Old notes and preferences live in localStorage.
self.onmessage = event => {
  if (event.data?.type === "TARTIB_VERSION") {
    event.ports[0]?.postMessage({version});
  } else if (event.data?.type === "TARTIB_ACTIVATE_UPDATE") {
    event.waitUntil(self.skipWaiting());
  }
};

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
