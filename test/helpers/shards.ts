import { describe, expect, it } from 'vitest'
import { DESTS } from '../../src/data/dests.ts'
import { ITEM_YOMI } from '../../src/data/keywords.ts'
import { search } from '../../src/lib/search.ts'
const top = (q: string) => { const r = search(q); return [...(r.answer?.to ?? []), ...[...r.hits, ...r.maybe].map(h => h.dest.id)] }
export const OF = 4
/** 全件を OF 個に分けて並列に検査する。合わせると全行き先になる */
export const run = (k: number) => describe(`検索 ${k + 1}/${OF}`, () => {
  const MINE = DESTS.filter((_, i) => i % OF === k)
  it.each(MINE.map(d => [d.name, d] as const))('%s: 名前・読み・別名・商品で出る', (_, d) => {
    expect(top(d.name)[0]).toBe(d.id)
    expect(top(d.yomi).slice(0, 2)).toContain(d.id)
    for (const a of d.alias) expect(top(a), a).toContain(d.id)
    for (const i of d.items) for (const w of [i, ...(ITEM_YOMI[i] ?? [])]) expect(top(w), w).toContain(d.id)
    for (const s of ['どこ', 'はどこですか', 'さんはどこ', 'に行きたい', 'の場所']) expect(top(d.yomi + s).slice(0, 5), s).toContain(d.id)
  })
  it('聞き間違い（機械的に作った全変形）でも候補5件に入る', () => {
    const swap: [RegExp, string][] = [...'かが きぎ くぐ けげ こご さざ しじ すず せぜ そぞ ただ てで とど はば はぱ ばぱ ひび びぴ ふぶ ぶぷ へべ べぺ ほぼ ぼぽ らだ りで るむ れで ろど しひ いえ えい うお おう ちし まな みに むぬ めね もの'.split(' ')].flatMap(([a, b]): [RegExp, string][] => [[new RegExp(a), b], [new RegExp(b), a]])
    let n = 0; const miss: string[] = []
    for (const d of MINE) {
      if (d.kind === 'facility') continue
      const v = new Set<string>()
      for (const [a, b] of swap) if (a.test(d.yomi)) v.add(d.yomi.replace(a, b))
      v.add(d.yomi.replace(/ー/g, '')); v.add(d.yomi.replace(/っ/g, '')); v.add(d.yomi.replace(/ん/, '')); v.add(d.yomi.replace(/ぃ/g, 'い').replace(/ぇ/g, 'え'))
      if (d.yomi.length >= 5) { v.add(d.yomi.slice(1)); v.add(d.yomi.slice(0, -1)); for (let i = 1; i < d.yomi.length - 1; i++) v.add(d.yomi.slice(0, i) + d.yomi.slice(i + 1)) }
      for (const q of v) { n++; const r = search(q); if (!r.hits.slice(0, 5).some(h => h.dest === d) && !r.maybe.some(h => h.dest === d)) miss.push(`${d.yomi} ← ${q}`) }
    }
    console.log(`聞き間違い ${n} 通り / 候補外 ${miss.length}`, miss.slice(0, 60))
    expect(miss.length / n).toBeLessThan(0.01)
  })
  it('店名・読み・商品で探したときに、答えカードが横取りしない', () => {
    expect(MINE.filter(d => d.kind === 'shop').flatMap(d => [d.name, d.yomi, ...d.alias, ...d.items].filter(q => search(q).answer).map(q => d.name + ':' + q))).toEqual([])
  })
})
