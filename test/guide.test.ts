import { describe, expect, it } from 'vitest'
import { DESTS, spoken } from '../src/data/dests.ts'
import { BLOCKS } from '../src/data/map.ts'
import { ITEM_YOMI } from '../src/data/keywords.ts'
import { SCRIPTS } from '../src/data/scripts.ts'
import { SHOPS } from '../src/data/shops.ts'
import { bearing } from '../src/lib/direction.ts'

describe('全行き先', () => {
  it('IDと区画に重複・漏れがない', () => {
    expect(new Set(DESTS.map(d => d.id)).size).toBe(DESTS.length)
    for (const b of BLOCKS) expect(DESTS.some(d => d.block === b) || ['overseas', 'servicec', 'exchange', 'info'].includes(b.id), b.id).toBe(true)
    for (const id of Object.keys(SCRIPTS)) expect(DESTS.some(d => d.block?.id === id || d.id === 'f-' + id), id).toBe(true)
  })
  it.each(DESTS.map(d => [d.id, d] as const))('%s: 案内文が規則どおり', (_, d) => {
    const { say, hand } = d.script
    expect(say).not.toMatch(/\{|undefined|メートル|ブロック|区画|経路|北|南へ|東|西へ|歩/.test(d.name) ? /\{/ : /\{|undefined|メートル|ブロック|区画|経路|北へ|南へ|東へ|西へ|歩で/)
    expect(say.length).toBeLessThanOrEqual(105)
    if (d.kind === 'shop' && d.name !== 'ヒビカ') { expect(say).toContain(spoken(d.name)); expect(say.split(spoken(d.name) + 'さん').length, '自分を目印にしない').toBe(2) }
    expect(hand.length).toBeGreaterThan(3)
  })
  it.each(DESTS.filter(d => !['hibika'].includes(d.block?.id ?? '') && d.id !== 'f-ayogashi').map(d => [d.id, d] as const))('%s: しぐさの向きが地図と合う', (_, d) => {
    const a = bearing(d.at), h = d.script.hand
    const want = h.includes('左ななめ前') ? -35 : h.includes('右ななめ前') ? 35 : h.includes('左うしろ') ? -138 : h.includes('うしろへ') ? 180 : h.startsWith('左') ? -80 : h.startsWith('右') ? 80 : h.startsWith('正面') ? 0 : NaN
    const diff = Math.abs(((a - want + 540) % 360) - 180)
    expect(diff, `${a} vs ${want}`).toBeLessThanOrEqual(28)
  })
  it('漢字の商品名には読みがあり、商品には出典がある', () => {
    for (const s of SHOPS) for (const i of s.items) { expect(s.source, s.name).not.toBe(''); if (/[一-龠]/.test(i)) expect(ITEM_YOMI[i], i).toBeTruthy() }
  })
})
