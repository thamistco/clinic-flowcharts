/* Service worker for installability and offline fallback (8 Dec 2026, rev b).
   HTML is network-first so installed copies still pick up updated charts;
   the site's "check the current cited source" warnings still apply.
   Static assets are cache-first. No clinical content is changed here.
   rev b fixes: only this app's own cache prefix is ever deleted (other apps
   on this shared GitHub Pages origin keep their caches); a cached page served
   offline now carries a clear "offline copy, may be out of date" banner; a
   page that was never cached offline now shows an explicit offline message
   instead of silently showing the home page. */
var CACHE = 'pcp-v20261224-sca-expansion';
var CACHE_PREFIX = 'pcp-';
var SHELL = [
  'index.html',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/icon-32.png',
  'icons/apple-touch-icon.png',
  'icons/icon.svg'
];

var OFFLINE_BANNER = '<div style="position:sticky;top:0;z-index:9999;background:#fff3dc;color:#4a3412;padding:12px 14px;font:600 15px system-ui,sans-serif;border-bottom:2px solid #d9a441;text-align:center">OFFLINE COPY &middot; saved on this device and may be out of date. Reconnect and reload for the current version, and check the current cited source before acting.</div>';

function offlinePage() {
  var html = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/><title>Offline | Primary care pathways</title></head>' +
    '<body style="margin:0;font-family:system-ui,sans-serif;background:#f6f4f1;color:#262326">' +
    '<div style="max-width:560px;margin:12vh auto;padding:32px 24px;background:#fff;border:1px solid #ddd;border-radius:10px;text-align:center">' +
    '<h1 style="font-size:22px;margin:0 0 12px">You are offline</h1>' +
    '<p style="margin:0 0 10px">This page is not saved on this device, so it cannot be shown while you are offline.</p>' +
    '<p style="margin:0;color:#625b5e">Pages that are saved carry an <strong>OFFLINE COPY</strong> notice and may be out of date. Reconnect and reload for the current version, and check the current cited source before acting.</p>' +
    '</div></body></html>';
  return new Response(html, { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

function withOfflineBanner(res) {
  return res.text().then(function (body) {
    var marked = body.indexOf('OFFLINE COPY') !== -1 ? body :
      (/<body[^>]*>/i.test(body) ? body.replace(/<body[^>]*>/i, function (m) { return m + OFFLINE_BANNER; }) : OFFLINE_BANNER + body);
    return new Response(marked, { status: res.status, statusText: res.statusText, headers: res.headers });
  });
}

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate' || (req.headers.get('accept') || '').indexOf('text/html') !== -1) {
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
        return res;
      }).catch(function () {
        return caches.match(req).then(function (hit) {
          return hit ? withOfflineBanner(hit) : offlinePage();
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
        return res;
      });
    })
  );
});
