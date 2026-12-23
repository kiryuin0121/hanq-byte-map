export function SearchBox({ value, onChange, onEnter }: { value: string; onChange: (s: string) => void; onEnter: () => void }) {
  return (
    <form role="search" onSubmit={e => { e.preventDefault(); onEnter() }}>
      <input type="text" inputMode="search" enterKeyHint="search" autoComplete="off" autoCorrect="off" spellCheck={false} aria-label="お店・商品・設備を検索" placeholder="お店・商品・トイレなど（ひらがなOK）" value={value} onChange={e => onChange(e.target.value)} />
      {value && <button type="button" aria-label="消す" onClick={() => onChange('')}>✕</button>}
    </form>
  )
}
