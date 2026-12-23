import { BLOCKS, START, type P, type Block } from './map.ts'
import { FACILITIES } from './facilities.ts'
import { BY_SHOP, SCRIPTS, type Script } from './scripts.ts'
import { SHOPS } from './shops.ts'

export type Dest = { id: string; name: string; yomi: string; alias: string[]; items: string[]; block?: Block; at: P; goal?: P; icon?: string; area: string; far: number; script: Script; kind: 'shop' | 'event' | 'facility' }
const AREA = { wagashi: '和菓子売場', yogashi: '洋菓子売場', pan: 'パン', sozai: 'お惣菜・お弁当', event: '催し', service: 'サービス' }
const EVENT_YOMI: Record<string, string> = { meika: 'めいかめいひんさいじしきおりおり', senn: 'にほんのめいかせん', meikasai: 'にほんのめいかさい', foodstage: 'ふーどすてーじ', sweets1: 'すいーついべんといち', season: 'しーずんいべんと', sweets3: 'すいーついべんとさん', bakeryevent: 'すいーつあんどべーかりーいべんと', tree: 'つりーてらす', tree2: 'つりーてらすに', sweets2: 'すいーついべんとに', ippin: 'いっぴんほうし', deli2: 'でりかいべんとに', gohan: 'ごはんさいじき', delievent: 'でりかいべんと' }
export const center = (pts: P[]): P => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2] }
const far = (p: P) => Math.hypot(p[0] - START[0], p[1] - START[1])
/** 口に出すときの店名 */
export const spoken = (name: string) => ({ '＆ OKOSHI（アンド オコシ）': 'アンドオコシ', 'CASANEO（カサネオ）': 'カサネオ', 'アイズデリ（伊藤ハム）': 'アイズデリ', 'アンティカイタリアーナ（チーズ＆生ハム）': 'アンティカイタリアーナ', '四季の折詰 徳（のり）': '四季の折詰 徳（のり）' })[name] ?? name
const fill = (s: Script, who: string): Script => ({ ...s, say: s.say.replace('{s}', who) })

const block = (id: string) => { const b = BLOCKS.find(b => b.id === id); if (!b) throw new Error('no block ' + id); return b }
export const DESTS: Dest[] = [
  ...SHOPS.map((s): Dest => { const b = block(s.block), at = center(b.pts); return { ...s, block: b, at, far: far(at), area: s.block === 'taneyachaya' ? '和菓子売場・喫茶' : s.block === 'kimura' ? 'ジュース' : AREA[b.cat], script: fill(BY_SHOP[s.name] ?? SCRIPTS[s.block], spoken(s.name) + 'さん'), kind: 'shop' } }),
  ...Object.entries(EVENT_YOMI).map(([id, yomi]): Dest => { const b = block(id), at = center(b.pts); return { id: 'e-' + id, name: b.label!, yomi, alias: b.cat === 'event' ? ['催事', '催し', 'さいじ', 'もよおし', 'イベント'] : [], items: [], block: b, at, far: far(at), area: b.cat === 'event' ? '催し' : AREA[b.cat], script: fill(SCRIPTS[id], b.label!), kind: 'event' } }),
  ...FACILITIES.map((f): Dest => ({ ...f, id: 'f-' + f.id, items: [], far: far(f.at), area: '設備・出口', script: SCRIPTS[f.id], kind: 'facility' })),
]
export const destById = (id: string) => DESTS.find(d => d.id === id)
/** 同じ売場の店、なければ近くの区画の店 */
export const neighbors = (d: Dest) => {
  const same = DESTS.filter(o => o !== d && o.kind === 'shop' && o.block && o.block === d.block)
  if (same.length || !d.block) return { same: true, list: same }
  return { same: false, list: DESTS.filter(o => o !== d && o.kind === 'shop').map(o => ({ o, l: Math.hypot(o.at[0] - d.at[0], o.at[1] - d.at[1]) })).sort((a, b) => a.l - b.l).slice(0, 3).map(x => x.o) }
}
