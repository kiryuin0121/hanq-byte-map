// 圏外でも開けるように、一度開いた画面を端末に残す。つながるときは新しい版を優先する
const C = 'b1-guide-v5'
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
self.addEventListener('message', e => { if (e.data?.type === 'cache') e.waitUntil(Promise.all(e.data.urls.map(u => net(new Request(u)).catch(() => {})))) })
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  // 今の保存場所を先に見る（以前の保存場所が残っていると、古い版が開き続けるため）
  const saved = async () => {
    const o = { ignoreSearch: true, ignoreVary: true }, c = await caches.open(C), nav = e.request.mode === 'navigate'
    return (await c.match(e.request, o)) || (nav && (await c.match(self.registration.scope))) || (await caches.match(e.request, o)) || (nav ? caches.match(self.registration.scope) : undefined)
  }
  if (e.request.url.includes('/assets/')) { e.respondWith(saved().then(r => r || net(e.request))); return }
  e.respondWith(Promise.race([net(e.request), new Promise((_, no) => setTimeout(no, 2500))]).catch(() => saved().then(r => r || fetch(e.request))))
})
// 新しいHTMLは、それが使うJSとCSSがそろってから残す（途中で電波が切れても、前の版で開けるように）
async function net(q) {
  const r = await fetch(q)
  if (!r.ok) return r
  const c = await caches.open(C), k = r.clone()
  if ((r.headers.get('content-type') || '').includes('text/html')) await Promise.all([...(await r.clone().text()).matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)].map(async m => (await c.match(m[1], { ignoreVary: true })) || c.add(m[1])))
  await c.put(q, k)
  return r
}
