import { BLOCKS, type Block, type P } from '../data/map.ts'
import type { Dest } from '../data/dests.ts'
import { inside, route } from './route.ts'

const AREA = BLOCKS.map(b => { const xs = b.pts.map(p => p[0]), ys = b.pts.map(p => p[1]); return { b, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) } })
const blockAt = (q: P) => AREA.find(a => q[0] >= a.x0 && q[0] <= a.x1 && q[1] >= a.y0 && q[1] <= a.y1 && inside(q, a.b.pts))?.b
/** 歩く順に、道順のすぐ左手と右手にある区画。線の上の点から真横を見て、最初に当たる区画だけを数える */
export function passing(dest: Dest): { left: Block[]; right: Block[] } {
  const line = route(dest), goal = dest.block?.id ?? dest.id.replace(/^f-/, ''), seen = new Map<Block, { n: [number, number]; first: number }>()
  let step = 0
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]], len = Math.hypot(b[0] - a[0], b[1] - a[1]), d: P = [(b[0] - a[0]) / len, (b[1] - a[1]) / len]
    for (let t = 0; t < len; t += 8, step++) for (const side of [0, 1] as const) {
      const s = side ? 1 : -1 // 元の地図は下が南なので、東へ進むとき右手は南
      for (let r = 4; r <= 80; r += 4) {
        const q: P = [a[0] + d[0] * t - d[1] * s * r, a[1] + d[1] * t + d[0] * s * r], hit = blockAt(q)
        if (!hit) continue
        const e = seen.get(hit) ?? { n: [0, 0], first: step }
        e.n[side]++
        seen.set(hit, e)
        break
      }
    }
  }
  const pick = (side: 0 | 1) => [...seen].filter(([b, e]) => b.id !== goal && b.id !== 'hibika' && e.n[side] >= 4 && e.n[side] > e.n[1 - side] * 2).sort((x, y) => x[1].first - y[1].first).map(([b]) => b)
  return { left: pick(0), right: pick(1) }
}
