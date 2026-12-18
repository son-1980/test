/* =========================================================================
   콩콩 두뇌 체조 — 서비스 워커 (sw.js)
   PWA 설치 요건 + 오프라인에서도 열리도록 핵심 파일을 캐시합니다.
   · 화면(HTML)과 코드(JS/CSS/언어팩)는 네트워크 우선 → 온라인이면 항상 최신
   · 그림·글꼴은 캐시 우선 (한 번 받으면 빠르게)
   · 광고 등 외부 도메인 요청은 건드리지 않음
   ========================================================================= */
var CACHE = "konkong-brain-v1";
var CORE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./css/style.css",
  "./js/config.js",
  "./js/audio.js",
  "./js/store.js",
  "./js/ui.js",
  "./js/games.js",
  "./js/card.js",
  "./js/app.js",
  "./data/lang-ko.js",
  "./assets/fonts/fonts.css",
  "./assets/img/mascot.webp",
  "./assets/img/icon-match.webp",
  "./assets/img/icon-numbers.webp",
  "./assets/img/icon-colors.webp",
  "./assets/img/icon-money.webp",
  "./assets/img/card-apple.webp",
  "./assets/img/card-banana.webp",
  "./assets/img/card-strawberry.webp",
  "./assets/img/card-bear.webp",
  "./assets/img/card-chick.webp",
  "./assets/img/card-cat.webp",
  "./assets/img/icon-192.png",
  "./assets/img/icon-512.png",
  "./assets/img/apple-touch-icon.png",
  "./assets/img/og-image.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.all(CORE.map(function (url) {
        return cache.add(new Request(url, { cache: "reload" })).catch(function () {});
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return; // 외부(광고·애널리틱스)는 그대로 통과

  var indexUrl = new URL("./index.html", self.registration.scope).href;

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(indexUrl, copy); });
        return res;
      }).catch(function () {
        return caches.match(indexUrl).then(function (r) { return r || fetch(req); });
      })
    );
    return;
  }

  var dest = req.destination;
  if (dest === "image" || dest === "font") {
    event.respondWith(
      caches.match(req).then(function (cached) {
        if (cached) return cached;
        return fetch(req).then(function (res) {
          if (res && res.ok) {
            var copy = res.clone();
            caches.open(CACHE).then(function (c) { c.put(req, copy); });
          }
          return res;
        });
      })
    );
    return;
  }

  event.respondWith(
    fetch(req).then(function (res) {
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req);
    })
  );
});
