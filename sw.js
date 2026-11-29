/* ============================================================
   합동 AI 비서실 — 최소 서비스 워커
   · 설치 조건(오프라인 대응 fetch 리스너)만 충족한다.
   · 캐시는 하지 않는다: HTML/JS가 예전 판으로 꼬이는 일을 막기 위해
     모든 요청을 네트워크로 그대로 통과시킨다.
   ============================================================ */
self.addEventListener('install', function () {
  /* 새 워커가 바로 대기열을 건너뛰게 한다(첫 화면부터 최신) */
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  /* 예전 워커가 남긴 캐시가 있으면 정리하고 바로 제어권을 잡는다 */
  event.waitUntil(
    (self.caches ? caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return caches.delete(k); }));
    }) : Promise.resolve()).then(function () {
      return self.clients && self.clients.claim ? self.clients.claim() : null;
    })
  );
});

self.addEventListener('fetch', function (event) {
  /* respondWith 를 쓰지 않으면 브라우저 기본 네트워크 동작 그대로(패스스루) */
  if (event.request.method !== 'GET') return;
});
