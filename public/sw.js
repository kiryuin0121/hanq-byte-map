// 圏外でも開けるように、一度開いた画面を端末に残す。つながるときは新しい版を優先する
const C = 'b1-guide-v3'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
self.addEventListener('message', e => { if (e.data?.type === 'cache') e.waitUntil(caches.open(C).then(c => Promise.all(e.data.urls.map(u => c.add(u).catch(() => {}))))) })
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  const saved = () => caches.match(e.request, { ignoreSearch: true, ignoreVary: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match(self.registration.scope) : undefined))
  if (e.request.url.includes('/assets/')) { e.respondWith(saved().then(r => r || net(e.request))); return }
  e.respondWith(Promise.race([net(e.request), new Promise((_, no) => setTimeout(no, 2500))]).catch(() => saved().then(r => r || fetch(e.request))))
})
async function net(q) { const r = await fetch(q); if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(q, k)) } return r }
