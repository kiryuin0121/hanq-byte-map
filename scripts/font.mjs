// 同梱する書体（BIZ UDPゴシック）を、アプリで使う文字だけに絞る。店や案内文を足したら npm run font
import fs from 'node:fs'
import path from 'node:path'
import subset from 'subset-font'
const read = d => fs.readdirSync(d, { withFileTypes: true }).map(f => (f.isDirectory() ? read(path.join(d, f.name)) : /\.tsx?$/.test(f.name) ? fs.readFileSync(path.join(d, f.name), 'utf8') : '')).join('')
const kana = Array.from({ length: 0x30ff - 0x3041 }, (_, i) => String.fromCharCode(0x3041 + i)).join('')
const ascii = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('')
const text = [...new Set(read('src') + kana + ascii)].join('')
const dir = 'node_modules/@fontsource/biz-udpgothic/'
for (const w of [400, 700]) for (const s of ['japanese', 'latin']) {
  const out = await subset(fs.readFileSync(`${dir}files/biz-udpgothic-${s}-${w}-normal.woff2`), text, { targetFormat: 'woff2' })
  fs.writeFileSync(`src/fonts/${s}-${w}.woff2`, out)
  console.log(s, w, Math.round(out.length / 1024) + 'KB')
}
fs.copyFileSync(dir + 'LICENSE', 'src/fonts/LICENSE.txt')
