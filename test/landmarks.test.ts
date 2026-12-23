import { describe, expect, it } from 'vitest'
import { DESTS, destById, spoken } from '../src/data/dests.ts'
import { landmarks } from '../src/lib/landmarks.ts'
import { search, SURE_ENOUGH } from '../src/lib/search.ts'
describe('せりふの目印', () => {
  it('美濃吉の目印は551', () => { expect(landmarks(destById('s-美濃吉')!).map(m => m.t)).toEqual(['551']) })
  it.each(DESTS.map(d => [d.name, d] as const))('%s: 「〇〇さん」と呼ぶ店が地図の区画に結びつく', (_, d) => {
    const own = DESTS.filter(x => x === d || (x.block && x.block === d.block)).flatMap(x => [x.name, spoken(x.name), ...x.alias])
    const known = [...own, ...landmarks(d).map(l => l.t)]
    for (const m of d.script.say.matchAll(/([^、。]+?)さん(?!だ)/g)) if (!m[1].endsWith('パン屋')) expect(known.some(t => m[1].endsWith(t)), m[1]).toBe(true)
  })
})
it.each(['スターバックス', 'マクドナルド', 'ユニクロ', 'ニトリ', 'ルピシア'])('館内にない %s では店名を聞き返さない', q => { const r = search(q); expect(r.hits).toEqual([]); expect(r.maybe[0]?.score ?? 0).toBeLessThan(SURE_ENOUGH) })
it.each(['もんしぇる', 'ごでぃわ', 'みのきつ', 'なだはん', 'もろどふ'])('聞き間違い %s では聞き返す', q => { expect(search(q).maybe[0].score).toBeGreaterThanOrEqual(SURE_ENOUGH) })
