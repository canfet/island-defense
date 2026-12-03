/* 島嶼防線 service worker：讓遊戲可以安裝成 App，沒有網路也能以訪客模式遊玩。
 * 有網路時一律先抓最新版（3 秒內沒回應就用快取），沒網路時用快取。
 * 雲端資料庫（script.google.com）不經過這裡，永遠直接連線。 */
const CACHE = 'island-defense-v2';
const SHELL = ['./', 'index.html', 'style.css', 'game.js', 'config.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-180.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('island-defense-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

function networkFirst(req, cacheKey) {
  return caches.open(CACHE).then((cache) => new Promise((resolve) => {
    let done = false;
    const fallback = () => cache.match(cacheKey || req, { ignoreSearch: true }).then((hit) => { if (!done && hit) { done = true; resolve(hit); } return hit; });
    const timer = setTimeout(fallback, 3000);
    fetch(req).then((res) => {
      clearTimeout(timer);
      if (res && res.ok) cache.put(cacheKey || req, res.clone());
      if (!done) { done = true; resolve(res); }
    }).catch(() => {
      clearTimeout(timer);
      fallback().then((hit) => { if (!done) { done = true; resolve(hit || new Response('離線中，請連上網路後再打開一次。', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } })); } });
    });
  }));
}
function cacheFirst(req) {
  return caches.open(CACHE).then((cache) => cache.match(req).then((hit) => hit || fetch(req).then((res) => { if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone()); return res; })));
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    // 帶 ?c= 連線碼的網址也對應到同一份 index.html
    if (req.mode === 'navigate') return e.respondWith(networkFirst(req, new URL('index.html', self.registration.scope).href));
    return e.respondWith(networkFirst(req));
  }
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') return e.respondWith(cacheFirst(req));
});
