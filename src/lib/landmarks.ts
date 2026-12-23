import type { Block } from '../data/map.ts'
import { DESTS, spoken, type Dest } from '../data/dests.ts'

export type Landmark = { block: Block; t: string }
const NAMES = DESTS.filter(d => d.block).flatMap(d => [d.name, spoken(d.name), ...d.alias].filter(t => t.length > 1).map(t => ({ t, d }))).sort((a, b) => b.t.length - a.t.length)

/** せりふの中で目印にしている、ほかの区画の店と催し場（せりふで呼んでいる名前のまま返す） */
export function landmarks(dest: Dest): Landmark[] {
  const say = dest.script.say, out = new Map<Block, string>()
  const add = (n?: { t: string; d: Dest }) => { if (n && n.d.block !== dest.block && !out.has(n.d.block!)) out.set(n.d.block!, n.t) }
  for (const m of say.matchAll(/さん/g)) { const pre = say.slice(0, m.index); add(NAMES.find(n => pre.endsWith(n.t))) }
  for (const d of DESTS) if (d.kind === 'event' && d.name.length > 3 && new RegExp(d.name + '(?![0-9２-９])').test(say)) add({ t: d.name, d })
  return [...out].map(([block, t]) => ({ block, t }))
}
