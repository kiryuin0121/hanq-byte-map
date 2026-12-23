import { describe, expect, it } from 'vitest'
import { DESTS } from '../src/data/dests.ts'
import { ITEM_SPELL } from '../src/data/keywords.ts'
import { search } from '../src/lib/search.ts'
describe('商品の別の書き方', () => {
  it.each(Object.entries(ITEM_SPELL))('%s', (item, list) => {
    const shops = DESTS.filter(d => d.items.includes(item)).map(d => d.id)
    expect(shops.length, '登録のない商品').toBeGreaterThan(0)
    for (const w of [item, ...list.split('、')]) { const ids = search(w).hits.map(h => h.dest.id); expect(shops.every(s => ids.includes(s)), `${w}: ${ids.slice(0, 4)}`).toBe(true) }
  })
})
