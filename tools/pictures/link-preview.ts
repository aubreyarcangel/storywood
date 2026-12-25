/**
 * Makes the picture that shows when someone shares a link to Storywood: its name in wooden letter tiles, with the fox.
 *
 *   npm run link-preview
 *
 * Apps that show links keep their own copy for days, so a changed picture needs a new file name, here and in `index.html`.
 */
import { readFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'

const TO = 'public/link-preview.jpg'
const WIDTH = 1200
const HEIGHT = 630

const inPage = async (file: string, type: string) => `url(data:${type};base64,${await readFile(file, 'base64')})`
const [font, tile, felt, fox] = await Promise.all([
  inPage('node_modules/@fontsource/andika/files/andika-latin-700-normal.woff2', 'font/woff2'),
  inPage('src/wood/pictures/tile.webp', 'image/webp'),
  inPage('src/ui/pictures/felt-cream.webp', 'image/webp'),
  inPage('src/activities/pieces/pictures/fox.webp', 'image/webp'),
])

/** Tiles laid by hand are never quite straight. `turns` is in degrees, one for each letter. */
const row = (word: string, top: number, turns: number[]) =>
  [...word]
    .map((letter, i) => `<b style="left:${98 + i * 202}px;top:${top}px;transform:rotate(${turns[i]}deg)"><span>${letter}</span></b>`)
    .join('')

const page = `<!doctype html><style>
  @font-face { font-family: Andika; font-weight: 700; src: ${font} }
  body { margin: 0; position: relative; width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; background: #8fc3e4 ${felt} 0 0 / 300px; background-blend-mode: multiply }
  b, i, u { position: absolute }
  i { left: -200px; right: -200px; top: 510px; height: 240px; border-radius: 50%; background: #6f9440 ${felt} 0 0 / 300px; background-blend-mode: multiply }
  b { width: 196px; height: 196px; display: grid; place-items: center; font: 700 152px / 1 Andika; color: #152c25; background: ${tile} 0 0 / 100% 100%; filter: drop-shadow(0 7px 6px rgb(15 25 20 / 42%)) }
  span { transform: translateY(-16px) }
  u { left: 915px; top: 315px; width: 210px; height: 285px; background: ${fox} 0 100% / auto 100% no-repeat; filter: drop-shadow(0 5px 5px rgb(15 25 20 / 35%)) }
</style><i></i>${row('story', 82, [-2, 1, -1, 2, -1])}${row('wood', 330, [1, -2, 1.5, -1])}<u></u>`

const browser = await chromium.launch()
const tab = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } })
await tab.setContent(page)
await tab.evaluate(() => document.fonts.ready)
await tab.screenshot({ path: TO, type: 'jpeg', quality: 88 })
await browser.close()
