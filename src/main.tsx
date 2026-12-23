import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './style.css'
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
if (import.meta.env.PROD && 'serviceWorker' in navigator)
  window.addEventListener('load', async () => {
    await navigator.serviceWorker.register(import.meta.env.BASE_URL + 'sw.js')
    const r = await navigator.serviceWorker.ready
    r.active?.postMessage({ type: 'cache', urls: [import.meta.env.BASE_URL, ...[...document.querySelectorAll<HTMLElement>('script[src],link[href]')].map(e => (e as HTMLScriptElement).src || (e as HTMLLinkElement).href)] })
  })
