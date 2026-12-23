// 個別の店や商品は置かない。どのお客様にも関わる設備と、全店の一覧だけにする
const WORDS: [string, string][] = [['トイレ', 'トイレ'], ['エレベーター', 'エレベーター'], ['エスカレーター', 'エスカレーター'], ['出口', '出口・駅']]
export function QuickButtons({ onPick, onBrowse, browsing, slim }: { onPick: (q: string) => void; onBrowse: () => void; browsing: boolean; slim: boolean }) {
  return (
    <nav className={slim ? 'slim' : ''} aria-label="設備と一覧">
      {WORDS.map(([q, t]) => <button key={q} onClick={() => onPick(q)}>{t}</button>)}
      <button aria-expanded={browsing} onClick={onBrowse}>一覧</button>
    </nav>
  )
}
