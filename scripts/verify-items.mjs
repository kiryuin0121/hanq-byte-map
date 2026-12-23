// 商品が出典ページに載っているかを照合する
import { SHOPS } from '../src/data/shops.ts'
const get = async (u) => { try { const r = await fetch(u, { headers: { 'user-agent': 'Mozilla/5.0', 'accept-language': 'ja' }, signal: AbortSignal.timeout(12000) }); const b = Buffer.from(await r.arrayBuffer()); let t = b.toString('utf8'); if (/charset=["']?(shift_jis|euc-jp)/i.test(t)) t = new TextDecoder(RegExp.$1).decode(b); return r.ok ? t.normalize('NFKC') : '!' + r.status } catch (e) { return '!' + (e.cause?.code ?? e.name) } }
const c = {}; const urls = [...new Set(SHOPS.map(s => s.source).filter(Boolean))]
const q = urls.slice(); await Promise.all([...Array(16)].map(async () => { let u; while (u = q.shift()) c[u] = await get(u) }))
let ok = 0
for (const s of SHOPS) { if (!s.items.length || s.source.startsWith('公式')) continue; const t = c[s.source] ?? '!nosource'; const miss = t[0] === '!' ? s.items : s.items.filter(i => !t.includes(i)); ok += s.items.length - miss.length; if (miss.length) console.log(s.name, '|', miss.join('、'), '|', t[0] === '!' ? t : 'len' + t.length, s.source) }
console.log('confirmed', ok, 'of', SHOPS.flatMap(s => s.items).length, 'shops', SHOPS.length)
