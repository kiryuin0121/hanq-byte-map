// 地図の見える範囲の計算。どう動かしても、地図の外へは出ない
export type View = { x: number; y: number; w: number; h: number }
export type Size = { w: number; h: number }
/** 地図の全範囲（まわりに少し余白、上はピン、左は現在地の文字の分） */
export const CONTENT: View = { x: -190, y: -150, w: 2100, h: 2160 }
const MIN_W = 340

/** 画面の縦横比に合わせ、拡大率と位置を範囲内に収める */
export function clampView(v: View, s: Size): View {
  const asp = s.w / s.h, maxW = Math.max(CONTENT.w, CONTENT.h * asp)
  const w = Math.min(maxW, Math.max(MIN_W, v.w, v.h * asp)), h = w / asp
  const fit = (c: number, len: number, lo: number, size: number) => (len >= size ? lo + (size - len) / 2 : Math.min(lo + size - len, Math.max(lo, c - len / 2)))
  return { x: fit(v.x + v.w / 2, w, CONTENT.x, CONTENT.w), y: fit(v.y + v.h / 2, h, CONTENT.y, CONTENT.h), w, h }
}
export const zoomView = (v: View, k: number, s: Size, at?: [number, number]): View => {
  const full = clampView(CONTENT, s), w = Math.min(full.w, Math.max(MIN_W, v.w * k)), r = w / v.w, c = at ?? [v.x + v.w / 2, v.y + v.h / 2]
  return clampView({ x: c[0] - (c[0] - v.x) * r, y: c[1] - (c[1] - v.y) * r, w, h: v.h * r }, s)
}
export const isFull = (v: View, s: Size) => v.w >= clampView(CONTENT, s).w - 1
export const isClosest = (v: View) => v.w <= MIN_W + 1
