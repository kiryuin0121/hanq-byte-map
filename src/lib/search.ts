import { DESTS, type Dest } from '../data/dests.ts'
import { ANSWERS, type Answer } from '../data/answers.ts'
import { GENRES, ITEM_SPELL, ITEM_YOMI } from '../data/keywords.ts'
import { isKana, morae, norm, romaji, similar, type Mora } from './phonetic.ts'

export type Hit = { dest: Dest; score: number; sure: boolean; via?: string }
/** これ以上似ていれば「〇〇さんでしょうか？」と聞き返す（館外の店66語・聞き間違い22語で決めた境目） */
export const SURE_ENOUGH = 0.82
type Key = { n: string; m: Mora[]; via?: string; w: number }
const key = (s: string, w: number, via?: string): Key => { const n = norm(s); return { n, m: isKana(n) ? morae(n) : [], w, via } }
const INDEX = DESTS.map(d => ({
  d,
  keys: [key(d.name, 1), key(d.yomi, 1), ...d.alias.map(a => key(a, 0.99)), ...d.items.flatMap(i => [key(i, 0.97, i), ...[...(ITEM_YOMI[i] ?? []), ...(ITEM_SPELL[i]?.split('、') ?? [])].map(y => key(y, 0.97, i))])].filter(k => k.n),
}))
const TAIL = /(さん)?(って|のとこ(ろ)?(って|は)?|は|の|に|へ|を|が)?(どこ|何処|どちら|どのへん|どの辺|どっち|何階|なんかい|どうやって|場所|ばしょ|行き方|いきかた|に?上がりたい|に行く|行きたい|いきたい|探して|さがして|欲しい|ほしい|買いたい|かいたい|売って|うって|あります|ありますか|ある|ない|近く|ちかく|となり|隣|お隣).*$/
const HEAD = /^(すみません|すいません|あの|ええと|えっと|ここから|この近くの|この近くに|近くの|ちかくの|一番近い|いちばん近い|最寄りの|もよりの)/
export const clean = (q: string) => { const n = norm(q); let t = n.replace(HEAD, '').replace(TAIL, '').replace(/さん(の)?$/, ''); return t.length ? t : n }

const dice = (a: string, b: string) => { const x = new Set(a), y = new Set(b); let c = 0; x.forEach(k => y.has(k) && c++); return (2 * c) / (x.size + y.size) }

function exact(q: string, k: Key) {
  if (q === k.n) return 1
  if (k.n.startsWith(q) && q.length >= 2) return 0.95
  if (k.n.includes(q) && q.length >= 2) return 0.9
  if (q.includes(k.n) && k.n.length >= (isKana(k.n) ? 3 : 2) && k.n.length >= q.length * (isKana(k.n) && k.n.length === 3 ? 0.55 : 0.35)) return 0.88
  if (q.length === 1 && k.n.startsWith(q)) return 0.8
  return 0
}

export function search(raw: string): { hits: Hit[]; maybe: Hit[]; answer?: Answer } {
  const q0 = clean(raw)
  if (!q0) return { hits: [], maybe: [] }
  const qs = [q0, ...(norm(raw) !== q0 ? [norm(raw)] : [])]
  for (const [re, items] of GENRES) if (re.test(q0)) qs.push(...items.map(norm))
  const parts = raw.trim().split(/[\s・　]+/).map(clean).filter(x => x.length > 1)
  const kana = isKana(q0) ? q0 : /^[a-z]+$/.test(q0) ? romaji(q0) : ''
  const qm = kana ? morae(kana) : []
  // かなと漢字が混ざる入力は、かなの部分だけでも音で探す
  const runs = kana ? [] : (q0.match(/[ぁ-ゖー]{3,}/g) ?? []).map(morae)
  const hits: Hit[] = [], maybe: Hit[] = []
  for (const { d, keys } of INDEX) {
    let best = { s: 0, via: undefined as string | undefined }, near = { s: 0, via: undefined as string | undefined }
    for (const k of keys) {
      for (const q of qs) { const s = exact(q, k) * k.w; if (s > best.s) best = { s, via: k.via } }
      if (k.m.length) {
        let s = qm.length > 1 ? similar(qm, k.m) : 0
        for (const r of runs) s = Math.max(s, similar(r, k.m) * 0.85)
        if (s * k.w > near.s) near = { s: s * k.w, via: k.via }
      } else if (!kana) { const s = dice(q0, k.n) * 0.95; if (s > near.s) near = { s, via: k.via } }
    }
    if (parts.length > 1) {
      const each = parts.map(p => Math.max(...keys.map(k => Math.max(exact(p, k), isKana(p) && k.m.length ? similar(morae(p), k.m) : 0))))
      const avg = each.reduce((a, b) => a + b, 0) / each.length
      if (Math.min(...each) >= 0.88 && avg * 0.94 > best.s) best = { s: avg * 0.94, via: undefined }
      else if (avg * 0.9 > near.s) near = { s: avg * 0.9, via: undefined }
    }
    if (best.s) hits.push({ dest: d, score: best.s + near.s * 0.2, sure: true, via: best.via })
    else if (near.s >= 0.5) maybe.push({ dest: d, score: near.s, sure: false, via: near.via })
  }
  // 漢字の聞き書き違い: 読みが分からないので、同じ漢字を含む短い名前を候補にする
  if (!hits.length && !maybe.length && !kana) for (const { d, keys } of INDEX) {
    const s = Math.max(...keys.filter(k => !k.via && k.n.length <= 5).map(k => ([...q0].some(c => /[一-龠]/.test(c) && k.n.includes(c)) ? dice(q0, k.n) : 0)), 0)
    if (s >= 0.3) maybe.push({ dest: d, score: s, sure: false })
  }
  // 同点は、ヒビカから近い順
  const by = (a: Hit, b: Hit) => Math.round((b.score - a.score) * 100) || a.dest.far - b.dest.far
  hits.sort(by); maybe.sort(by)
  const n = norm(raw), answer = ANSWERS.find(a => a.re.test(n) || a.re.test(q0))
  // 店名でない質問に、音が似ただけの店を混ぜない
  if (answer) return { hits: hits.filter(h => h.score >= 0.9 && !answer.to.includes(h.dest.id)).slice(0, 6), maybe: [], answer }
  return { hits: hits.slice(0, 14), maybe: maybe.filter(m => !hits.length || m.score >= 0.72).slice(0, 5) }
}
