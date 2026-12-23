import { expect, it } from 'vitest'
import { clampView, CONTENT as C, isFull, zoomView, type View } from '../src/lib/view.ts'
const inRange = (v: View) => {
  for (const [p, l, lo, size] of [[v.x, v.w, C.x, C.w], [v.y, v.h, C.y, C.h]]) {
    if (l >= size) expect(p + l / 2).toBeCloseTo(lo + size / 2, 3) // 全体が入るときは中央に固定
    else { expect(p).toBeGreaterThanOrEqual(lo - 1e-6); expect(p + l).toBeLessThanOrEqual(lo + size + 1e-6) }
  }
}
it.each([[320, 320], [390, 390], [430, 430], [692, 480], [844, 240]])('画面 %i×%i: どう動かしても地図の外へ出ない', (w, h) => {
  const s = { w, h }
  let v = clampView(C, s), seed = 7
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 5000; i++) {
    v = i % 3 ? clampView({ ...v, x: v.x + (rnd() - 0.5) * 6000, y: v.y + (rnd() - 0.5) * 6000 }, s) : zoomView(v, 0.3 + rnd() * 2, s, [rnd() * 1900, rnd() * 1900])
    inRange(v)
    expect(v.w / v.h).toBeCloseTo(w / h, 3)
  }
  for (let i = 0; i < 10; i++) v = zoomView(v, 2, s)
  expect(isFull(v, s)).toBe(true)
})
