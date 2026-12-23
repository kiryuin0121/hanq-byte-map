# B1 ご案内メモ
百貨店の地下1階で、行き先を検索すると「指さす方向・そのまま言えるひとこと・地図」を出す、個人用の非公式ツールです。公式のものではありません。配置は公式フロアガイド（2026年11月版）を参考にした自作の略図で、変更されることがあります。

- React + TypeScript + Vite。一度開けば圏外でも使えます
- `npm run dev` / `npm test` / `npm run typecheck` / `npm run build`
- 店は `src/data/shops.ts`、せりふは `src/data/scripts.ts`、地図は `src/data/map.ts`
- `node --experimental-strip-types scripts/verify-items.mjs` で、商品が出典ページに載っているかを照合します
