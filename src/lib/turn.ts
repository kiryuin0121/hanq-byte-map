// 地図の元データは北が上。画面では、ヒビカで東を向いて立つ店員の見え方（正面が上、右手が右）に回して描く
import type { P } from '../data/map.ts'
const FAR = 1876
export const turn = ([x, y]: P): P => [y, FAR - x]
/** 四角（左, 上, 右, 下）を回す */
export const turnBox = ([x0, y0, x1, y1]: readonly [number, number, number, number, number?]): [number, number, number, number] => [y0, FAR - x1, y1, FAR - x0]
