import { expect, it } from 'vitest'
import { DESTS, destById } from '../src/data/dests.ts'
import { passing } from '../src/lib/passing.ts'
const go = DESTS.filter(d => d.block?.id !== 'hibika')
it.each(go.map(d => [d.name, d] as const))('%s: 通り道の店が左右で重ならず、行き先とヒビカを含まない', (_, d) => {
  const { left, right } = passing(d), all = [...left, ...right].map(b => b.id)
  expect(new Set(all).size).toBe(all.length)
  expect(all).not.toContain('hibika')
  expect(all).not.toContain(d.block?.id)
})
it('551へ行くとき、バトンドールの区画は左手、カゴメ側の区画は右手', () => {
  const { left, right } = passing(destById('s-551蓬莱')!)
  expect(left.map(b => b.id)).toContain('baton')
  expect(right.map(b => b.id)).toContain('waffle')
})
