import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { AREA_LABELS, BLOCKS, ESC_CONCOURSE, SOLIDS, STAFF, STAIRS, START, WALL, type Block, type Cat, type P } from '../data/map.ts'
import { center, DESTS, spoken, type Dest } from '../data/dests.ts'
import { FACILITIES } from '../data/facilities.ts'
import { overlap, placeLabels, wide, type Box } from '../lib/labels.ts'
import { landmarks } from '../lib/landmarks.ts'
import { inside, route } from '../lib/route.ts'
import { clampView, CONTENT, isClosest, isFull, zoomView, type Size, type View } from '../lib/view.ts'

const str = (p: P[]) => p.map(q => q.join(',')).join(' ')
const SHORT: Record<string, string> = { 'カゴメ グリーンズ キャッチ ザ レインボー': 'カゴメ', 'アンティカイタリアーナ（チーズ＆生ハム）': 'アンティカイタリアーナ' }
// 小さい字・長音・中黒が行の頭に来ないように分ける
const wrap = (s: string, k: number) => { const o: string[] = []; let i = 0; for (let n = k; n > 0; n--) { let e = n === 1 ? s.length : i + Math.ceil((s.length - i) / n); while (e < s.length && /[ァィゥェォッャュョーン・ ）]/.test(s[e])) e++; o.push(s.slice(i, e).trim()); i = e } return o.filter(Boolean) }
// 四角でない区画は、店名を置く範囲を決めておく [左, 上, 右, 下, 傾き]
const LABEL_BOX: Record<string, [number, number, number, number, number?]> = {
  caramel: [577, 1269, 762, 1325], taneyachaya: [967, 14, 1382, 76], adachi: [495, 190, 610, 304, -24], kurofune: [602, 146, 717, 255, -24], nespresso: [382, 255, 505, 362], fuku: [802, 230, 976, 294, -22],
  isshin: [790, 368, 920, 447], overseas: [1480, 652, 1790, 738], info: [470, 1606, 668, 1640], sugar: [610, 1488, 760, 1575], curry: [796, 1487, 930, 1600], itohan: [1026, 1643, 1180, 1735], yugo: [796, 1643, 968, 1735], toraya: [812, 50, 960, 150], ukichi: [1044, 1518, 1114, 1554],
}
const LABEL = new Map(BLOCKS.map(b => {
  const names = b.label ? [b.label] : DESTS.filter(d => d.block === b).map(d => SHORT[d.name] ?? spoken(d.name))
  const xs = b.pts.map(p => p[0]), ys = b.pts.map(p => p[1]), [x0, y0, x1, y1, rot = 0] = LABEL_BOX[b.id] ?? [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
  const w = x1 - x0 - 8, h = y1 - y0 - 4
  const best = [1, 2, 3].map(k => { const lines = names.length > 1 ? (k === 1 ? names : []) : wrap(names[0], k); return { lines, size: lines.length ? Math.min(27, w / Math.max(...lines.map(l => l.length)), h / lines.length / 1.12) : 0 } }).sort((a, b) => b.size - a.size)[0]
  return [b.id, { ...best, x: (x0 + x1) / 2, y: (y0 + y1) / 2, rot, count: names.length }]
}))
// 売場ではなく、設備として案内する区画
const COUNTERS = ['overseas', 'servicec', 'exchange', 'info']
const HERE = '現在地（ヒビカ）'
/** 現在地の文字の置き場所。近くを見ているときは店のすぐ左、広く見ているときは建物の外（線でつなぐ） */
const hereText = (k: number) => {
  const beside = k < 1.7, s = beside ? 19 * k : Math.min(19 * k, 66)
  return beside ? { beside, s, x: 366, y: 742, left: 366 - 5.4 * s, bottom: 742 + 1.5 * s } : { beside, s, x: 362, y: 905 + 1.1 * s, left: 362 - 8.4 * s, bottom: 905 + 1.6 * s }
}
const PIN = 'M0 0C-3-9-12-13-12-23A12 12 0 1 1 12-23C12-13 3-9 0 0Z' // 先端が (0,0) の、しずく形のピン
const CATS: [Cat, string][] = [['yogashi', '洋菓子'], ['wagashi', '和菓子'], ['sozai', 'お惣菜・お弁当'], ['pan', 'パン'], ['event', '催し'], ['service', 'サービス・喫茶']]
const BASE = (
  <>
    <defs><clipPath id="floor"><polygon points={str(WALL)} /></clipPath></defs>
    <polygon className="floor" points={str(WALL)} />
    <g clipPath="url(#floor)" className="tint">{BLOCKS.filter(b => b.cat !== 'event' && b.cat !== 'service').map(b => <polygon key={b.id} className={b.cat} points={str(b.pts)} />)}</g>
    {SOLIDS.map(s => <polygon key={s.id} className={'solid ' + s.kind} points={str(s.pts)} />)}
    <polygon className="solid esc" points={str(ESC_CONCOURSE)} /><polygon className="solid stairs" points={str(STAIRS)} />
    <polygon className="wall" points={str(WALL)} />
  </>
)
// 設備の印に入れる文字（出口は番号）
const MARK: Record<string, string> = { evjr: 'EV', evhanshin: 'EV', evconcourse: 'EV', escdown: '下り', aed: 'AED', locker: '荷物', exit1: '1', exit2: '2', exit3: '3', exit5: '5', exit6: '6' }
const SHOWN = FACILITIES.filter(f => MARK[f.id])
const UPDOWN = 'M-6 3 -3-3 0 3ZM1-3H7L4 3Z' // 上りと下りの三角
const FIX: { x: number; y: number; t: string[]; icon: boolean }[] = [
  { x: 1025, y: 617, t: ['上り・下り', 'エスカレーター'], icon: true }, { x: 473, y: 1409, t: ['上り・下り', 'エスカレーター'], icon: true },
  { x: 1416, y: 831, t: ['エスカレーター'], icon: true }, { x: 1414, y: 762, t: ['階段'], icon: false },
]
/** 地図の1目盛りが画面の何pxかから、印の倍率を出す */
const scale = (v: View, s: Size) => (v.w / s.w) * 0.62
/** ピンの先を、区画の上の縁に合わせる（区画の中の店名を隠さないため） */
const boxOf = (b: Block): Box => { const xs = b.pts.map(p => p[0]), ys = b.pts.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] }
/** 区画の中に書いてある店名の範囲 */
const textBox = (b: Block): Box => { const l = LABEL.get(b.id)!, w = (Math.max(...l.lines.map(wide)) * l.size) / 2, h = (l.lines.length * l.size * 1.12) / 2; return [l.x - w, l.y - h, l.x + w, l.y + h] }
const topOf = (b: Block): P => { const [x, y] = center(b.pts); let t = Math.min(...b.pts.map(p => p[1])); while (t < y && !inside([x, t + 1], b.pts)) t += 2; return [x, t + 5] }
/** 道順の線が売場名の上を通るか */
const crosses = (line: P[], x: number, y: number, w: number, h: number) => line.some((q, i) => i > 0 && Array.from({ length: 41 }, (_, n) => n / 40).some(t => { const p = line[i - 1]; return Math.abs(p[0] + (q[0] - p[0]) * t - x) < w / 2 && Math.abs(p[1] + (q[1] - p[1]) * t - y) < h / 2 }))

