/**
 * Makes the felt and the thread that the lesson, check and sentence screens are drawn with, out of the wood's own pictures.
 *
 *   npm run felt
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'

const TO = 'src/ui/pictures'
const SIZE = 400
/** How much more than one square is cut, to blend its edges so that they meet when it repeats. */
const OVER = 100

/** The paper's color has one home, `base.css`. */
const paper = /--paper: #(\w{2})(\w{2})(\w{2});/.exec(await readFile('src/ui/base.css', 'utf8'))
if (!paper) throw new Error('base.css does not give --paper as six digits')

/** The other colors are written again in `base.css`, to show until the pictures arrive. */
const FELTS = {
  paper: { color: paper.slice(1).map((two) => parseInt(two, 16)), strength: 0.45 },
  spruce: { color: [31, 74, 61], strength: 0.8 },
  water: { color: [143, 195, 228], strength: 0.5 },
}

/** How much lighter or darker the fibers are than the felt around them. */
async function fibersOf(file: string): Promise<(x: number, y: number) => number> {
  const side = SIZE + OVER
  const patch = sharp(file).extract({ left: 500, top: 450, width: side, height: side }).greyscale()
  const [near, far] = await Promise.all([patch.clone().raw().toBuffer(), patch.clone().blur(14).raw().toBuffer()])
  const at = (x: number, y: number) => near[y * side + x]! - far[y * side + x]!
  const share = (n: number) => Math.min(1, n / OVER)
  const across = (x: number, y: number) => at(x, y) * share(x) + (x < OVER ? at(x + SIZE, y) * (1 - share(x)) : 0)
  return (x, y) => across(x, y) * share(y) + (y < OVER ? across(x, y + SIZE) * (1 - share(y)) : 0)
}

/** Thread sewn over an edge, as a border picture cut 40 in from each side. The edge is 6 in, and its corners have a radius of 24. */
function thread(color: string, shade: string): string {
  const stitch = (x: number, y: number, turn: number) =>
    `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${turn})">` +
    `<path d="M-1-6 1 6" stroke="${shade}" stroke-width="6.4"/><path d="M-1-6 1 6" stroke="${color}" stroke-width="4.4"/></g>`
  const onCorner = 30 - 24 * Math.SQRT1_2
  const quarter = [stitch(6, 30.4, -90), stitch(onCorner, onCorner, -45), ...[30.4, 49.6, 68.8].map((x) => stitch(x, 6, 0))].join('')
  const all = [0, 90, 180, 270].map((turn) => `<g transform="rotate(${turn} 59.2 59.2)">${quarter}</g>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="118.4" height="118.4" viewBox="0 0 118.4 118.4" stroke-linecap="round" fill="none">${all}</svg>\n`
}

await mkdir(TO, { recursive: true })
const fiber = await fibersOf('docs/art/wood/inside-birch.png')
for (const [name, { color, strength }] of Object.entries(FELTS)) {
  const pixels = Buffer.alloc(SIZE * SIZE * 3)
  for (let i = 0; i < pixels.length; i++) {
    const place = Math.floor(i / 3)
    const light = color[i % 3]! + fiber(place % SIZE, Math.floor(place / SIZE)) * strength
    pixels[i] = Math.max(0, Math.min(255, Math.round(light)))
  }
  await sharp(pixels, { raw: { width: SIZE, height: SIZE, channels: 3 } }).webp({ quality: 82 }).toFile(`${TO}/felt-${name}.webp`)
}
await writeFile(`${TO}/thread-gold.svg`, thread('#e8b03a', '#a97418'))
await writeFile(`${TO}/thread-green.svg`, thread('#23683f', '#123d24'))
