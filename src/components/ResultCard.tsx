import { DESTS, neighbors, spoken, type Dest } from '../data/dests.ts'
import { bearing } from '../lib/direction.ts'
export function ResultCard({ dest, via, onDest }: { dest: Dest; via?: string; onDest: (d: Dest) => void }) {
  const near = neighbors(dest), { script } = dest
  // その商品の店が1軒だけなら、店名を確かめるひとことを添える
  const lead = via && DESTS.filter(d => d.items.includes(via)).length === 1 ? `${via}でしたら、${spoken(dest.name)}さんですね。` : ''
  const self = dest.block?.id === 'hibika'
  return (
    <article className="card">
      <h1>{via && <small>{via} → </small>}{dest.icon ? dest.icon + ' ' : ''}{dest.name}<span>{dest.area}</span></h1>
      <div className="hand">
        {!self && dest.id !== 'f-ayogashi' && <svg viewBox="-50 -50 100 100" role="img" aria-label={script.hand}><circle r="48" /><path d="M0-36 20 4H8V34H-8V4H-20Z" transform={`rotate(${bearing(dest.at)})`} /></svg>}
        <p><small>しぐさ（自分から見て）</small>{script.hand}</p>
      </div>
      <blockquote>「{lead}{lead ? script.say.replace(spoken(dest.name) + 'さんは、', '') : script.say}」</blockquote>
      {script.more && <details><summary>もうひとこと</summary><p>{script.more}</p></details>}
      {near.list.length > 0 && <details><summary>{near.same ? '同じ売場のお店' : '近くのお店'}（{near.list.length}）</summary><div className="chips">{near.list.map(d => <button key={d.id} onClick={() => onDest(d)}>{spoken(d.name)}</button>)}</div></details>}
    </article>
  )
}
