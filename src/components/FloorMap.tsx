import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as raw from '../data/map.ts'
import type { Block, Cat, P } from '../data/map.ts'
import { center, DESTS, spoken, type Dest } from '../data/dests.ts'
import { FACILITIES } from '../data/facilities.ts'
import { overlap, placeLabels, type Box } from '../lib/labels.ts'
import { landmarks } from '../lib/landmarks.ts'
import { depth, fitNames, rows, wide } from '../lib/names.ts'
import { inside, route } from '../lib/route.ts'
import { turn, turnBox } from '../lib/turn.ts'
import { clampView, CONTENT, isFull, zoomView, type Size, type View } from '../lib/view.ts'

// ここから下の座標は、すべて店員の見え方（正面が上）に回したもの
const round = <T extends { pts: P[] }>(b: T): T => ({ ...b, pts: b.pts.map(turn) })
const BLOCKS = raw.BLOCKS.map(round), SOLIDS = raw.SOLIDS.map(round), WALL = raw.WALL.map(turn), STAIRS = raw.STAIRS.map(turn), ESC_CONCOURSE = raw.ESC_CONCOURSE.map(turn), STAFF = turn(raw.STAFF), START = turn(raw.START)
const AREA_LABELS = raw.AREA_LABELS.map(a => { const [x, y] = turn([a.x, a.y]); return { t: a.t, x, y, v: !a.v && a.t.length > 2 } })
const str = (p: P[]) => p.map(q => q.join(',')).join(' ')
const SHORT: Record<string, string> = { 'カゴメ グリーンズ キャッチ ザ レインボー': 'カゴメ', 'アンティカイタリアーナ（チーズ＆生ハム）': 'アンティカイタリアーナ' }
// 四角でない区画は、店名を置く範囲を決めておく [左, 上, 右, 下, 傾き]
const LABEL_BOX: Record<string, [number, number, number, number, number?]> = {
  caramel: [577, 1269, 762, 1325], taneyachaya: [967, 14, 1382, 76], adachi: [495, 190, 610, 304, -24], kurofune: [602, 146, 717, 255, -24], nespresso: [382, 255, 505, 362], fuku: [802, 230, 976, 294, -22],
  isshin: [790, 368, 920, 447], overseas: [1480, 652, 1790, 738], info: [470, 1606, 668, 1640], sugar: [610, 1488, 760, 1575], curry: [796, 1487, 930, 1600], itohan: [1026, 1643, 1180, 1735], yugo: [796, 1643, 968, 1735], toraya: [812, 50, 960, 150], ukichi: [1044, 1518, 1114, 1554],
}
const LABEL = new Map(BLOCKS.map(b => {
  const names = b.label ? [b.label] : DESTS.filter(d => d.block?.id === b.id).map(d => SHORT[d.name] ?? spoken(d.name))
  const xs = b.pts.map(p => p[0]), ys = b.pts.map(p => p[1]), own = LABEL_BOX[b.id]
  const [x0, y0, x1, y1] = own ? turnBox(own) : [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
  return [b.id, { names, w: x1 - x0, ...fitNames(names, x1 - x0 - 8, y1 - y0 - 6, 27), x: (x0 + x1) / 2, y: (y0 + y1) / 2, rot: own?.[4] ?? 0, count: names.length }]
}))
// 売場ではなく、設備として案内する区画
const COUNTERS = ['overseas', 'servicec', 'exchange', 'info']
const HERE = '現在地（ヒビカ）'
/** 現在地の文字は、ヒビカの背中側（建物の外）に置く */
const hereText = (k: number) => { const s = Math.min(19 * k, 62), x = 700, y = Math.max(...BLOCKS.find(b => b.id === 'hibika')!.pts.map(p => p[1])) + 1.25 * s; return { s, x, y, right: x + wide(HERE) * s, bottom: y + 0.5 * s } }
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
const SHOWN = FACILITIES.filter(f => MARK[f.id]).map(f => ({ ...f, at: turn(f.at) }))
const UPDOWN = 'M-6 3 -3-3 0 3ZM1-3H7L4 3Z' // 上りと下りの三角
const FIX: { x: number; y: number; t: string[]; icon: boolean; tall?: boolean }[] = [
  { x: 617, y: 851, t: ['上り・下り', 'エスカレーター'], icon: true }, { x: 1409, y: 1403, t: ['上り・下り', 'エスカレーター'], icon: true },
  { x: 831, y: 460, t: ['エスカレーター'], icon: true, tall: true }, { x: 762, y: 462, t: ['階段'], icon: false, tall: true },
]
/** 地図の1目盛りが画面の何pxかから、印の倍率を出す */
const scale = (v: View, s: Size) => (v.w / s.w) * 0.62
/** ピンの先を、区画の上の縁に合わせる（区画の中の店名を隠さないため） */
const boxOf = (b: Block): Box => { const xs = b.pts.map(p => p[0]), ys = b.pts.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] }
/** 区画の中に書いてある店名の範囲 */
const textBox = (b: Block): Box => { const l = LABEL.get(b.id)!, k = l.cols.length, a = ((Math.max(...l.cols.flat().map(x => wide(x.t))) * l.size + 8) * k) / 2 - 4, d = (Math.max(...l.cols.map(depth)) * l.size) / 2, [w, h] = l.tall ? [d, a] : [a, d]; return [l.x - w, l.y - h, l.x + w, l.y + h] }
const topOf = (b: Block): P => { const [x, y] = center(b.pts); let t = Math.min(...b.pts.map(p => p[1])); while (t < y && !inside([x, t + 1], b.pts)) t += 2; return [x, t + 5] }
/** 道順の線が売場名の上を通るか */
const crosses = (line: P[], x: number, y: number, w: number, h: number) => line.some((q, i) => i > 0 && Array.from({ length: 41 }, (_, n) => n / 40).some(t => { const p = line[i - 1]; return Math.abs(p[0] + (q[0] - p[0]) * t - x) < w / 2 && Math.abs(p[1] + (q[1] - p[1]) * t - y) < h / 2 }))

