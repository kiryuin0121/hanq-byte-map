// 地下で圏外・電波が弱いときも、待たずに開く。画面は端末に残したものをすぐ出し、更新は裏で行う
const C = 'b1-guide-v6'
const O = { ignoreSearch: true, ignoreVary: true }
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))
self.addEventListener('message', e => {
  if (e.data?.type !== 'cache') return
  e.waitUntil(Promise.all(e.data.urls.map(async u => { if (!(u.includes('/assets/') && (await (await caches.open(C)).match(u, O)))) await net(new Request(u)).catch(() => {}) })).then(() => tell('cached')))
})
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  const nav = e.request.mode === 'navigate', key = nav ? self.registration.scope : e.request
  // 今の保存場所を先に見る（以前の保存場所が残っていると、古い版が開き続けるため）
  const saved = caches.open(C).then(async c => (await c.match(key, O)) || (await caches.match(key, O)))
  // ファイル名に版が付くものは中身が変わらないので、あれば通信しない
  if (e.request.url.includes('/assets/')) { e.respondWith(saved.then(r => r || net(e.request))); return }
  const fresh = nav ? net(new Request(key, { cache: 'no-cache' })) : net(e.request)
  e.waitUntil(fresh.catch(() => {}))
  e.respondWith(saved.then(r => r || fresh))
})
const tell = async type => { for (const c of await self.clients.matchAll({ includeUncontrolled: true })) c.postMessage({ type }) }
// 新しいHTMLは、それが使うファイルがそろってから残す（途中で電波が切れても、前の版で開けるように）
async function net(q) {
  const r = await fetch(q)
  if (!r.ok) return r
  const c = await caches.open(C), k = r.clone()
  if ((r.headers.get('content-type') || '').includes('text/html')) {
    const html = await r.clone().text(), old = await (await c.match(q, O))?.text()
    await Promise.all([...html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)].map(async m => (await c.match(m[1], O)) || c.add(m[1])))
    await c.put(q, k)
    if (old && old !== html) await tell('fresh')
  } else await c.put(q, k)
  return r
}
