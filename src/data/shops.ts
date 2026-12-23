// 店名・読みの出典: 阪急うめだ本店 公式B1フロアガイド（日本語・英語表記）。商品は source のページで確認できたものだけを載せる。
// 列: 区画 | 店名 | 読み | 別名・誤変換（、区切り） | 商品（、区切り） | 商品の出典
const RAW = `
toraya|とらや|とらや|虎屋、TORAYA|羊羹、最中|https://www.toraya-group.co.jp/
taneyachaya|たねや茶屋|たねやちゃや|種屋茶屋、たねやカフェ||
taneya|たねや|たねや|種屋、TANEYA|最中、どらやき|https://taneya.jp/okashi/
fuku|ふくのたね|ふくのたね|福の種||
fuku|共楽堂|きょうらくどう|京楽堂|ひとつぶのマスカット、マスカット|https://www.takashimaya.co.jp/shopping/food/040861/
fuku|赤福|あかふく|赤副、AKAFUKU|赤福餅|https://www.akafuku.co.jp/
fuku|五十鈴茶屋|いすずちゃや|いすず茶屋、五十鈴|羊羹、季の羊羹|https://gourmet.watch.impress.co.jp/docs/news/2164937.html
fuku|辻利兵衛本店|つじりへえほんてん|辻利、つじり、辻利兵衛|抹茶、宇治茶|https://www.tsujirihei.co.jp/
fuku|小布施堂|おぶせどう|おぶせ堂|栗鹿ノ子、栗|https://obusedo.com/
tsuru|鼓月|こげつ|湖月、小月|千寿せんべい|https://www.kogetsu.com/
tsuru|琥珀糖Okada|こはくとうおかだ|琥珀糖オカダ、琥珀糖岡田、おかだ|琥珀糖|公式B1地図の店名
tsuru|鶴屋吉信|つるやよしのぶ|つる屋吉信|京観世、柚餅|https://www.tsuruyayoshinobu.jp/
tsuru|鶴屋八幡|つるやはちまん|つる屋八幡|最中|https://www.tsuruyahachiman.co.jp/
kanou|叶匠壽庵|かのうしょうじゅあん|叶匠寿庵、かのうしょう寿庵、狩野匠寿庵|あも|https://kanou.com/
keishin|桂新堂|けいしんどう|軽新堂、啓心堂|えびせんべい、海老|https://www.keishindo.co.jp/
sentaro|仙太郎|せんたろう|千太郎、先太郎|おはぎ|https://ssl.tabelog.com/en/osaka/A2701/A270101/27068917/
isshin|一心堂|いっしんどう|いしん堂|フルーツ大福、大福|https://www.walkerplus.com/article/111964
isshin|おさつどきっ|おさつどきっ|おさつどき、おさつドキッ||
isshin|＆ OKOSHI（アンド オコシ）|あんどおこし|&OKOSHI、アンドオコシ、オコシ、おこし|おこし|公式B1地図の店名
fuuga|風雅|ふうが|風画|風雅巻き、豆菓子|https://prtimes.jp/main/html/rd/p/000000012.000163008.html
fuuga|京煎堂|きょうせんどう|京仙堂|煎餅|https://www.takashimaya.co.jp/shopping/food/0400011547/
fuuga|まめ新|まめしん|豆新||
fuuga|珍々堂|ちんちんどう|珍珍堂、ちん々堂||
fuuga|萩月|しゅうげつ|はぎつき、秋月、はぎ月|あられ|https://www.rakuten.co.jp/syugetsu/
fuuga|コメマリ|こめまり|米まり、comemari、米毬|米のスナック|https://machigochi.com/hankyu-umeda-depachika-autumn-2026/
kama|鎌倉紅谷|かまくらべにや|鎌倉べにや、紅谷|クルミッ子|https://www.beniya-ajisai.co.jp/
kama|緑寿庵清水|りょくじゅあんしみず|緑寿庵、しみず|金平糖|https://www.konpeito.co.jp/
kama|福砂屋|ふくさや|ふく砂屋、福佐屋|カステラ|https://www.fukusaya.co.jp/
kama|満月|まんげつ|満月阿闍梨餅|阿闍梨餅|https://www.ajyarimochi.com/
kama|ヨックモック|よっくもっく|ヨクモク、YOKU MOKU、ヨックモク|シガール|https://www.yokumoku.co.jp/
kama|中田屋|なかたや|仲田屋|きんつば|https://www.kintuba.co.jp/
kama|くら吉|くらきち|倉吉、蔵吉||
kama|両口屋是清|りょうぐちやこれきよ|両口屋、これきよ|千なり、をちこち|https://www.ryoguchiya-korekiyo.co.jp/
kurofune|黒船|くろふね|QUOLOFUNE、黒舟|カステラ、どらやき|https://www.quolofune.com/
adachi|足立音衛門|あだちおとえもん|足立音右衛門、安達音衛門、音衛門|栗のテリーヌ|https://www.otoemon.com/
nespresso|ネスプレッソ|ねすぷれっそ|Nespresso|コーヒー、カプセルコーヒー|https://www.nespresso.com/jp/ja/
gokan|五感|ごかん|GOKAN、ごかん北浜|お米の純生ルーロ、ええもん|https://patisserie-gokan.co.jp/
ukai|アトリエうかい サンティール|あとりえうかいさんてぃーる|アトリエ鵜飼、うかい、ATELIER UKAI|クッキー、ケーキ|https://machigochi.com/hankyu-umeda-depachika-autumn-2026/
danish|デニッシュハート|でにっしゅはーと|DANISH HEART|デニッシュ|公式B1地図の店名
andersen|アンデルセン|あんでるせん|ANDERSEN|パン|https://www.andersen.co.jp/
happy|ハッピーターンズ|はっぴーたーんず|HAPPY Turn's、ハッピーターン|ハッピーターン|https://www.kamedaseika.co.jp/
happy|タネビッツ|たねびっつ|TANEBITS|柿の種|https://ssl.tabelog.com/en/osaka/A2701/A270101/27091646/
happy|コロロ|ころろ|CORORO|グミ|https://www.walkerplus.com/article/112568/
happy|メリー|めりー|メリーチョコレート、Mary's|チョコレート|https://www.mary.co.jp/mary/
happy|モロゾフ|もろぞふ|Morozoff|プリン、チーズケーキ、チョコレート|https://www.morozoff.co.jp/
hontaka|本髙砂屋|ほんたかさごや|本高砂屋、高砂屋|エコルセ、高砂きんつば|https://www.hontaka.jp/
hontaka|神戸風月堂|こうべふうげつどう|風月堂、神戸凮月堂|ゴーフル|https://www.kobe-fugetsudo.co.jp/
hontaka|ユーハイム|ゆーはいむ|JUCHHEIM、ユウハイム|バウムクーヘン|https://www.juchheim.co.jp/
hontaka|フーシェ|ふーしぇ|FOUCHER|チョコレート|https://www.takashimaya.co.jp/shopping/gift/valentinesday/630525
hontaka|チーズガーデン|ちーずがーでん|CHEESE GARDEN|御用邸チーズケーキ、チーズケーキ|https://cheesegarden.jp/
hontaka|ブールミッシュ|ぶーるみっしゅ|BOUL'MICH|トリュフケーキ、ガレット|https://www.boulmich.co.jp/
hontaka|ゴンチャロフ|ごんちゃろふ|Goncharoff|チョコレート|https://www.goncharoff.co.jp/
nenrin|ねんりん家|ねんりんや|年輪家、年輪屋、ねんりん屋|バームクーヘン、バウムクーヘン|https://www.nenrinya.jp/
tulip|チューリップローズ|ちゅーりっぷろーず|東京チューリップローズ、TOKYO TULIP ROSE|チューリップローズ|公式B1地図の店名
moncher|モンシェール|もんしぇーる|パティスリーモンシェール、Mon cher、モンシュシュ|堂島ロール、ロールケーキ|https://www.mon-cher.com/products/rollcake/dojima_roll.php
bretonne|ビスキュイテリエ ブルトンヌ|びすきゅいてりえぶるとんぬ|ブルトンヌ、BRETONNE|ガレット、フィナンシェ、マドレーヌ|https://www.walkerplus.com/article/131569/
hibika|ヒビカ|ひびか|HIBIKA、響か、響、日々か、四季菓子の店HIBIKA|ケーキ|https://hi-bi-ka.com/
ozumi|マサヒコ オズミ パリ|まさひこおずみぱり|マサヒコオズミ、オズミ、小住匡彦、Masahiko Ozumi Paris|ケーキ|https://umeda.keizai.biz/headline/3951/
maison|ラ・メゾン・デュ・ショコラ|らめぞんでゅしょこら|メゾンデュショコラ、メゾンドショコラ、LA MAISON DU CHOCOLAT|チョコレート|https://www.lamaisonduchocolat.co.jp/
henri|アンリ・シャルパンティエ|あんりしゃるぱんてぃえ|アンリ、HENRI CHARPENTIER、シャルパンティエ|フィナンシェ、マドレーヌ|https://www.henri-charpentier.com/
gramercy|グラマシーニューヨーク|ぐらましーにゅーよーく|グラマシー、GRAMERCY NEWYORK|チーズケーキ|https://www.takashimaya.co.jp/shopping/food/gramercynewyork/
baton|バトンドール|ばとんどーる|Bâton d'or、バトンドォル|プレッツェル、高級ポッキー|https://www.gltjp.com/ja/directory/item/11970/
baton|デメル|でめる|DEMEL|ソリッドチョコ、ザッハトルテ、猫ラベル|https://demel.co.jp/
baton|バビ|ばび|BABBI、バッビ|ウエハース、ピスタチオ|https://www.babbi.co.jp/
baton|ベルアメール|べるあめーる|BEL AMER、ベルアメル|パレショコラ、チョコレート|https://www.belamer.jp/
baton|ゴディバ|ごでぃば|GODIVA、ゴディヴァ|チョコレート|https://www.godiva.co.jp/
waffle|R.L ワッフルケーキ|えーるえるわっふるけーき|エールエル、RLワッフル、R.L WAFFLE CAKE、アールエル|ワッフル、ワッフルケーキ|https://www.rl-waffle.co.jp/
waffle|フリュテリー果坊|ふりゅてりーかぼう|果坊、かぼう|フルーツゼリー、ゼリー|https://www.walkerplus.com/article/111964
waffle|フォション|ふぉしょん|FAUCHON、フォーション|紅茶|https://www.fauchon.jp/
waffle|コーヒーギャラリーヒロ|こーひーぎゃらりーひろ|ギャラリーヒロ、ヒロコーヒー、COFFEE GALLERY HIRO|コーヒー豆、珈琲|https://www.hirocoffee.co.jp/
waffle|マリアージュ フレール|まりあーじゅふれーる|MARIAGE FRERES、マリアージュ|紅茶|https://www.mariagefreres.co.jp/
waffle|ハッチ|はっち|HACCI|はちみつ、蜂蜜|https://www.mistore.jp/moodmark/product/MM-0412574000025.html
waffle|ムレスナティーハウス|むれすなてぃーはうす|ムレスナ、MLESNA|紅茶|公式B1地図の店名
waffle|モンロワール|もんろわーる|MONLOIRE、モンロアール|チョコレート|https://www.monloire.co.jp/
waffle|中村藤吉本店|なかむらとうきちほんてん|中村藤吉、とうきち、藤吉|抹茶、生茶ゼリイ|https://www.tokichi.jp/
waffle|カフェタナカ|かふぇたなか|CAFE TANAKA、カフェ田中|クッキー缶、クッキー|https://www.cafe-tanaka.co.jp/
kagome|カゴメ グリーンズ キャッチ ザ レインボー|かごめぐりーんずきゃっちざれいんぼー|カゴメ、グリーンズ、GREENS|食べるスムージー、スムージー|https://dime.jp/genre/1048189/
tailor|ザ・テイラー|ざていらー|テイラー、THE TAILOR、THE TAYLOR、テーラー|チョコレート菓子、チョコレート|https://www.fashion-press.net/news/78114
tartine|タルティン|たるてぃん|TARTINE|タルト|https://rurubu.jp/andmore/article/10417
kimura|キムラフルーツ ジュースバー|きむらふるーつじゅーすばー|キムラフルーツ、木村フルーツ|フルーツジュース、ジュース|公式B1地図の店名
rodda|ロダス|ろだす|RODDA'S、RHODUS、ロッダス|クロテッドクリーム|https://oggi.jp/6262167
rodda|グラモウディーズ|ぐらもうでぃーず|GLAMOURDISE、グラモディーズ|フィナンシェ|https://www.glamourdise.jp/
rodda|ア・ラ・カンパーニュ|あらかんぱーにゅ|アラカンパーニュ、A LA CAMPAGNE|タルト|https://www.alacampagne.jp/
kent|ケントハウス|けんとはうす|KENT HOUSE||
kent|シーキューブ|しーきゅーぶ|C3、Cキューブ|焼きティラミス、ティラミス|https://travel.watch.impress.co.jp/docs/series/tgp/1392114.html
casaneo|CASANEO（カサネオ）|かさねお|カサネオ、重ね夫|ミルクレープ|https://www.walkerplus.com/article/134135/
takano|新宿高野|しんじゅくたかの|高野、タカノフルーツ|フルーツ|https://takano.jp/
caramel|ザ・キャラメルクラウン|ざきゃらめるくらうん|キャラメルクラウン、THE CARAMEL CROWN|キャラメル|https://www.caramelcrown.jp/
goodnews|グッド ニュース グリーナブル|ぐっどにゅーすぐりーなぶる|グッドニュース、GOOD NEWS、グリーナブル|バターのいとこ|https://bestcalendar.jp/press/148306
calbee|グランカルビー|ぐらんかるびー|GRAND Calbee、カルビー|ポテトチップス|https://www.calbee.co.jp/grandcalbee/
sugar|シュガーバターの木|しゅがーばたーのき|シュガーバターツリー、バターの木、銀のぶどう|シュガーバターサンドの木|https://www.sugarbuttertree.jp/
rf1|RF1|あーるえふわん|アールエフワン、ロックフィールド||
rf1|ガストロノミ|がすとろのみ|ガストロノミー、RF1 GASTRONOMIE||
pariya|パリヤ|ぱりや|PARIYA|デリ|https://pariya.jp/
pariya|嶋屋|しまや|島屋|さつまいも、大学芋、阿倍野ポテト|https://www.pref.osaka.lg.jp/o120110/ryutai/meihin/shimaya.html
pariya|柿の葉すし本舗たなか|かきのはずしほんぽたなか|柿の葉すし、柿の葉寿司、たなか|柿の葉すし、柿の葉寿司|https://www.kakinohasushi.co.jp/
pariya|双樹|そうじゅ|沙羅双樹、早寿、草樹|出し巻|https://billion-log.com/hankyu-dept-umeda-depachika-gourmet/
pariya|豆狸|まめだ|まめだぬき、豆だ|いなり寿司|https://4travel.jp/dm_shisetsu/11106603
pariya|柿千|かきせん|柿せん、柿仙、柿専|柿の葉寿司|https://4travel.jp/dm_shisetsu/11690941
sanda|三田屋|さんだや|さんだ屋、みたや|ハム|https://www.sandaya-honten.co.jp/
sanda|かつくら|かつくら|KATSUKURA、勝倉、カツクラ|とんかつ|https://www.katsukura.jp/
sanda|アイズデリ（伊藤ハム）|あいずでり|伊藤ハム、いとうはむ、IS DELI|ハム|公式B1地図の店名
sanda|銀閣寺大西|ぎんかくじおおにし|大西、銀閣寺|牛肉|https://www.onishi-g.co.jp/
jiraiya|地雷也|じらいや|自来也、児雷也|天むす|https://www.nagoya-info.jp/gourmet/detail/20/
jiraiya|四季の折詰 徳（のり）|しきのおりづめのり|のり、とく、折詰|折詰弁当、海苔弁|https://www.ryutsuu.biz/store/o060271.html
jiraiya|おこわ田吾作|おこわたごさく|たごさく、田吾作、米八|おこわ|https://billion-log.com/hankyu-dept-umeda-depachika-gourmet/
jiraiya|古市庵|こいちあん|ふるいちあん、小市庵|巻寿司|https://www.takashimaya.co.jp/shinjuku/catering/detail.html?id=976
jiraiya|心亭|こころてい|しんてい、神亭、心邸||
horai551|551蓬莱|ごーごーいちほうらい|551、ごーごーいち、ごごいち、GOGOICHI、蓬莱、ほうらい、551ホーライ、HORAI、五五一、宝来、鳳来|豚まん、焼売、餃子|https://www.551horai.co.jp/
osakaou|大阪王|おおさかおう|大阪王将、おおさかおうしょう|餃子|https://tabelog.com/hyogo/A2803/A280304/28066356/
saikabou|妻家房|さいかぼう|才家房、つまかぼう|キムチ|https://www.saikabo.com/
fourrue|四陸|ふぉーるー|フォールー、よんりく、しろく、よつりく、四つの陸|中華|https://www.takashimaya.co.jp/shopping/food/0400001645/
aster|銀座アスター|ぎんざあすたー|アスター|中華|https://tabelog.com/matome/18006/
sushiman|すし萬|すしまん|寿司萬、すし万、鮨萬|小鯛雀鮨|https://www.sushiman.co.jp/
hageten|銀座ハゲ天|ぎんざはげてん|ハゲ天、はげ天、禿天|天ぷら|https://www.hageten.com/
nadaman|なだ万|なだまん|灘万、なだ萬|弁当|https://www.nadaman.co.jp/
minokichi|美濃吉|みのきち|みの吉、蓑吉|京料理|https://www.minokichi.co.jp/
kitano|北野坂|きたのざか|神戸北野坂、KOBE KITANOZAKA||
kitano|アンドグーテ|あんどぐーて|＆GUTE、&GUTE|サンドウィッチ|https://billion-log.com/hankyu-dept-umeda-depachika-gourmet/
kitano|サラパラ|さらぱら|サラダカフェ、SALAPARA|サラダ|https://billion-log.com/hankyu-dept-umeda-depachika-gourmet/
kitano|トアロード・デリカテッセン|とあろーどでりかてっせん|トアロード、TOR ROAD DELICATESSEN|スモークサーモン|https://www.tor-road-delica.com/
zs|ジーズメニュー|じーずめにゅー|Z's MENU、ジーズ||
zs|スープストックトーキョー|すーぷすとっくとーきょー|スープストック、Soup Stock Tokyo|スープ|https://www.soup-stock-tokyo.com/
zs|魚やの鮨 北辰|さかなやのすしほくしん|魚の北辰、北辰、ほくしん、魚屋の寿司|寿司、お寿司|https://billion-log.com/hankyu-dept-umeda-depachika-gourmet/
zs|百椀|ひゃくわん|百腕、百わん||
tori|やきとり鳥芳|やきとりとりよし|鳥芳、とりよし、焼き鳥鳥芳|焼き鳥、やきとり|公式B1地図の店名
tori|牛めし つの田|ぎゅうめしつのだ|つの田、角田、牛飯|牛めし|公式B1地図の店名
tori|鰻萬|うなまん|うなぎまん、鰻万|うなぎ、鰻|https://tabiiro.jp/gourmet/article/osaka-unaman-report/
tori|魚伊|うおい|うおゐ、魚い、魚井、うお伊|うなぎ、鰻|https://r.gnavi.co.jp/b48uk3nz0000/
tori|魚道楽|さかなどうらく|うおどうらく|焼き魚、焼きさば|https://billion-log.com/hankyu-dept-umeda-depachika-gourmet/
curry|カレーパンノヒ|かれーぱんのひ|カレーパンの日、CURRY PAN DAY|カレーパン|公式B1地図の店名
curry|コロッケのいろは|ころっけのいろは|いろは|コロッケ|https://billion-log.com/hankyu-dept-umeda-depachika-gourmet/
curry|チキンデリ トリヨシ|ちきんでりとりよし|とりよし、トリヨシ|チキン|公式B1地図の店名
curry|マツサカビーフワッツ|まつさかびーふわっつ|松阪ビーフ、松坂牛、ワッツ|松阪牛|公式B1地図の店名
curry|利久ぷらすキッチン|りきゅうぷらすきっちん|利久、牛たん利久、りきゅう|牛たん、牛タン|https://www.rikyu-gyutan.co.jp/
ukichi|とり山卯吉|とりやまうきち|鳥山卯吉、うきち||
daitora|大寅|だいとら|大寅蒲鉾、おおとら、大虎|かまぼこ、蒲鉾|https://www.daitora.co.jp/
umenohana|梅の花|うめのはな|うめの花|湯葉、豆腐|https://www.umenohana.co.jp/
umenohana|まつおか|まつおか|松岡|惣菜|https://www.umenohana.co.jp/
yugo|融合|ゆうごう|YUGO、アジアンサラダ融合|アジアンサラダ|https://billion-log.com/hankyu-dept-umeda-depachika-gourmet/
yugo|アンティカイタリアーナ（チーズ＆生ハム）|あんてぃかいたりあーな|アンティカ、イタリアーナ|チーズ、生ハム|公式B1地図の店名
itohan|いとはん|いとはん|糸半||
itohan|和さいの国|わさいのくに|和saiの国、和菜の国、わさい|かけごはん|https://billion-log.com/hankyu-dept-umeda-depachika-gourmet/
saint|サントノーレ|さんとのーれ|SAINT HONORE、ドンク|パン|https://umeda.keizai.biz/headline/3951/
`
export type Shop = { id: string; block: string; name: string; yomi: string; alias: string[]; items: string[]; source: string }
const sp = (s: string) => s.split('、').map(x => x.trim()).filter(Boolean)
export const SHOPS: Shop[] = RAW.trim().split('\n').map(l => {
  const [block, name, yomi, alias, items, source] = l.split('|')
  return { id: 's-' + name, block, name, yomi, alias: sp(alias), items: sp(items), source: source ?? '' }
})
