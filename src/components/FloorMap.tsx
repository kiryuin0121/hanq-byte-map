import { useEffect, useMemo, useRef, useState } from 'react'
import { AREA_LABELS, BLOCKS, ESC_CONCOURSE, H, SOLIDS, STAFF, STAIRS, START, W, WALL, type Block, type Cat, type P } from '../data/map.ts'
import { center, DESTS, spoken, type Dest } from '../data/dests.ts'
import { FACILITIES } from '../data/facilities.ts'
import { route } from '../lib/route.ts'

const str = (p: P[]) => p.map(q => q.join(',')).join(' ')
const SHORT: Record<string, string> = { 'カゴメ グリーンズ キャッチ ザ レインボー': 'カゴメ', 'アンティカイタリアーナ（チーズ＆生ハム）': 'アンティカイタリアーナ' }
// 小さい字・長音・中黒が行の頭に来ないように分ける
const wrap = (s: string, k: number) => { const o: string[] = []; let i = 0; for (let n = k; n > 0; n--) { let e = n === 1 ? s.length : i + Math.ceil((s.length - i) / n); while (e < s.length && /[ァィゥェォッャュョーン・ ）]/.test(s[e])) e++; o.push(s.slice(i, e).trim()); i = e } return o.filter(Boolean) }
const LABEL = new Map(BLOCKS.map(b => {
  const names = b.label ? [b.label] : DESTS.filter(d => d.block === b).map(d => SHORT[d.name] ?? spoken(d.name))
  const xs = b.pts.map(p => p[0]), ys = b.pts.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs) - 8, h = Math.max(...ys) - Math.min(...ys) - 4
  const best = [1, 2, 3].map(k => { const lines = names.length > 1 ? (k === 1 ? names : []) : wrap(names[0], k); return { lines, size: lines.length ? Math.min(27, w / Math.max(...lines.map(l => l.length)), h / lines.length / 1.12) : 0 } }).sort((a, b) => b.size - a.size)[0]
  return [b.id, best]
}))
const CATS: [Cat, string][] = [['yogashi', '洋菓子'], ['wagashi', '和菓子'], ['sozai', 'お惣菜・お弁当'], ['pan', 'パン'], ['event', '催し'], ['service', 'サービス・喫茶']]
const FULL = { x: -20, y: -20, w: W + 40, h: H + 40 }
type Box = typeof FULL
const BASE = (
  <>
    <defs><clipPath id="floor"><polygon points={str(WALL)} /></clipPath></defs>
    <polygon className="floor" points={str(WALL)} />
    <g clipPath="url(#floor)" className="tint">{BLOCKS.filter(b => b.cat !== 'event' && b.cat !== 'service').map(b => <polygon key={b.id} className={b.cat} points={str(b.pts)} />)}</g>
    {SOLIDS.map(s => <polygon key={s.id} className={'solid ' + s.kind} points={str(s.pts)} />)}
    <polygon className="solid esc" points={str(ESC_CONCOURSE)} /><polygon className="solid stairs" points={str(STAIRS)} />
    <text x={1025} y={606} className="fix" >上り・下り</text><text x={1025} y={634} className="fix">エスカレーター</text>
    <text x={473} y={1400} className="fix">上り・下り</text><text x={473} y={1426} className="fix">エスカレーター</text>
    <text x={250} y={404} className="fix" transform="rotate(-23 250 396)">下りエスカレーター</text>
    <text x={1416} y={838} className="fix">エスカレーター</text><text x={1414} y={769} className="fix">階段</text>
    <polygon className="wall" points={str(WALL)} />
  </>
)
export function FloorMap({ dest, onPick }: { dest: Dest | null; onPick: (d: Dest[]) => void }) {
  const line = useMemo(() => (dest && dest.block?.id !== 'hibika' ? route(dest) : []), [dest])
  const [box, setBox] = useState<Box>(FULL)
  const svg = useRef<SVGSVGElement>(null), touch = useRef(new Map<number, P>()), moved = useRef(false)
  const fit = useMemo<Box>(() => {
    if (!dest) return FULL
    const all: P[] = [...line, STAFF, START, dest.at, ...(dest.block?.pts ?? [])], xs = all.map(p => p[0]), ys = all.map(p => p[1]), m = 110
    let x = Math.min(...xs) - m, y = Math.min(...ys) - m, w = Math.max(...xs) - x + m, h = Math.max(...ys) - y + m
    if (w < 620) { x -= (620 - w) / 2; w = 620 }
    if (h < 620) { y -= (620 - h) / 2; h = 620 }
    return { x, y, w, h }
  }, [dest, line])
  useEffect(() => setBox(fit), [fit])
  const zoom = (k: number, at?: P) => setBox(b => { const w = Math.min(2600, Math.max(260, b.w * k)), r = w / b.w, c = at ?? [b.x + b.w / 2, b.y + b.h / 2]; return { x: c[0] - (c[0] - b.x) * r, y: c[1] - (c[1] - b.y) * r, w, h: b.h * r } })
  const unit = () => { const r = svg.current!.getBoundingClientRect(); return Math.max(box.w / r.width, box.h / r.height) }
  const toMap = (x: number, y: number): P => { const m = svg.current!.getScreenCTM()!.inverse(); return [m.a * x + m.e, m.d * y + m.f] }
  const move = (e: React.PointerEvent) => {
    const t = touch.current, old = t.get(e.pointerId)
    if (!old) return
    const now: P = [e.clientX, e.clientY], dx = now[0] - old[0], dy = now[1] - old[1]
    if (!moved.current && Math.hypot(dx, dy) < 6 && t.size === 1) return
    if (!moved.current) { moved.current = true; svg.current!.setPointerCapture(e.pointerId) }
    const u = unit()
    if (t.size === 1) setBox(b => ({ ...b, x: b.x - dx * u, y: b.y - dy * u }))
    else { const o = [...t.entries()].find(([k]) => k !== e.pointerId)![1], a = Math.hypot(old[0] - o[0], old[1] - o[1]), z = Math.hypot(now[0] - o[0], now[1] - o[1]); if (z > 10) zoom(a / z, toMap((now[0] + o[0]) / 2, (now[1] + o[1]) / 2)) }
    t.set(e.pointerId, now)
  }
  const up = (e: React.PointerEvent) => { touch.current.delete(e.pointerId) }
  const tap = (f: () => void) => () => { if (!moved.current) f() }
  const pickBlock = (b: Block) => onPick(DESTS.filter(d => d.block === b))
  const k = Math.max(box.w, box.h) / 620 // 印の大きさを画面上でほぼ一定にする
  const at = dest ? (dest.block ? center(dest.block.pts) : dest.at) : null
  const name = dest?.id === 'f-toilet' ? 'トイレは、ここから下の階へ' : dest ? (dest.kind === 'facility' ? dest.name.replace(/（.*/, '') : SHORT[dest.name] ?? spoken(dest.name)) : ''
  const fs = 22 * k, tw = name.length * fs + 20 * k
  // 名札が道順の表示範囲からはみ出すときは、内側へ寄せる
  const tx = at ? Math.max(fit.x + tw / 2 + 8 * k, Math.min(fit.x + fit.w - tw / 2 - 8 * k, at[0])) : 0
  return (
    <section className="map">
      <div className="zoom"><b>地下1階</b><button aria-label="拡大" onClick={() => zoom(0.7)}>＋</button><button aria-label="縮小" onClick={() => zoom(1.4)}>－</button><button onClick={() => setBox(FULL)}>全体</button>{dest && <button onClick={() => setBox(fit)}>道順</button>}</div>
      <svg ref={svg} viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} role="group" aria-label="地下1階の地図"
        onPointerDown={e => { if (!touch.current.size) moved.current = false; touch.current.set(e.pointerId, [e.clientX, e.clientY]) }} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
        {BASE}
        {BLOCKS.map(b => { const l = LABEL.get(b.id)!, [cx, cy] = center(b.pts); return (
          <g key={b.id} className={`block ${b.cat}${b.id === 'hibika' ? ' here' : ''}${dest?.block === b ? ' on' : ''}`} onClick={tap(() => pickBlock(b))}>
            <polygon points={str(b.pts)} />
            {b.id !== 'hibika' && l.lines.map((t, i) => <text key={i} x={cx} y={cy + (i - (l.lines.length - 1) / 2) * l.size * 1.12 + l.size * 0.35} fontSize={l.size}>{t}</text>)}
          </g>) })}
        {AREA_LABELS.map((a, i) => <text key={i} className={'area' + (a.v ? ' v' : '')} x={a.x} y={a.y}>{a.t}</text>)}
        {FACILITIES.filter(f => !['escdown', 'jr', 'awagashi', 'ayogashi', 'asozai', 'escup', 'eschanshin', 'escconcourse', 'stairs'].includes(f.id)).map(f => (
          <g key={f.id} className="fac" onClick={tap(() => onPick(DESTS.filter(d => d.id === 'f-' + f.id)))}><circle cx={f.at[0]} cy={f.at[1]} r="25" /><text x={f.at[0]} y={f.at[1] + 10}>{f.id === 'toilet' ? '⬇️' : f.icon}</text></g>))}
        {line.length > 1 && <><polyline className="route back" points={str(line)} strokeWidth={13 * k} /><polyline className="route" points={str(line)} strokeWidth={7 * k} /></>}
        <g className="me"><circle cx={STAFF[0]} cy={STAFF[1]} r={11 * k} /><g transform={`translate(${STAFF[0]} ${STAFF[1] + 32 * k})`}><rect x={-48 * k} y={-15 * k} width={96 * k} height={30 * k} rx={6 * k} /><text y={7 * k} fontSize={19 * k}>いまここ</text></g></g>
        {at && dest!.block?.id !== 'hibika' && <g className="pin"><path transform={`translate(${at[0]} ${at[1]}) scale(${k})`} d="M0 0-9-16H9Z" /><rect x={tx - tw / 2} y={at[1] - 52 * k} width={tw} height={37 * k} rx={7 * k} /><text x={tx} y={at[1] - 26 * k} fontSize={fs}>{name}</text></g>}
      </svg>
      <ul className="legend">{CATS.map(([c, t]) => <li key={c}><i className={c} />{t}</li>)}</ul>
    </section>
  )
}
