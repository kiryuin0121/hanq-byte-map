import { useEffect, useMemo, useRef, useState } from 'react'
import { DESTS, destById, spoken, type Dest } from './data/dests.ts'
import { NOT_HERE } from './data/facilities.ts'
import { search, SURE_ENOUGH, type Hit } from './lib/search.ts'
import { SearchBox } from './components/SearchBox.tsx'
import { QuickButtons } from './components/QuickButtons.tsx'
import { ResultCard } from './components/ResultCard.tsx'
import { FloorMap } from './components/FloorMap.tsx'

import { stored } from './lib/offline.ts'
const fromHash = () => { try { return destById(decodeURIComponent(location.hash.slice(1))) } catch { return undefined } }
// 開き直したとき・再読み込みしたときは、前の案内を残さず最初の画面から始める
if (location.hash) history.replaceState(null, '', location.pathname)
export default function App() {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState<{ d: Dest; via?: string } | null>(null)
  const [picked, setPicked] = useState<Dest[] | null>(null)
  const [browse, setBrowse] = useState(false)
  // 圏外で開けるだけのファイルがそろったか
  const [saved, setSaved] = useState(false)
  useEffect(() => { const f = () => { stored().then(setSaved) }; f(); addEventListener('b1-saved', f); return () => removeEventListener('b1-saved', f) }, [])
  // 裏で新しい版が届いたら、何もしていないときに限って入れ替える
  const idle = useRef(true)
  useEffect(() => { idle.current = !sel && !q && !picked && !browse })
  useEffect(() => { let fresh = false; const go = () => { if (fresh && idle.current) location.reload() }, f = (e: MessageEvent) => { if (e.data?.type === 'fresh') { fresh = true; go() } }, t = setInterval(go, 3000); navigator.serviceWorker?.addEventListener('message', f); return () => { clearInterval(t); navigator.serviceWorker?.removeEventListener('message', f) } }, [])
  const top = useRef<HTMLDivElement>(null)
  const res = useMemo(() => search(q), [q])

  useEffect(() => { const f = () => { const d = fromHash(); setSel(s => (d ? (s?.d === d ? s : { d }) : null)); setPicked(null); setQ(''); if (d) setBrowse(false) }; addEventListener('hashchange', f); addEventListener('popstate', f); return () => { removeEventListener('hashchange', f); removeEventListener('popstate', f) } }, [])
  // 候補を二度押ししたとき、入れ替わりに出たボタンが2回目を拾わないようにする
  const chosen = useRef(0), late = (f: () => void) => { if ((window.event?.timeStamp ?? performance.now()) - chosen.current > 500) f() }
  const choose = (d: Dest, via?: string) => {
    chosen.current = performance.now()
    setSel({ d, via }); setQ(''); setPicked(null); setBrowse(false)
    // 売場の一覧から選んだときは、一覧の分の履歴を置き換える（戻るを空振りさせない）
    if (picked) history.replaceState(null, '', '#' + encodeURIComponent(d.id))
    else if (fromHash() !== d) location.hash = encodeURIComponent(d.id)
    ;(document.activeElement as HTMLElement | null)?.blur()
    top.current?.scrollIntoView({ block: 'start' })
  }
  const type = (s: string) => { setQ(s); setPicked(null); setBrowse(false) }
  const close = () => { history.pushState(null, '', location.pathname); setSel(null); scrollTo(0, 0) }
  const typing = q.trim() !== ''
  // 似方が弱い候補しかないときは、店名を聞き返さず「見当たりません」を先に出す
  const weak = !res.hits.length && !res.answer && (res.maybe[0]?.score ?? 0) < SURE_ENOUGH
  const none = (
    <div className="none">
      <p>{!res.maybe.length ? 'B1の案内図では見つかりませんでした。ひらがなでも試してみてください。' : weak ? 'B1の案内図では、はっきり合うお店が見つかりませんでした。' : 'この中になければ'}</p>
      <blockquote>「{NOT_HERE}」</blockquote>
      <button onClick={() => choose(destById('f-info')!)}>インフォメーションへの案内を見る</button>
    </div>
  )
  const row = (h: Hit) => (
    <li key={h.dest.id}><button onClick={() => choose(h.dest, h.via)}>
      <b>{h.dest.name}</b>
      <span>{h.via ? `${h.via} のお店・` : ''}{h.dest.area}{!h.via && h.dest.items.length ? `・${h.dest.items.slice(0, 2).join('、')}` : ''}</span>
    </button></li>
  )
  return (
    <div className="app" ref={top}>
      <header><SearchBox value={q} onChange={type} onEnter={() => { if (!res.answer && res.hits[0]) choose(res.hits[0].dest, res.hits[0].via) }} /></header>
      {!typing && <QuickButtons onPick={q => late(() => { const h = search(q).hits; if (h.length === 1) choose(h[0].dest); else type(q) })} onBrowse={() => late(() => { setBrowse(b => !b); setPicked(null) })} browsing={browse} />}
      <main className={!typing && !browse && (sel || picked) ? 'guide' : undefined}>
        {typing && <section className="results" aria-live="polite">
          {res.answer && <div className="answer">
            <h1>{res.answer.title}</h1>
            <blockquote>「{res.answer.say}」</blockquote>
            {res.answer.note && <p>{res.answer.note}</p>}
            {res.answer.to.length > 0 && <ul>{res.answer.to.map(id => row({ dest: destById(id)!, score: 1, sure: true }))}</ul>}
          </div>}
          {res.answer && res.hits.length > 0 && <h2>名前で見つかったもの</h2>}
          {res.hits.length > 0 && <ul>{res.hits.map(row)}</ul>}
          {weak && none}
          {res.maybe.length > 0 && <>
            <h2>{weak ? '少しだけ似ている名前' : 'もしかして（音や字が似ています）'}</h2>
            {!weak && !res.hits.length && <p className="ask">「{spoken(res.maybe[0].dest.name)}{res.maybe[0].dest.kind === 'shop' ? 'さん' : ''}でしょうか？」と、お客様に確かめてから選んでください。</p>}
            <ul className="maybe">{res.maybe.map(row)}</ul>
          </>}
          {!res.hits.length && !res.answer && !weak && none}
        </section>}
        {!typing && !browse && <FloorMap dest={sel?.d ?? null} whole={!sel && !picked} onPick={ds => (ds.length === 1 ? choose(ds[0]) : (picked || history.pushState(null, '', location.href), setPicked(ds), setBrowse(false), top.current?.scrollIntoView({ block: 'start' })))} />}
        {!typing && picked && <section className="results"><h2>この売場のお店</h2><ul>{picked.map(d => row({ dest: d, score: 1, sure: true }))}</ul></section>}
        {!typing && browse && <section className="browse">
          {[...new Set(DESTS.map(d => d.area))].map(a => <details key={a}><summary>{a}</summary><div className="names">{DESTS.filter(d => d.area === a).sort((x, y) => x.yomi.localeCompare(y.yomi, 'ja')).map(d => <button key={d.id} onClick={() => choose(d)}>{d.name}</button>)}</div></details>)}
        </section>}
        {!typing && !picked && !browse && sel && <ResultCard dest={sel.d} via={sel.via} onDest={choose} onClose={close} />}
        {!typing && (browse || (!sel && !picked)) && <footer>地図は公式フロアガイド（2026年11月版）を参考にした略図です。催しや改装で変わることがあります。{saved && <span>この端末に保存済みです。圏外でも使えます。</span>}</footer>}
      </main>
    </div>
  )
}
