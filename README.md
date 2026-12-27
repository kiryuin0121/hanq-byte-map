# 阪急バイトマップ

阪急うめだ本店B1の洋菓子店「Hibika」でのアルバイト中に、お客様に聞かれた場所を調べて案内するためのWebアプリです。

https://kiryuin0121.github.io/hanq-byte-map/

## 作った背景

2026年12月に、Hibikaでクリスマス限定の短期アルバイトをしていました。阪急うめだ本店にはほとんど行ったことがなく、12月23日にお客様から551、堂島ロール、トイレ、エレベーターなどの場所を聞かれて、案内できずに困りました。

フロアの地図を覚える時間がなかったため、場所を入力するとHibikaからの行き方が出るアプリを作りました。業務中はPCを使えないので、スマートフォンで見る前提です。

## 機能

- 店名、商品名、設備名での検索（聞き間違いやうろ覚えの名前にも候補を表示）
- Hibikaから目的地までの道順を地図に表示（Hibikaに立ったときの正面が上）
- 指さす方向と、お客様への案内文の表示
- 通り道にある店の一覧
- 圏外での利用（事前に一度開いておく必要があります）

地図は2026年11月時点の配置をもとに自作した略図です。改装や催しで実際と異なる場合があります。

## 開発メモ

React + TypeScript + Vite。GitHub Pagesで公開。

```sh
npm install
npm run dev
npm test
npm run typecheck
npm run build
npm run font   # 店名やせりふを足したら実行（同梱フォントの作り直し）
```

- 店: `src/data/shops.ts`
- 検索語: `src/data/keywords.ts`
- せりふ: `src/data/scripts.ts`
- 地図: `src/data/map.ts`
- 商品が出典ページに載っているかの照合: `node --experimental-strip-types scripts/verify-items.mjs`
- フォントはBIZ UDPゴシック（ライセンスは `src/fonts/LICENSE.txt`）
