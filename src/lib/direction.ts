import { STAFF, type P } from '../data/map.ts'
/** 東を向いた店員から見た角度。0=正面、マイナス=左、プラス=右 */
export const bearing = (to: P) => (Math.atan2(to[1] - STAFF[1], to[0] - STAFF[0]) * 180) / Math.PI