export function FloorMap({ dest, onPick }: { dest: Dest | null; onPick: (d: Dest[]) => void }) {
  const line = useMemo(() => (dest && dest.block?.id !== 'hibika' ? route(dest) : []), [dest])
  const [size, setSize] = useState<Size>({ w: 360, h: 360 })
  const [view, setView] = useState<View>(() => clampView(CONTENT, size))
  const svg = useRef<SVGSVGElement>(null), touch = useRef(new Map<number, P>()), moved = useRef(false)
  useLayoutEffect(() => {
    const read = () => { const r = svg.current!.getBoundingClientRect(); if (r.width && r.height) setSize(s => (s.w === r.width && s.h === r.height ? s : { w: r.width, h: r.height })) }
    read()
    const o = new ResizeObserver(read)
    o.observe(svg.current!)
    return () => o.disconnect()
  }, [])
  const spot = dest && (dest.block ?? BLOCKS.find(b => dest.id === 'f-' + b.id))
  const at = useMemo<P | null>(() => (dest ? (spot ? topOf(spot) : dest.at) : null), [dest, spot])
  const lands = useMemo(() => (dest ? landmarks(dest).filter(m => m.block.id !== 'hibika') : []), [dest])
  // 道順・ピン・現在地・せりふの目印がすべて入る範囲
  const fit = useMemo<View>(() => {
    if (!dest || !at) return clampView(CONTENT, size)
    const all: P[] = [...line, STAFF, START, dest.at, ...(dest.block?.pts ?? []), ...lands.map(m => center(m.block.pts))], xs = all.map(p => p[0]), ys = all.map(p => p[1])
    let v = clampView({ x: 0, y: 0, w: 620, h: 620 }, size)
    for (let i = 0; i < 8; i++) {
      const k = scale(v, size), x = Math.min(...xs, hereText(k).left) - 10 * k, y = Math.min(...ys, at[1] - 56 * k, 560) - 12 * k
      let w = Math.max(Math.max(...xs) + 40 * k, ...lands.filter(m => boxOf(m.block)[0] > 1250).map(m => boxOf(m.block)[0] + (wide(m.t) * 11 + 8) * (v.w / size.w))) - x, h = Math.max(...ys, hereText(k).bottom) + 16 * k - y
      const pad = Math.max(0, 560 - w)
      v = clampView({ x: x - pad / 2, y, w: w + pad, h }, size)
    }
    return v
  }, [dest, at, line, size, lands])
  useEffect(() => setView(fit), [fit])
  const zoom = (k: number, at?: P) => setView(v => zoomView(v, k, size, at))
  const toMap = (x: number, y: number): P => { const m = svg.current!.getScreenCTM()!.inverse(); return [m.a * x + m.e, m.d * y + m.f] }
  const move = (e: React.PointerEvent) => {
    const t = touch.current, old = t.get(e.pointerId)
    if (!old) return
    const now: P = [e.clientX, e.clientY], dx = now[0] - old[0], dy = now[1] - old[1]
    if (!moved.current && Math.hypot(dx, dy) < 6 && t.size === 1) return
    if (!moved.current) { moved.current = true; svg.current!.setPointerCapture(e.pointerId) }
    if (t.size === 1) setView(v => clampView({ ...v, x: v.x - (dx * v.w) / size.w, y: v.y - (dy * v.w) / size.w }, size))
    else { const o = [...t.entries()].find(([k]) => k !== e.pointerId)![1], a = Math.hypot(old[0] - o[0], old[1] - o[1]), z = Math.hypot(now[0] - o[0], now[1] - o[1]); if (z > 10) zoom(a / z, toMap((now[0] + o[0]) / 2, (now[1] + o[1]) / 2)) }
    t.set(e.pointerId, now)
  }
  const up = (e: React.PointerEvent) => { touch.current.delete(e.pointerId) }
  const tap = (f: () => void) => () => { if (!moved.current) f() }
  const pickBlock = (b: Block) => onPick(DESTS.filter(d => (COUNTERS.includes(b.id) ? d.id === 'f-' + b.id : d.block === b)))
  // ＋は、行き先が見えていれば、行き先を動かさずに拡大する
  const focus = at && at[0] > view.x && at[0] < view.x + view.w && at[1] > view.y && at[1] < view.y + view.h ? at : undefined
  const u = view.w / size.w, k = scale(view, size), full = isFull(view, size)
  const legible = (s: number) => s / u >= 6 // 画面上で読めない大きさの文字は出さない
  const name = !dest ? '' : dest.id === 'f-toilet' ? 'トイレは下の階へ' : dest.kind === 'facility' ? dest.name.replace(/（.*/, '') : (SHORT[dest.name] ?? spoken(dest.name))
  const clear = (s: number) => s / u >= 9 // 行き先と目印の名前は、これより小さければ大きく書き直す
  // 区画の中に店名がはっきり読める大きさで出ているときは、ピンの横に同じ名前を重ねて書かない
  const self = !dest || dest.block?.id === 'hibika'
  const named = !!spot && spot.id !== 'info' && clear(LABEL.get(spot.id)!.size)
  const here = hereText(k)
  const hereBox: Box = [here.left, here.y - here.s, here.x, here.bottom]
  const ir = Math.max(25, 7.5 * u)
  const facs = SHOWN.filter(f => dest?.id !== 'f-' + f.id) // 行き先の設備は、印の代わりにピンを立てる
  // せりふに出る目印のうち、店名が小さすぎるものは大きく書き直す
  const small = lands.filter(m => !clear(LABEL.get(m.block.id)!.size)), kept: Box[] = lands.filter(m => !small.includes(m)).map(m => textBox(m.block)), frame: Box = [view.x, view.y, view.x + view.w, view.y + view.h]
  const put = placeLabels(self ? null : at, self || named ? null : { t: name, at: at ?? [0, 0], block: spot ? boxOf(spot) : undefined }, small.map(m => ({ t: m.t, at: center(m.block.pts), block: boxOf(m.block) })), line, [hereBox, ...kept, [STAFF[0] - 9 * k, STAFF[1] - 9 * k, STAFF[0] + 9 * k, STAFF[1] + 9 * k]], frame, u, facs.map(f => [f.at[0] - ir, f.at[1] - ir, f.at[0] + ir, f.at[1] + ir]), spot ? boxOf(spot) : null)
  return (
    <section className="map">
      <div className="zoom"><b>地下1階{full && <small>拡大すると店名が出ます</small>}</b><button aria-label="拡大" disabled={isClosest(view)} onClick={() => zoom(0.6, focus)}>＋</button><button aria-label="縮小" disabled={full} onClick={() => zoom(1 / 0.6)}>－</button><button disabled={full} onClick={() => setView(clampView(CONTENT, size))}>全体</button>{dest && <button onClick={() => setView(fit)}>道順</button>}</div>
      <svg ref={svg} viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} style={{ touchAction: full ? 'pan-y' : 'none' }} role="group" aria-label="地下1階の地図"
        onPointerDown={e => { if (!touch.current.size) moved.current = false; touch.current.set(e.pointerId, [e.clientX, e.clientY]) }} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
        {BASE}
        {BLOCKS.map(b => {
          const l = LABEL.get(b.id)!, read = legible(l.size), on = !!dest && (dest.block === b || dest.id === 'f-' + b.id), again = small.some(m => m.block === b) || (on && !named && l.count === 1), lines = again ? [] : read ? l.lines : l.count > 1 && legible(26) ? [l.count + '店'] : [], s = read ? l.size : 26
          return (
            <g key={b.id} className={`block ${b.cat}${b.id === 'hibika' ? ' here' : ''}${on ? ' on' : small.some(m => m.block === b) ? ' land' : ''}`} data-land={lands.some(m => m.block === b && !small.includes(m)) || undefined} onClick={tap(() => pickBlock(b))}>
              <polygon points={str(b.pts)} />
              {b.id !== 'hibika' && !(on && b.id === 'info') && <g transform={`rotate(${l.rot} ${l.x} ${l.y})`}>{lines.map((t, i) => <text key={i} x={l.x} y={l.y + (i - (lines.length - 1) / 2) * s * 1.12 + s * 0.35} fontSize={s} className={on && read && (t === name || l.count === 1) ? 'hit' : undefined}>{t}</text>)}</g>}
            </g>
          )
        })}
        {FIX.map((f, i) => legible(20) ? <g key={i}>{f.t.map((t, j) => <text key={j} className="fix" x={f.x} y={f.y + (j - (f.t.length - 1) / 2) * 27 + 7}>{t}</text>)}</g> : f.icon && <path key={i} className="updown" d={UPDOWN} transform={`translate(${f.x - 0.5 * u} ${f.y}) scale(${u})`} />)}
        {AREA_LABELS.filter(a => { const s = Math.max(34, 12 * u), l = a.t.length * s; return !crosses(line, a.x, a.v ? a.y : a.y - s * 0.35, a.v ? s * 1.4 : l * 1.1, a.v ? l * 1.05 : s * 1.4) && ![...put.marks, ...(put.name ? [put.name] : [])].some(m => overlap(m.box, a.v ? [a.x - s * 0.6, a.y - l * 0.52, a.x + s * 0.6, a.y + l * 0.52] : [a.x - l * 0.55, a.y - s, a.x + l * 0.55, a.y + s * 0.3])) }).map((a, i) => <text key={i} className={'area' + (a.v ? ' v' : '')} x={a.x} y={a.y} style={{ fontSize: Math.max(34, 12 * u), strokeWidth: Math.max(7, 2.5 * u) }}>{a.t}</text>)}
        {facs.map(f => (
          <g key={f.id} className="fac" onClick={tap(() => onPick(DESTS.filter(d => d.id === 'f-' + f.id)))}><circle cx={f.at[0]} cy={f.at[1]} r={ir} /><text x={f.at[0]} y={f.at[1] + ir * 0.36} style={{ fontSize: ir * (MARK[f.id].length > 2 ? 0.82 : MARK[f.id].length > 1 ? 0.92 : 1.2) }}>{MARK[f.id]}</text></g>))}
        {line.length > 1 && <><polyline className="route back" points={str(line)} strokeWidth={13 * k} /><polyline className="route" points={str(line)} strokeWidth={7 * k} /></>}
        {put.marks.map((m, i) => <text key={i} className="mark" x={m.x} y={m.y + m.s * 0.35} fontSize={m.s} strokeWidth={3 * u}>{m.t}</text>)}
        {at && dest!.block?.id !== 'hibika' && <g className="pin">
          <path transform={`translate(${at[0]} ${at[1]}) scale(${k})`} d={PIN} /><circle cx={at[0]} cy={at[1] - 23 * k} r={4.6 * k} />
          {put.name && <text x={put.name.x} y={put.name.y + put.name.s * 0.35} fontSize={put.name.s} strokeWidth={3 * u}>{put.name.t}</text>}
        </g>}
        <g className="me">
          {!here.beside && <path d={`M${STAFF[0]} ${STAFF[1]}L340 735V905`} strokeWidth={2 * k} />}
          <circle className="halo" cx={STAFF[0]} cy={STAFF[1]} r={20 * k} /><circle className="dot" cx={STAFF[0]} cy={STAFF[1]} r={8.5 * k} strokeWidth={3 * k} />
          <text x={here.x} y={here.y} fontSize={here.s} strokeWidth={5 * k} style={{ textAnchor: 'end' }}>{here.beside ? <><tspan x={here.x}>現在地</tspan><tspan x={here.x} dy={here.s * 1.15}>（ヒビカ）</tspan></> : HERE}</text>
        </g>
      </svg>
      <ul className="legend">{CATS.map(([c, t]) => <li key={c}><i className={c} />{t}</li>)}</ul>
    </section>
  )
}
