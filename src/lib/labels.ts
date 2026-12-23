// 地図の上に重ねる名前（行き先・目印）の置き場所を決める。候補を採点し、いちばん重ならない所を選ぶ
import type { P } from '../data/map.ts'
export type Box = [number, number, number, number] // 左, 上, 右, 下
export type Label = { t: string; x: number; y: number; s: number; box: Box }
type Ask = { t: string; at: P; block?: Box }
const hit = (a: Box, b: Box) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]))
const within = (a: Box, b?: Box) => !!b && a[0] >= b[0] && a[1] >= b[1] && a[2] <= b[2] && a[3] <= b[3]
export const overlap = (a: Box, b: Box) => hit(a, b) > 0
const onLine = (line: P[], b: Box) => { let n = 0; for (let i = 1; i < line.length; i++) for (let j = 0; j <= 60; j++) { const x = line[i - 1][0] + ((line[i][0] - line[i - 1][0]) * j) / 60, y = line[i - 1][1] + ((line[i][1] - line[i - 1][1]) * j) / 60; if (x > b[0] && x < b[2] && y > b[1] && y < b[3]) n++ } return n }
/** 英数字は全角の約6割の幅 */
export const wide = (t: string) => [...t].reduce((n, c) => n + (/[ -~]/.test(c) ? 0.62 : 1), 0)
const make = (t: string, cx: number, cy: number, s: number, view: Box): Label => {
  const w = (wide(t) * s) / 2, m = s * 0.25, x = Math.max(view[0] + w + m, Math.min(view[2] - w - m, cx)), y = Math.max(view[1] + s * 0.7, Math.min(view[3] - s * 0.7, cy))
  return { t, x, y, s, box: [x - w, y - s * 0.52, x + w, y + s * 0.52] }
}
/** u は「画面の1pxが地図の何目盛りか」。文字は画面上で 10.5px を下回らない */
export function placeLabels(pin: P | null, name: Ask | null, marks: Ask[], line: P[], here: Box[], view: Box, u: number, icons: Box[] = [], goal: Box | null = null) {
  const pinBox: Box | null = pin && [pin[0] - 8 * u, pin[1] - 22 * u, pin[0] + 8 * u, pin[1]]
  const grow = (b: Box, m: number): Box => [b[0] - m, b[1] - m, b[2] + m, b[3] + m]
  const cost = (l: Label, blocks: Box[]) => blocks.reduce((n, b) => n + hit(l.box, grow(b, u)) / (u * u), 0) + icons.reduce((n, b) => n + hit(l.box, b) / (u * u), 0) * 0.3 + onLine(line, grow(l.box, 2 * u)) * 6
  const best = (c: [Label, number][], blocks: Box[]) => c.map(([l, bias]) => [l, cost(l, blocks) * 10 + bias] as const).reduce((a, b) => (b[1] < a[1] ? b : a))
  const markSpots = (m: Ask): [Label, number][] => [11.5, 10.5].flatMap((px, i) => {
    const s = px * u, w = (wide(m.t) * s) / 2, [x, y] = m.at, near = pin ? pin[0] : x, b = m.block ?? [x, y, x, y]
    return ([[x, y, 0], [b[0] + 2 * u + w, y, 1], [b[2] - 2 * u - w, y, 1], [near, (pin ? pin[1] - 23 * u : y) - s * 0.6, 7], [near + 10 * u + w, y, 3], [near - 10 * u - w, y, 3], [x, y - 8 * u, 4], [x, y + 8 * u, 4], [x, y - 14 * u, 6], [x, y + 14 * u, 6], [near + 10 * u + w, y - 9 * u, 6], [near - 10 * u - w, y - 9 * u, 6], [near + 10 * u + w, y + 9 * u, 6], [near - 10 * u - w, y + 9 * u, 6], [b[2] + w + 3 * u, y, 8], [b[0] - w - 3 * u, y, 8], [x, b[1] - s * 0.6, 9], [x, b[3] + s * 0.6, 9]] as const).map(([cx, cy, n]) => [make(m.t, cx, cy, s, view), n + i] as [Label, number])
  })
  const nameSpots = (): [Label, number][] => !name || !pin ? [] : [13, 12, 10.5].flatMap((px, i) => {
    const s = px * u, w = (wide(name.t) * s) / 2, r = view[2] - pin[0] >= pin[0] - view[0] ? 1 : -1, y = pin[1] - 14 * u
    return ([[pin[0] + r * (10 * u + w), y, 0], [pin[0] - r * (10 * u + w), y, 2], [pin[0], pin[1] - 24 * u - s * 0.55, 4], [pin[0], (name.block?.[3] ?? pin[1]) + s * 0.7, 6], [pin[0], pin[1] - 24 * u - s * 1.7, 9], [pin[0] + r * (w * 0.6), pin[1] - 24 * u - s * 0.55, 7]] as const).map(([cx, cy, n]) => [make(name.t, cx, cy, s, view), n + i] as [Label, number])
  })
  let win: { cost: number; name: Label | null; marks: Label[] } | null = null
  // 目印を置く順を変えて試し、全体でいちばん重ならない組み合わせにする
  for (const order of ['name', 'marks']) {
    const base = [...here, ...(pinBox ? [pinBox] : [])], put: Box[] = [...base], out: Label[] = []
    let sum = 0, n: Label | null = null
    const doName = () => { const c = nameSpots(); if (c.length) { const [l, v] = best(c, put); n = l; sum += v; put.push(l.box) } }
    if (order === 'name') doName()
    // 目印を行き先の区画に載せると店を取り違えるので、避ける
    for (const m of marks) { const [l, v] = best(markSpots(m).map(([l, n]) => [l, n + (goal && !within(l.box, m.block) ? (hit(l.box, goal) / (u * u)) * 10 : 0)] as [Label, number]), put); out.push(l); sum += v; put.push(l.box) }
    if (order === 'marks') doName()
    if (!win || sum < win.cost) win = { cost: sum, name: n, marks: out }
  }
  return win!
}
