/* Service worker v1.0.10: network-first for the app shell so a new deploy is
   seen on the next refresh; cache is only an offline fallback.
   (Old versions were cache-first with ignoreSearch, which trapped users on
   stale builds even with ?v= parameters.) */
var CACHE = 'dwbhk-v1.0.10';
var ASSETS = ['./', 'index.html', 'manifest.webmanifest', 'version.json', 'icon.svg',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/core.js', 'js/data.js', 'js/templates.js', 'js/classify.js', 'js/passage.js', 'js/strokes.js', 'js/app.js',
  'vendor/qrcode.js', 'vendor/jsQR.js'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    /* cache:'reload' bypasses the HTTP cache (GitHub Pages sends max-age=600)
       so the new cache never gets filled with stale files. */
    return c.addAll(ASSETS.map(function (u) { return new Request(u, { cache: 'reload' }); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});
function isStaticImage(url) {
  return /\.(png|svg|jpg|jpeg|webp|ico)$/.test(url.pathname);
}
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // BYOK AI calls etc. go to network, never cached
  if (isStaticImage(url)) {
    /* Icons rarely change: cache-first is fine and fast. */
    e.respondWith(caches.match(e.request).then(function (cached) {
      return cached || fetch(e.request).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      });
    }));
    return;
  }
  /* Everything else (navigation, index.html, version.json, JS, manifest):
     network-first, cache only as offline fallback. */
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(e.request, { ignoreSearch: true });
    })
  );
});
