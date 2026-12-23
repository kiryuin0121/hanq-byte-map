// かなを「子音＋母音」の並びにして、聞き間違いに強い近さを計算する
export type Mora = { c: string; v: string }
const V = 'aiueo'
const ROWS: Record<string, string> = { '': 'あいうえお', k: 'かきくけこ', g: 'がぎぐげご', s: 'さしすせそ', z: 'ざじずぜぞ', t: 'たちつてと', d: 'だぢづでど', n: 'なにぬねの', h: 'はひふへほ', b: 'ばびぶべぼ', p: 'ぱぴぷぺぽ', m: 'まみむめも', r: 'らりるれろ' }
const BASE: Record<string, Mora> = {}
for (const [c, s] of Object.entries(ROWS)) [...s].forEach((k, i) => (BASE[k] = { c, v: V[i] }))
Object.assign(BASE, { し: { c: 'S', v: 'i' }, じ: { c: 'j', v: 'i' }, ち: { c: 'C', v: 'i' }, ぢ: { c: 'j', v: 'i' }, つ: { c: 'T', v: 'u' }, づ: { c: 'z', v: 'u' }, ふ: { c: 'f', v: 'u' }, ゔ: { c: 'b', v: 'u' }, や: { c: 'y', v: 'a' }, ゆ: { c: 'y', v: 'u' }, よ: { c: 'y', v: 'o' }, わ: { c: 'w', v: 'a' }, ゐ: { c: '', v: 'i' }, ゑ: { c: '', v: 'e' }, を: { c: '', v: 'o' }, ん: { c: 'N', v: '' } })
const SMALL: Record<string, string> = { ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o', ゃ: 'a', ゅ: 'u', ょ: 'o', ゎ: 'a' }

/** 表記ゆれをそろえる（ひらがな・小文字・記号なし） */
export const norm = (s: string) =>
  s.normalize('NFKC').toLowerCase().replace(/[\u30a1-\u30f6]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/髙/g, '高').replace(/凮/g, '風').replace(/[壽]/g, '寿').replace(/[萬]/g, '万')
    .replace(/[\s・･.,、。''"“”&＆／/()（）「」『』!?！？~〜\-‐–—=＝:：]/g, '')

export const isKana = (s: string) => /^[ぁ-ゖゔー]+$/.test(s)

export function morae(s: string): Mora[] {
  const o: Mora[] = []
  for (const ch of norm(s)) {
    const last = o[o.length - 1]
    if (ch in SMALL) {
      if (last && last.c !== 'N' && last.c !== 'Q' && last.c !== '-') { last.v = SMALL[ch]; if ('ゃゅょ'.includes(ch) && !'SCj'.includes(last.c)) last.c += 'y' }
      else o.push({ c: '', v: SMALL[ch] })
    } else if (ch === 'っ') o.push({ c: 'Q', v: '' })
    else if (ch === 'ー') o.push({ c: '-', v: '' })
    else if (BASE[ch]) {
      const m = { ...BASE[ch] }
      if (m.c === '' && last?.v && ((m.v === 'u' && 'uo'.includes(last.v)) || (m.v === 'i' && last.v === 'e') || m.v === last.v)) o.push({ c: '-', v: '' })
      else o.push(m)
    }
  }
  return o
}
const NEAR = ['kg', 'szSjTC', 'tdr', 'hfbpw', 'nmNbd', 'TtCs', 'ry', 'rn', 'jd', 'gn', 'kt', 'hk', 'kp']
const VOICE = ['kg', 'sz', 'Sj', 'td', 'hb', 'hp', 'bp', 'fb', 'fh', 'sS', 'CS', 'Ct', 'Cj', 'Ts', 'Tz', 'zj', 'fp', 'dr']
const cc = (a: string, b: string) => {
  if (a === b) return 0
  const y = a.endsWith('y') !== b.endsWith('y') && a.length + b.length > 2 ? 0.1 : 0
  const x = a.length > 1 ? a[0] : a, z = b.length > 1 ? b[0] : b
  if (x === z) return y
  if (!x || !z) return 0.45
  const hit = (g: string[]) => g.some(s => s.includes(x) && s.includes(z))
  return y + (hit(VOICE) ? 0.15 : hit(NEAR) ? 0.35 : 0.65)
}
const VV: Record<string, number> = { ie: 0.2, ei: 0.2, uo: 0.2, ou: 0.2, iu: 0.3, ui: 0.3, ao: 0.35, oa: 0.35, ae: 0.35, ea: 0.35 }
const sub = (a: Mora, b: Mora) => (!a.v || !b.v ? (a.c === b.c ? 0 : 0.9) : Math.min(1, cc(a.c, b.c) + (a.v === b.v ? 0 : VV[a.v + b.v] ?? 0.5)))
const gap = (m: Mora) => (m.c === '-' ? 0.12 : m.c === 'Q' ? 0.15 : m.c === 'N' ? 0.4 : m.c === '' ? 0.6 : 0.85)
const len = (a: Mora[]) => a.reduce((s, m) => s + (m.c === '-' || m.c === 'Q' ? 0.3 : 1), 0)

// 同じ音の組は何度も出るので、置き換えの重みを覚えておく
const IDS = new Map<string, number>(), LIST: Mora[] = [], N = 256
const COST = new Float32Array(N * N).fill(-1), GAP = new Float32Array(N)
const id = (m: Mora) => { const k = m.c + '|' + m.v; let i = IDS.get(k); if (i === undefined) { i = LIST.length; if (i >= N) throw new Error('音の種類が多すぎます'); IDS.set(k, i); LIST.push(m); GAP[i] = gap(m) } return i }
const CODES = new WeakMap<Mora[], number[]>()
const code = (a: Mora[]) => { let c = CODES.get(a); if (!c) CODES.set(a, (c = a.map(id))); return c }
const row = new Float32Array(200)

/** a と b の距離。free=true なら b の前後の余りを無視する（一部だけ聞き取れた場合） */
export function dist(a: Mora[], b: Mora[], free = false) {
  const x = code(a), y = code(b), n = Math.min(y.length, 199)
  row[0] = 0
  for (let j = 1; j <= n; j++) row[j] = free ? 0 : row[j - 1] + GAP[y[j - 1]]
  for (let i = 0; i < x.length; i++) {
    const g = GAP[x[i]], base = x[i] * N
    let diag = row[0]
    row[0] += g
    for (let j = 1; j <= n; j++) {
      const up = row[j], k = base + y[j - 1]
      if (COST[k] < 0) COST[k] = sub(LIST[x[i]], LIST[y[j - 1]])
      row[j] = Math.min(diag + COST[k], up + g, row[j - 1] + GAP[y[j - 1]])
      diag = up
    }
  }
  if (!free) return row[n]
  let m = row[0]
  for (let j = 1; j <= n; j++) if (row[j] < m) m = row[j]
  return m
}
/** 0〜1。1 が同じ音 */
export function similar(a: Mora[], b: Mora[]) {
  const la = len(a), lb = len(b)
  if (!la || !lb) return 0
  let s = 1 - dist(a, b) / Math.max(la, lb)
  if (la >= 2.6 && lb > la) s = Math.max(s, (1 - dist(a, b, true) / la) * (la >= 4 ? 0.95 : 0.88))
  if (lb >= 3 && la > lb) s = Math.max(s, (1 - dist(b, a, true) / lb) * 0.9)
  return s
}
/** ローマ字入力をかなへ（おおまか） */
export function romaji(s: string) {
  const t = s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '')
  const map: [RegExp, string][] = [[/^shi|^si/, 'し'], [/^chi|^ti/, 'ち'], [/^tsu|^tu/, 'つ'], [/^fu|^hu/, 'ふ'], [/^ji|^zi/, 'じ']]
  let o = '', r = t
  while (r) {
    const m = map.find(([re]) => re.test(r))
    if (m) { o += m[1]; r = r.replace(m[0], ''); continue }
    const x = /^(sh|ch|j|[bcdfghklmnpqrstvwyz])?(y)?([aiueo])/.exec(r)
    if (x) {
      const [, c = '', y, v] = x, i = V.indexOf(v)
      if (c === 'sh' || c === 'ch' || c === 'j' || y) { const base = c === 'sh' ? 'し' : c === 'ch' ? 'ち' : c === 'j' ? 'じ' : c ? (ROWS[c] ?? ROWS.k)[1] : ''; o += base ? base + 'ゃぃゅぇょ'[i] : 'やいゆえよ'[i] }
      else if (c === 'y') o += 'やいゆえよ'[i]
      else if (c === 'w') o += 'わいうえを'[i]
      else o += (ROWS[({ c: 'k', q: 'k', l: 'r', v: 'b', f: 'h' } as Record<string, string>)[c] ?? c] ?? ROWS[''])[i]
      r = r.slice(x[0].length); continue
    }
    if (/^n/.test(r) || /^m[bp]/.test(r)) o += 'ん'
    else if (r[0] === r[1]) o += 'っ'
    r = r.slice(1)
  }
  return o
}
