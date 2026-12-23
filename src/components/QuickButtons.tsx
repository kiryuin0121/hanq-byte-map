const DEST: [string, string][] = [['f-toilet', 'トイレ'], ['f-evjr', 'エレベーター'], ['s-551蓬莱', '551'], ['s-モンシェール', '堂島ロール']]
const WORD: [string, string][] = [['エスカレーター', 'エスカレーター'], ['出口', '出口・駅']]
export function QuickButtons({ onPick, onDest, onBrowse, browsing, slim }: { onPick: (q: string) => void; onDest: (id: string) => void; onBrowse: () => void; browsing: boolean; slim: boolean }) {
  return (
    <nav className={slim ? 'slim' : ''} aria-label="よく聞かれる場所">
      {DEST.map(([id, t]) => <button key={id} onClick={() => onDest(id)}>{t}</button>)}
      {WORD.map(([q, t]) => <button key={q} onClick={() => onPick(q)}>{t}</button>)}
      <button aria-expanded={browsing} onClick={onBrowse}>一覧</button>
    </nav>
  )
}
