// 앱 화면: 인터넷이 되면 항상 최신 화면(최대 3초 대기), 안 되면 폰에 저장된 화면.
// 아이콘 같은 나머지 파일은 저장본을 먼저 쓰고 뒤에서 새로 받음.
const CACHE = 'water-plan-v10';
const FILES = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // 데이터(구글)는 항상 최신으로
  const page = e.request.mode === 'navigate' || /\/(index\.html|config\.js)?$/.test(u.pathname) || u.pathname.endsWith('config.js');
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }).then(hit => {
    const net = fetch(e.request, page ? { cache: 'no-store' } : {}).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (!page) return hit || net.catch(() => hit);
    if (!hit) return net;
    const late = new Promise(res => setTimeout(() => res(hit), 3000));
    return Promise.race([net.catch(() => hit), late]);
  })));
});
