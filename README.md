# 阪急バイトマップ

阪急うめだ本店の地下1階にある洋菓子店「Hibika」でバイト中に、お客様から場所を聞かれたとき用の道案内アプリ。

https://kiryuin0121.github.io/hanq-byte-map/

## 作った背景

2026年12月、Hibikaでクリスマス限定の短期バイトをしていた。阪急うめだにはほとんど行ったことがなかったので、12月23日にお客様から551や堂島ロール、トイレ、エレベーターの場所を聞かれても分からず、とても困った。

地図を覚えようにも、もう寝ないといけない時間だったので、聞かれた場所を入れたらHibikaからの行き方が出るアプリを作ることにした。業務中はPCを触れないので、スマホで見られるようにした。

案内は、トイレなら「Hibikaの奥を指さして、エスカレーターを下りてお酒売場の奥のほうと伝える」くらいのざっくりしたものにしている。

## できること

- 店、商品、トイレやエレベーターなどを検索すると、Hibikaからの道順が地図に出る
- どっちを指させばいいかと、そのまま言えるせりふが出る
- 地図は、Hibikaに立ったときの正面が上
- 通り道にある店の名前も出る
- 「堂島ロール」のような商品名でも、うろ覚えの名前でも探せる
- 地下で圏外になっても、一度開いてあれば使える

地図は2026年11月時点の配置を見て自分で描いた略図なので、改装や催しで変わっているかもしれない。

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
