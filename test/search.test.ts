import { expect, it, describe } from 'vitest'
import { search } from '../src/lib/search.ts'
const top = (q: string) => { const r = search(q); return [...r.hits, ...r.maybe].map(h => h.dest.id) }

describe('検索', () => {
  it.each([['もんしぇる', 'モンシェール'], ['ぼんしぇーる', 'モンシェール'], ['どうじまろーる', 'モンシェール'], ['どじまロール', 'モンシェール'], ['堂島ロール', 'モンシェール'], ['ごーごーいち', '551蓬莱'], ['ほうらい', '551蓬莱'], ['れんりんや', 'ねんりん家'], ['なんとかオズミ', 'マサヒコ オズミ パリ'], ['オズミ マサヒコ', 'マサヒコ オズミ パリ'], ['肉まん', '551蓬莱'], ['tartine', 'タルティン'], ['monsheru', 'モンシェール']])('%s → %s', (q, n) => expect(top(q)).toContain('s-' + n))
  it.each(['ガトーフェスタハラダ', 'スターバックス', 'ユニクロ', 'くすり', 'ワイン'])('館内にない「%s」を、確実な一致として出さない', q => expect(search(q).hits.map(h => h.dest.name)).toEqual([]))
})
