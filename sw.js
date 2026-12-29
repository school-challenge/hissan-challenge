// ひっさんのもり: 電波がなくても開けるようにする。版の番号は pwa.py が中身から自動で付ける
var PRE = "hissan-", NAME = PRE + "99f27b77e5";
var FILES = ["./", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(NAME).then(function (c) {
    return c.addAll(FILES.map(function (f) { return new Request(f, { cache: "reload" }); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) { // 自分の古い版だけを消す(同じ場所の ほかのアプリには さわらない)
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (n) { return n.indexOf(PRE) === 0 && n !== NAME; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
// しまってあるものを先に出す。新しい版は うらで入れかわり、次に開いたときから使われる
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== self.location.origin) return;
  e.respondWith(caches.open(NAME).then(function (c) {
    return c.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch: true });
  }).then(function (r) { return r || fetch(e.request); }));
});
