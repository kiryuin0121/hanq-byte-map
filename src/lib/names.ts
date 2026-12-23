// 区画の中に、そこにある店の名前を全部書く。横書き・縦書き・2列のうち、いちばん大きく書けるものを選ぶ
export type Line = { t: string; gap: number; n: number } // gap は前の行との間に足す空き（店の切れ目）。n は何番目の店か
export type Names = { cols: Line[][]; size: number; tall: boolean }
const STEP = 1.08, GAP = 0.26
/** 英数字と半角の空きは全角の約6割の幅 */
export const wide = (t: string) => [...t].reduce((n, c) => n + (/[ -~]/.test(c) ? 0.62 : 1), 0)
/** 小さい字・長音・中黒が行の頭に来ないように、また数字や英字の途中で切れないように、k 行に分ける */
const split = (s: string, k: number) => {
  const o: string[] = []
  let i = 0
  for (let n = k; n > 0; n--) {
    let e = n === 1 ? s.length : i + Math.ceil((s.length - i) / n)
    while (e < s.length && (/[ァィゥェォッャュョーン・ ）]/.test(s[e]) || /[0-9A-Za-z.]{2}/.test(s.slice(e - 1, e + 1)))) e++
    o.push(s.slice(i, e).trim())
    i = e
  }
  return o.filter(Boolean)
}
export const depth = (l: Line[]) => l.reduce((n, x) => n + STEP + x.gap, 0)
/** 各行の中心の位置（まとまりの中心から、字の大きさを1として） */
export const rows = (l: Line[]) => { let y = -depth(l) / 2; return l.map(x => { const c = y + x.gap + STEP / 2; y += x.gap + STEP; return c }) }
export function fitNames(names: string[], w: number, h: number, max: number): Names {
  const pack = (w: number, h: number, tall: boolean, k: number): Names => {
    const per = Math.ceil(names.length / k), room = (w - (k - 1) * 8) / k
    for (let s = max; s > 4; s -= 0.5) {
      const cols: Line[][] = Array.from({ length: k }, () => [])
      const ok = names.every((n, i) => {
        const parts = [1, 2, 3].map(k => split(n, k)).find(p => p.every(t => wide(t) * s <= room)), col = cols[Math.floor(i / per)]
        parts?.forEach((t, j) => col.push({ t, gap: col.length && !j ? GAP : 0, n: i }))
        return parts
      })
      if (ok && cols.every(c => depth(c) * s <= h)) return { cols, size: s, tall }
    }
    return { cols: [names.map((t, n) => ({ t, gap: n ? GAP : 0, n }))], size: 4, tall }
  }
  const flat = [pack(w, h, false, 1), ...(names.length > 3 ? [pack(w, h, false, 2)] : [])].reduce((a, b) => (b.size > a.size * 1.1 ? b : a)), up = pack(h, w, true, 1)
  return up.size > flat.size * 1.25 && names.every(n => !/[ -~]{3}/.test(n)) ? up : flat
}
