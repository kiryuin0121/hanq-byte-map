import { Elevator, Escalator, List, Station, Toilet } from './icons.tsx'
// 個別の店や商品は置かない。どのお客様にも関わる設備と、全店の一覧だけにする
const WORDS = [['トイレ', 'トイレ', Toilet], ['エレベーター', 'エレベーター', Elevator], ['エスカレーター', 'エスカレーター', Escalator], ['出口', '出口・駅', Station]] as const
export function QuickButtons({ onPick, onBrowse, browsing }: { onPick: (q: string) => void; onBrowse: () => void; browsing: boolean }) {
  return (
    <nav aria-label="設備と一覧">
      {WORDS.map(([q, t, Icon]) => <button key={q} onClick={() => onPick(q)}><Icon />{t}</button>)}
      <button aria-expanded={browsing} onClick={onBrowse}><List />一覧</button>
    </nav>
  )
}
