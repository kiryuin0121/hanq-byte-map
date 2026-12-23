import { describe, expect, it } from 'vitest'
import { ANSWERS } from '../src/data/answers.ts'
import { destById } from '../src/data/dests.ts'
import { search } from '../src/lib/search.ts'
describe('店名でない質問', () => {
  it('案内先がすべて実在する', () => { for (const a of ANSWERS) for (const id of a.to) expect(destById(id), id).toBeTruthy() })
  it.each([['気分が悪い', '具合'], ['子供が倒れた', '具合'], ['迷子', '迷子'], ['落とし物', '落とし物'], ['ここどこ', 'いまいる'], ['いま何階', 'いまいる'], ['一番近い出口', '近い出口'], ['外に出たい', '近い出口'], ['電車', '電車'], ['地下鉄', '地下鉄'], ['阪神百貨店', '阪神百貨店'], ['授乳室', '授乳室'], ['ATM', 'ATM'], ['喫煙所', '喫煙所'], ['ゴミ箱', 'ゴミ箱'], ['イートイン', '休める'], ['座れるところ', '休める'], ['待ち合わせ場所', '待ち合わせ'], ['車椅子', '車いす'], ['ベビーカー', '車いす'], ['荷物が重い', '荷物'], ['宅配で送りたい', '配送'], ['クリスマスケーキ受取', 'クリスマス'], ['駐車券', '駐車'], ['甘くないもの', '甘くない'], ['手土産おすすめ', '手土産'], ['日持ちするもの', '手土産'], ['期間限定のお菓子', '催し'], ['お買い得品', '催し'], ['上の階', '上の階']])('%s → %s', (q, t) => expect(search(q).answer?.title).toContain(t))
  it.each(['トイレ何階', 'お手洗いは何階ですか', 'といれなんかい'])('%s → トイレ', q => { const r = search(q); expect(r.answer).toBeUndefined(); expect(r.hits[0].dest.id).toBe('f-toilet') })
})
