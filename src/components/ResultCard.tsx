import { useMemo } from 'react'
import { DESTS, neighbors, spoken, type Dest } from '../data/dests.ts'
import { passing } from '../lib/passing.ts'
import type { Block } from '../data/map.ts'
import { Cross } from './icons.tsx'
import { bearing } from '../lib/direction.ts'
const inBlock = (b: Block) => b.label ?? DESTS.filter(d => d.block?.id === b.id).map(d => spoken(d.name)).join('、')
export function ResultCard({ dest, via, onDest, onClose }: { dest: Dest; via?: string; onDest: (d: Dest) => void; onClose: () => void }) {
  const near = neighbors(dest), { script } = dest
  // その商品の店が1軒だけなら、店名を確かめるひとことを添える
  const lead = via && DESTS.filter(d => d.items.includes(via)).length === 1 ? `${via}でしたら、${spoken(dest.name)}さんですね。` : ''
  const self = dest.block?.id === 'hibika'
  const way = useMemo(() => (self ? null : passing(dest)), [self, dest])
  return (
    <article className="card">
      <div className={'sign' + (dest.name.length > 11 ? ' long' : '')}>
        {!self && dest.id !== 'f-ayogashi' && <svg viewBox="-50 -50 100 100" aria-hidden="true"><path d="M0-46 34-8 24 2 7-15V46H-7V-15L-24 2-34-8Z" transform={`rotate(${bearing(dest.at)})`} /></svg>}
        <div><h1>{dest.name}{via && <small>{via}</small>}</h1><p>{script.hand}</p></div>
        <button aria-label="案内を閉じる" onClick={onClose}><Cross /></button>
      </div>
      <blockquote>「{lead}{lead ? script.say.replace(spoken(dest.name) + 'さんは、', '') : script.say}」</blockquote>
      {script.more && <details><summary>もうひとこと</summary><p>{script.more}</p></details>}
      {way && way.left.length + way.right.length > 0 && <section className="way"><h2>通り道のお店（手前から順に）</h2>{([['左手', way.left], ['右手', way.right]] as const).map(([t, l]) => <div key={t}><h3>{t}</h3><ul>{l.map(b => <li key={b.id}>{inBlock(b)}</li>)}</ul></div>)}</section>}
      {near.list.length > 0 && <details><summary>{near.same ? '同じ売場のお店' : '近くのお店'}（{near.list.length}）</summary><div className="names">{near.list.map(d => <button key={d.id} onClick={() => onDest(d)}>{spoken(d.name)}</button>)}</div></details>}
    </article>
  )
}
