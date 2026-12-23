const files = () => [...document.querySelectorAll<HTMLElement>('script[src],link[href]')].map(e => (e as HTMLScriptElement).src || (e as HTMLLinkElement).href)
/** 端末に残すよう頼み、終わったら知らせる */
export async function keep() {
  await navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js')
  const r = await navigator.serviceWorker.ready
  navigator.storage?.persist?.().catch(() => {}) // 空き容量が減っても消されにくくする
  navigator.serviceWorker.addEventListener('message', e => { if (e.data?.type === 'cached') dispatchEvent(new Event('b1-saved')) })
  r.active?.postMessage({ type: 'cache', urls: [import.meta.env.BASE_URL, ...files()] })
}
/** 今の画面を開くのに必要なファイルが、全部この端末にあるか */
export async function stored() {
  if (!('caches' in window) || !navigator.serviceWorker?.controller) return false
  const need = [new URL(import.meta.env.BASE_URL, location.href).href, ...files().filter(u => u.includes('/assets/'))]
  return (await Promise.all(need.map(u => caches.match(u, { ignoreVary: true })))).every(Boolean)
}