/** 道順の線の、すぐ両側にある区画か */
const beside = (line: P[], b: Box) => line.some((q, i) => {
  if (!i) return false
  const p = line[i - 1], m = 30, n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 40)
  for (let j = 0; j <= n; j++) { const x = p[0] + ((q[0] - p[0]) * j) / n, y = p[1] + ((q[1] - p[1]) * j) / n; if (x > b[0] - m && x < b[2] + m && y > b[1] - m && y < b[3] + m) return true }
  return false
})
export function FloorMap({ dest, whole, onPick }: { dest: Dest | null; whole: boolean; onPick: (d: Dest[]) => void }) {
  const line = useMemo(() => (dest && dest.block?.id !== 'hibika' ? route(dest).map(turn) : []), [dest])
  const [size, setSize] = useState<Size>({ w: 360, h: 360 })
  const [view, setView] = useState<View>(() => clampView(CONTENT, size))
  const svg = useRef<SVGSVGElement>(null), touch = useRef(new Map<number, P>()), moved = useRef(false)
  // 遠い行き先ほど地図を縦に長くして、店名の大きさを保つ
  const tall = useMemo(() => { if (!dest || !line.length) return 0; const ys = [...line, STAFF, ...(BLOCKS.find(b => b.id === dest.block?.id)?.pts ?? [])].map(p => p[1]); return Math.max(...ys) - Math.min(...ys) + 260 }, [dest, line])
  useLayoutEffect(() => {
    const read = () => { const r = svg.current!.getBoundingClientRect(); if (r.width && r.height) setSize(s => (s.w === r.width && s.h === r.height ? s : { w: r.width, h: r.height })) }
    read()
    const o = new ResizeObserver(read)
    o.observe(svg.current!)
    return () => o.disconnect()
  }, [])
  const goal = dest && (dest.block?.id ?? dest.id.replace(/^f-/, '')), spot = goal ? BLOCKS.find(b => b.id === goal) : undefined
  const at = useMemo<P | null>(() => (dest ? (spot ? topOf(spot) : turn(dest.at)) : null), [dest, spot])
  const lands = useMemo(() => (dest ? landmarks(dest).filter(m => m.block.id !== 'hibika').map(m => ({ t: m.t, block: BLOCKS.find(b => b.id === m.block.id)! })) : []), [dest])
  // 道順・ピン・現在地・せりふの目印を必ず入れ、店名が読める大きさを保てるだけ、通り道の両側の店も入れる
  const fit = useMemo<View>(() => {
    if (!dest || !at) return clampView(CONTENT, size)
    const must: P[] = [...line, STAFF, START, turn(dest.at), ...(spot?.pts ?? []), ...lands.flatMap(m => m.block.pts)]
    const side = BLOCKS.filter(b => beside(line, boxOf(b))).flatMap(b => b.pts)
    const frame = (more: number) => {
      const span = (i: 0 | 1) => { const a = must.map(p => p[i]), b = [...must, ...side].map(p => p[i]), lo = Math.min(...a), hi = Math.max(...a); return [lo + (Math.min(...b) - lo) * more, hi + (Math.max(...b) - hi) * more] }
      const [x0, x1] = span(0), [y0, y1] = span(1)
      let v = clampView({ x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, size)
      for (let i = 0; i < 6; i++) {
        const k = scale(v, size), here = hereText(k), x = Math.min(x0, here.x) - 14 * k, y = Math.min(y0, at[1] - 44 * k) - 8 * k
        v = clampView({ x, y, w: Math.max(x1, here.right) + 14 * k - x, h: Math.max(y1, here.bottom) + 10 * k - y }, size)
      }
      return clampView({ x: v.x - Math.max(0, 1.35 * size.w - v.w) / 2, y: v.y - Math.max(0, 1.35 * size.h - v.h) / 2, w: Math.max(v.w, 1.35 * size.w), h: Math.max(v.h, 1.35 * size.h) }, size)
    }
    const views = [1, 0.8, 0.6, 0.4, 0.2, 0].map(frame)
    return views.find(v => v.w / size.w <= 1.75) ?? views[views.length - 1]
  }, [dest, at, line, size, lands, spot])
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
  // 店名が読めないほど広く見ているときは、選ばずにそこへ近づく
  const pickBlock = (b: Block) => { if (b.id !== goal && LABEL.get(b.id)!.size / u < 7 && !small.some(m => m.block === b)) { const [x, y] = center(b.pts), w = Math.min(view.w * 0.55, 1.6 * size.w); setView(clampView({ x: x - w / 2, y: y - w / 2, w, h: 0 }, size)) } else onPick(DESTS.filter(d => (COUNTERS.includes(b.id) ? d.id === 'f-' + b.id : d.block?.id === b.id))) }
  const u = view.w / size.w, k = scale(view, size), full = isFull(view, size)
  const legible = (s: number) => s / u >= 5.5 // 画面上で読めない大きさの文字は出さない
  const name = !dest ? '' : dest.id === 'f-toilet' ? 'トイレは下の階へ' : dest.kind === 'facility' ? dest.name.replace(/（.*/, '') : (SHORT[dest.name] ?? spoken(dest.name))
  const clear = (s: number) => s / u >= 9 // 行き先と目印の名前は、これより小さければ大きく書き直す
  // 区画の中に店名がはっきり読める大きさで出ているときは、ピンの横に同じ名前を重ねて書かない
  const self = !dest || dest.block?.id === 'hibika'
  const named = !!spot && spot.id !== 'info' && clear(LABEL.get(spot.id)!.size)
  const here = hereText(k)
  const hereBox: Box = [here.x, here.y - here.s, here.right, here.bottom]
  const ir = Math.max(25, 7.5 * u)
  const facs = SHOWN.filter(f => dest?.id !== 'f-' + f.id) // 行き先の設備は、印の代わりにピンを立てる
  // せりふに出る目印のうち、店名が小さすぎるものは大きく書き直す
  const small = lands.filter(m => { const l = LABEL.get(m.block.id)!; return l.size / u < (l.count > 1 ? 7 : 9) }), kept: Box[] = lands.filter(m => !small.includes(m)).map(m => textBox(m.block)), frame: Box = [view.x, view.y, view.x + view.w, view.y + view.h]
  const put = placeLabels(self ? null : at, self || named ? null : { t: name, at: at ?? [0, 0], block: spot ? boxOf(spot) : undefined }, small.map(m => ({ t: m.t, at: center(m.block.pts), block: boxOf(m.block) })), line, [hereBox, ...kept, [STAFF[0] - 9 * k, STAFF[1] - 9 * k, STAFF[0] + 9 * k, STAFF[1] + 9 * k]], frame, u, facs.map(f => [f.at[0] - ir, f.at[1] - ir, f.at[0] + ir, f.at[1] + ir]), spot ? boxOf(spot) : null)
  // 拡大ボタンは、道順・ピン・名前にいちばん重ならない隅に置く。指で動かしている間は場所を変えない
  const corner = useRef('bl'), home = view === fit
  if (home) {
    const w = 72 * u, h = 60 * u, [x0, y0, x1, y1] = frame
    const busy: Box[] = [hereBox, [STAFF[0] - 20 * k, STAFF[1] - 20 * k, STAFF[0] + 20 * k, STAFF[1] + 20 * k], ...put.marks.map(m => m.box), ...(put.name ? [put.name.box] : []), ...lands.map(m => boxOf(m.block)), ...(spot ? [boxOf(spot)] : []), ...(at ? [[at[0] - 14 * k, at[1] - 38 * k, at[0] + 14 * k, at[1]] as Box] : [])]
    const cost = (b: Box) => busy.reduce((s, q) => s + Math.max(0, Math.min(b[2], q[2]) - Math.max(b[0], q[0])) * Math.max(0, Math.min(b[3], q[3]) - Math.max(b[1], q[1])), 0) + (crosses(line, (b[0] + b[2]) / 2, (b[1] + b[3]) / 2, w, h) ? 4000 * u * u : 0)
    const spots: [string, Box][] = [['bl', [x0, y1 - h, x0 + w, y1]], ['br', [x1 - w, y1 - h, x1, y1]], ['tl', [x0, y0, x0 + w, y0 + h]], ['tr', [x1 - w, y0, x1, y0 + h]]]
    corner.current = spots.map(([c, b]) => [c, cost(b)] as const).reduce((a, b) => (b[1] < a[1] ? b : a))[0]
  }
  return (
    <section className={'map' + (whole ? ' whole' : '')}>
      <svg ref={svg} viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} style={{ touchAction: full || view === fit ? 'pan-y' : 'none', '--need': `${Math.round(tall / 1.7)}px` } as React.CSSProperties} role="group" aria-label="地下1階の地図"
        onPointerDown={e => { if (!touch.current.size) moved.current = false; touch.current.set(e.pointerId, [e.clientX, e.clientY]) }} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}>
        {BASE}
        {BLOCKS.map(b => {
          const l = LABEL.get(b.id)!, on = b.id === goal, land = lands.find(m => m.block === b), again = small.some(m => m.block === b) || (on && !named && l.count === 1), s = Math.min(l.size, 16 * u)
          return (
            <g key={b.id} className={`block ${b.cat}${b.id === 'hibika' ? ' here' : ''}${on ? ' on' : land ? ' land' : ''}`} data-land={(land && !again) || undefined} onClick={tap(() => pickBlock(b))}>
              <polygon points={str(b.pts)} />
              {b.id !== 'hibika' && !(on && b.id === 'info') && !again && legible(l.size) && <g transform={`rotate(${l.rot} ${l.x} ${l.y})`} className={l.tall ? 'tall' : undefined}>{l.cols.flatMap((c, k) => { const at = rows(c), dx = (k - (l.cols.length - 1) / 2) * (l.w / l.cols.length); return c.map((n, i) => <text key={k + '-' + i} x={l.tall ? l.x - at[i] * s : l.x + dx} y={l.tall ? l.y : l.y + (at[i] + 0.36) * s} fontSize={s} className={on && (l.count === 1 || l.names[n.n] === name) ? 'hit' : land && (l.count === 1 || l.names[n.n].includes(land.t)) ? 'seen' : undefined}>{n.t}</text>) })}</g>}
            </g>
          )
        })}
        {FIX.map((f, i) => legible(20) ? <g key={i}>{f.t.map((t, j) => <text key={j} className={'fix' + (f.tall ? ' tall' : '')} x={f.x} y={f.tall ? f.y : f.y + (j - (f.t.length - 1) / 2) * 27 + 7}>{t}</text>)}</g> : f.icon && <path key={i} className="updown" d={UPDOWN} transform={`translate(${f.x - 0.5 * u} ${f.y}) scale(${u})`} />)}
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
          
          <circle className="halo" cx={STAFF[0]} cy={STAFF[1]} r={20 * k} /><circle className="dot" cx={STAFF[0]} cy={STAFF[1]} r={8.5 * k} strokeWidth={3 * k} />
          <text x={here.x} y={here.y} fontSize={here.s} strokeWidth={5 * k} style={{ textAnchor: 'start' }}>{HERE}</text>
        </g>
      </svg>
      {dest && !home ? <button className={'zoom ' + corner.current} onClick={() => setView(fit)}>道順</button> : !full && <button className={'zoom ' + corner.current} onClick={() => setView(clampView(CONTENT, size))}>全体</button>}
      {whole && <p className="tip">売場に触れると、大きくなって店名が出ます。</p>}
      {whole && <ul className="legend">{CATS.map(([c, t]) => <li key={c}><i className={c} />{t}</li>)}</ul>}
    </section>
  )
}
