import { BLOCKS, SOLIDS, START, WALL, type P } from '../data/map.ts'
import type { Dest } from '../data/dests.ts'

export const inside = ([x, y]: P, pts: P[]) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [a, b] = pts[i], [d, e] = pts[j]; if (b > y !== e > y && x < ((d - a) * (y - b)) / (e - b) + a) c = !c } return c }
const seg = ([x, y]: P, [a, b]: P, [c, d]: P) => { const l = (c - a) ** 2 + (d - b) ** 2, t = l ? Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / l)) : 0; return Math.hypot(x - a - t * (c - a), y - b - t * (d - b)) }
export const edgeDist = (p: P, pts: P[]) => pts.reduce((m, q, i) => Math.min(m, seg(p, q, pts[(i + 1) % pts.length])), Infinity)

const S = 6, NX = Math.ceil(1876 / S), NY = Math.ceil(1969 / S)
const solids = [...BLOCKS.map(b => b.pts), ...SOLIDS.map(s => s.pts)]
let grid: Float32Array | null = null // 0=通れない、それ以外=壁からの余裕に応じた重み
function build() {
  const g = new Float32Array(NX * NY)
  const boxes = solids.map(s => [Math.min(...s.map(p => p[0])), Math.min(...s.map(p => p[1])), Math.max(...s.map(p => p[0])), Math.max(...s.map(p => p[1]))])
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const p: P = [i * S, j * S]
    if (!inside(p, WALL)) continue
    let d = edgeDist(p, WALL)
    for (let k = 0; k < solids.length && d > 0; k++) {
      const [a, b, c, e] = boxes[k]
      if (p[0] < a - 14 || p[0] > c + 14 || p[1] < b - 14 || p[1] > e + 14) continue
      d = inside(p, solids[k]) ? 0 : Math.min(d, edgeDist(p, solids[k]))
    }
    if (d >= 5) g[j * NX + i] = d < 13 ? 1.6 : 1
  }
  return g
}
// せりふで「551さん」「壁沿い」を目印にする売場は、線も551さんの前を通す
const BY_551: P = [1236, 966]
const WALL_ROW = ['ippin', 'horai551', 'osakaou', 'saikabou', 'fourrue', 'aster', 'deli2', 'sushiman', 'gohan', 'hageten', 'nadaman', 'minokichi', 'pariya', 'jiraiya', 'tori', 'umenohana']
const near = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 12

/** 通路だけを通る線。売場の区画は横切らない */
export function route(d: Dest): P[] {
  const done = (p: P) => (d.goal || !d.block ? near(p, d.goal ?? d.at) : edgeDist(p, d.block.pts) < 13)
  if (!d.block || !WALL_ROW.includes(d.block.id) || d.name === 'パリヤ') return leg(START, done)
  const a = leg(START, p => near(p, BY_551) || (d.block!.id === 'ippin' && done(p)))
  return done(a[a.length - 1]) ? a : [...a, ...leg(a[a.length - 1], done).slice(1)]
}
function leg(o: P, done: (p: P) => boolean): P[] {
  grid ??= build()
  const g = grid, start = Math.round(o[1] / S) * NX + Math.round(o[0] / S)
  const cost = new Float32Array(NX * NY).fill(Infinity), from = new Int32Array(NX * NY).fill(-1)
  const buckets: number[][] = []
  const push = (n: number, c: number) => (buckets[Math.floor(c * 2)] ??= []).push(n)
  cost[start] = 0; push(start, 0)
  let end = -1
  for (let b = 0; b < buckets.length && end < 0; b++) for (let q = 0; buckets[b] && q < buckets[b].length; q++) {
    const n = buckets[b][q]
    if (Math.floor(cost[n] * 2) !== b) continue
    const x = n % NX, y = (n / NX) | 0
    if (done([x * S, y * S])) { end = n; break }
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue
      const m = (y + dy) * NX + x + dx
      if (x + dx < 0 || x + dx >= NX || !g[m] || (dx && dy && (!g[y * NX + x + dx] || !g[(y + dy) * NX + x]))) continue
      const c = cost[n] + (dx && dy ? 1.45 : 1) * g[m]
      if (c < cost[m] - 1e-4) { cost[m] = c; from[m] = n; push(m, c) }
    }
  }
  if (end < 0) return []
  const path: P[] = []
  for (let n = end; n >= 0; n = from[n]) path.push([(n % NX) * S, ((n / NX) | 0) * S])
  path.reverse()
  // 見通せる点どうしをつないで、なめらかにする
  const see = (a: P, b: P) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.ceil(l / 3); for (let i = 1; i < k; i++) { const x = Math.round((a[0] + ((b[0] - a[0]) * i) / k) / S), y = Math.round((a[1] + ((b[1] - a[1]) * i) / k) / S); if (!g[y * NX + x]) return false } return true }
  const out: P[] = [path[0]]
  for (let i = 0; i < path.length - 1;) { let j = path.length - 1; while (j > i + 1 && !see(path[i], path[j])) j--; out.push(path[j]); i = j }
  return out
}
