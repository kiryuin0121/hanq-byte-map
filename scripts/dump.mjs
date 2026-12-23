// 全行き先の案内を一覧に書き出す（検証用）
import fs from 'node:fs'
import { DESTS } from '../src/data/dests.ts'
import { route } from '../src/lib/route.ts'
import { bearing } from '../src/lib/direction.ts'
const t0 = Date.now()
const rows = DESTS.map(d => ({ id: d.id, name: d.name, block: d.block?.id ?? d.id.slice(2), hand: d.script.hand, say: d.script.say, more: d.script.more ?? '', arrow: Math.round(bearing(d.at)), items: d.items.join('、'), yomi: d.yomi, route: route(d).map(p => p.join(',')).join(' ') }))
fs.writeFileSync(process.argv[2] ?? 'docs/guide-all.json', JSON.stringify(rows, null, 1))
const seen = new Set()
if (!process.argv[3]) for (const r of rows) if (!seen.has(r.block)) { seen.add(r.block); console.log(r.block, r.arrow, r.hand.slice(0, 16), '|', r.route || 'NO ROUTE') }
console.log(rows.length, 'dests', seen.size, 'blocks', Date.now() - t0, 'ms')
