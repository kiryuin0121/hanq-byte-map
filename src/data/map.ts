// 座標は公式B1地図（261103版）を参考にした自作図のもの。上が阪急電車側（北）、右がコンコース側（東）。
export type P = [number, number]
export type Cat = 'wagashi' | 'yogashi' | 'pan' | 'sozai' | 'event' | 'service'
export type Block = { id: string; cat: Cat; pts: P[]; label?: string }
const r = (x0: number, y0: number, x1: number, y1: number): P[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
const p = (...a: number[]): P[] => a.reduce<P[]>((o, v, i) => (i % 2 ? (o[o.length - 1][1] = v) : o.push([v, 0]), o), [])
const b = (id: string, cat: Cat, pts: P[], label?: string): Block => ({ id, cat, pts, label })

export const W = 1876, H = 1969
export const WALL = p(920, 10, 1387, 10, 1387, 665, 1466, 665, 1466, 646, 1802, 646, 1802, 868, 1730, 937, 1387, 937, 1387, 1760, 1180, 1905, 833, 1905, 695, 1808, 645, 1880, 422, 1722, 474, 1655, 372, 1585, 372, 686, 272, 686, 272, 897, 122, 897, 63, 718, 63, 555, 103, 535, 103, 405, 376, 288, 376, 240)

export const BLOCKS: Block[] = [
  b('toraya', 'wagashi', p(789, 70, 920, 14, 962, 14, 962, 150, 846, 200)),
  b('taneyachaya', 'service', p(967, 14, 1382, 14, 1382, 146, 1289, 146, 1289, 76, 967, 76)),
  b('taneya', 'wagashi', r(967, 81, 1284, 146)),
  b('fuku', 'wagashi', p(789, 266, 953, 200, 989, 258, 824, 327)),
  b('tsuru', 'wagashi', r(1029, 190, 1214, 284)),
  b('kanou', 'wagashi', r(1268, 217, 1382, 303)),
  b('keishin', 'wagashi', r(1268, 308, 1382, 394)),
  b('sentaro', 'wagashi', r(1268, 399, 1382, 485)),
  b('isshin', 'wagashi', p(788, 385, 922, 332, 922, 447, 788, 447)),
  b('fuuga', 'wagashi', r(966, 312, 1059, 450)),
  b('kama', 'wagashi', r(1081, 312, 1214, 450)),
  b('meika', 'event', r(1114, 472, 1210, 522), '銘菓銘品催事 四季折々'),
  b('senn', 'wagashi', r(1114, 528, 1211, 710), '日本の銘菓撰'),
  b('meikasai', 'event', r(1114, 715, 1211, 768), '日本の銘菓催'),
  b('foodstage', 'event', r(1268, 603, 1382, 710), 'フードステージ'),

  b('kurofune', 'yogashi', p(580, 162, 686, 115, 739, 240, 634, 286)),
  b('adachi', 'yogashi', p(474, 207, 576, 162, 631, 286, 527, 332)),
  b('nespresso', 'yogashi', p(380, 240, 470, 207, 522, 330, 522, 365, 380, 365)),
  b('gokan', 'yogashi', r(380, 370, 522, 456)),
  b('ukai', 'yogashi', r(380, 461, 522, 561)),
  b('danish', 'pan', p(173, 505, 256, 474, 256, 561, 173, 561)),
  b('andersen', 'pan', p(262, 473, 292, 461, 376, 461, 376, 561, 262, 561)),
  b('happy', 'yogashi', p(577, 338, 677, 300, 762, 300, 762, 445, 577, 445)),
  b('hontaka', 'yogashi', r(577, 470, 762, 561)),
  b('sweets1', 'event', r(577, 567, 667, 603), 'スイーツイベント1'),
  b('season', 'event', r(672, 567, 762, 603), 'シーズンイベント'),
  b('nenrin', 'yogashi', r(792, 469, 914, 517)),
  b('tulip', 'yogashi', r(792, 522, 914, 573)),
  b('sweets3', 'event', r(792, 578, 914, 678), 'スイーツイベント3'),
  b('moncher', 'yogashi', r(792, 684, 914, 768)),
  b('bakeryevent', 'event', r(173, 625, 273, 684), 'スイーツ＆ベーカリーイベント'),
  b('bretonne', 'yogashi', r(278, 625, 372, 681)),
  b('hibika', 'yogashi', r(377, 625, 520, 724)),
  b('ozumi', 'yogashi', r(377, 729, 520, 853)),
  b('maison', 'yogashi', r(377, 858, 520, 980)),
  b('henri', 'yogashi', r(377, 986, 520, 1109)),
  b('gramercy', 'yogashi', r(377, 1115, 520, 1237)),
  b('baton', 'yogashi', r(577, 630, 762, 768)),
  b('waffle', 'yogashi', r(577, 793, 762, 997)),
  b('kagome', 'yogashi', r(792, 797, 889, 888)),
  b('tailor', 'yogashi', r(792, 893, 889, 928)),
  b('tartine', 'yogashi', p(792, 933, 889, 933, 889, 950, 1054, 950, 1054, 997, 792, 997)),
  b('tree', 'event', p(893, 797, 953, 797, 965, 781, 1020, 781, 1032, 797, 1054, 797, 1054, 857, 893, 857), 'ツリーテラス'),
  b('tree2', 'event', r(1059, 862, 1211, 927), 'ツリーテラス2'),
  b('kimura', 'service', r(1059, 933, 1211, 997)),
  b('rodda', 'yogashi', r(577, 1025, 762, 1086)),
  b('sweets2', 'event', r(577, 1091, 762, 1108), 'スイーツイベント2'),
  b('kent', 'yogashi', r(577, 1132, 762, 1185)),
  b('casaneo', 'yogashi', r(577, 1190, 667, 1240)),
  b('takano', 'yogashi', r(672, 1190, 762, 1240)),
  b('caramel', 'yogashi', p(577, 1269, 762, 1269, 762, 1325, 650, 1325, 650, 1373, 577, 1373)),
  b('goodnews', 'yogashi', r(655, 1329, 762, 1373)),
  b('calbee', 'yogashi', r(577, 1400, 762, 1461)),
  b('sugar', 'yogashi', p(575, 1486, 762, 1486, 762, 1602, 662, 1602, 575, 1531)),

  b('rf1', 'sozai', r(795, 1025, 969, 1108)),
  b('pariya', 'sozai', r(1024, 1025, 1207, 1108)),
  b('sanda', 'sozai', r(795, 1132, 969, 1240)),
  b('jiraiya', 'sozai', r(1024, 1132, 1207, 1240)),
  b('ippin', 'event', r(1262, 896, 1382, 931), '一品奉仕'),
  b('horai551', 'sozai', r(1262, 937, 1382, 998)),
  b('osakaou', 'sozai', r(1262, 998, 1382, 1049)),
  b('saikabou', 'sozai', r(1262, 1049, 1382, 1099)),
  b('fourrue', 'sozai', r(1262, 1099, 1382, 1148)),
  b('aster', 'sozai', r(1262, 1148, 1382, 1210)),
  b('deli2', 'event', r(1262, 1215, 1382, 1262), 'デリカイベント2'),
  b('sushiman', 'sozai', r(1262, 1267, 1382, 1315)),
  b('gohan', 'event', r(1262, 1363, 1382, 1448), 'ごはん歳時記'),
  b('hageten', 'sozai', r(1262, 1453, 1382, 1538)),
  b('nadaman', 'sozai', r(1262, 1543, 1382, 1627)),
  b('minokichi', 'sozai', r(1262, 1632, 1382, 1717)),
  b('kitano', 'sozai', r(796, 1269, 916, 1428)),
  b('delievent', 'event', r(796, 1434, 916, 1459), 'デリカイベント'),
  b('zs', 'sozai', p(954, 1268, 1036, 1268, 1036, 1500, 1021, 1515, 969, 1515, 954, 1500)),
  b('tori', 'sozai', r(1081, 1267, 1206, 1483)),
  b('curry', 'sozai', p(793, 1485, 880, 1485, 970, 1553, 970, 1602, 793, 1602)),
  b('ukichi', 'sozai', p(1024, 1556, 1080, 1510, 1116, 1510, 1116, 1556)),
  b('daitora', 'sozai', r(1024, 1560, 1116, 1602)),
  b('umenohana', 'sozai', r(1121, 1510, 1206, 1602)),
  b('yugo', 'sozai', p(793, 1641, 970, 1641, 970, 1750, 853, 1750, 793, 1719)),
  b('itohan', 'sozai', p(1024, 1641, 1206, 1641, 1206, 1706, 1155, 1750, 1024, 1750)),
  b('saint', 'pan', p(907, 1832, 960, 1790, 1104, 1790, 1155, 1832, 1155, 1900, 907, 1900)),

  b('overseas', 'service', p(1470, 650, 1797, 650, 1797, 785, 1772, 785, 1708, 738, 1470, 738), '海外お客様カウンター'),
  b('servicec', 'service', r(1481, 866, 1612, 932), 'サービスカウンター'),
  b('exchange', 'service', p(1617, 828, 1738, 828, 1780, 878, 1727, 932, 1617, 932), '海外お客様カウンター・外貨両替機'),
  b('info', 'service', p(592, 1642, 655, 1642, 702, 1676, 702, 1720), 'インフォメーション'),
]

// 通れない部分（エスカレーター・エレベーターのかご・用途の記載がない白い枠）
export const SOLIDS: { id: string; pts: P[]; kind: 'esc' | 'ev' | 'void' }[] = [
  { id: 'e-jr', kind: 'esc', pts: p(140, 404, 327, 325, 361, 389, 175, 467) },
  { id: 'e-center', kind: 'esc', pts: r(950, 477, 1101, 758) },
  { id: 'e-hanshin', kind: 'esc', pts: r(398, 1268, 548, 1550) },
  { id: 'v-jr1', kind: 'ev', pts: p(71, 720, 112, 706, 156, 838, 114, 853) },
  { id: 'v-jr2', kind: 'ev', pts: r(222, 697, 263, 881) },
  { id: 'v-hanshin', kind: 'ev', pts: p(530, 1738, 645, 1818, 622, 1855, 506, 1774) },
  { id: 'void', kind: 'void', pts: r(894, 864, 1053, 942) },
]
export const STAIRS = r(1343, 743, 1485, 782)
export const ESC_CONCOURSE = r(1330, 802, 1502, 861)

export const START: P = [548, 675] // お客様が立つ、ヒビカの正面
export const STAFF: P = [470, 675] // 店員が立つ位置（東向き）
export const AREA_LABELS: { t: string; x: number; y: number; v?: boolean }[] = [
  { t: '和菓子', x: 1240, y: 380, v: true }, { t: '洋菓子', x: 549, y: 880, v: true },
  { t: 'お惣菜・お弁当', x: 1234, y: 1330, v: true }, { t: 'パン', x: 215, y: 595 }, { t: 'パン', x: 1031, y: 1772 },
]
