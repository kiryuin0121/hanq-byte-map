// 質問リスト（[{id,kind,q}]）を検索にかけ、正しい行き先が候補に入るかを数える
import fs from 'node:fs'
import { search } from '../src/lib/search.ts'
const tot = {}
for (const f of process.argv.slice(2)) for (const { id, kind, q } of JSON.parse(fs.readFileSync(f, 'utf8'))) {
  if (!q) continue
  const r = search(q); if (r.answer?.to.includes(id)) r.hits.push({ dest: { id } }); const h = r.hits.findIndex(x => x.dest.id === id), m = r.maybe.findIndex(x => x.dest.id === id)
  const t = (tot[kind] ??= { n: 0, hit: 0, maybe: 0, miss: 0 }); t.n++
  if (h >= 0) t.hit++; else if (m >= 0) t.maybe++
  else { t.miss++; console.log(`${kind}\t${id}\t${q}\t→ ${r.hits.slice(0, 3).map(x => x.dest.name).join('/')} | ${r.maybe.map(x => x.dest.name).join('/')}`) }
}
console.table(tot)
