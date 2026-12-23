import { expect, it } from 'vitest'
import { DESTS } from '../src/data/dests.ts'
import { BLOCKS, SOLIDS, WALL, type P } from '../src/data/map.ts'
import { edgeDist, inside, route } from '../src/lib/route.ts'
const solid = [...BLOCKS.map(b => b.pts), ...SOLIDS.map(s => s.pts)]
it.each(DESTS.map(d => [d.id, d] as const))('%s: 経路が通路だけを通る', (_, d) => {
  const r = route(d), bad: string[] = []
  expect(r.length).toBeGreaterThan(0)
  for (let i = 1; i < r.length; i++) for (let t = 0; t <= 1; t += 0.02) {
    const p: P = [r[i - 1][0] + (r[i][0] - r[i - 1][0]) * t, r[i - 1][1] + (r[i][1] - r[i - 1][1]) * t]
    if (!inside(p, WALL)) bad.push('壁 ' + p)
    for (const s of solid) if (inside(p, s) && edgeDist(p, s) >= 2) bad.push('区画 ' + p)
  }
  expect(bad).toEqual([])
})
