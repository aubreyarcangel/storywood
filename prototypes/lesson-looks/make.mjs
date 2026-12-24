// Makes the felt, the maple and the thread that the looks are drawn with, from pictures the owner has already chosen.
// Run from the top of the repository: node prototypes/lesson-looks/make.mjs
import { writeFileSync } from 'node:fs'
import sharp from 'sharp'

const OUT = 'prototypes/lesson-looks/made'
const SIZE = 400
const FELTS = { spruce: '#1f4a3d', cream: '#faf4e6', sky: '#8fc3e4', plum: '#6d2149', green: '#2f6350' }

/** The fibers of the felt, without its color or the light across it, with edges that meet when it repeats. */
async function fibers() {
  const patch = sharp('docs/art/wood/inside-birch.png').extract({ left: 500, top: 450, width: SIZE * 1.25, height: SIZE * 1.25 }).greyscale()
  const side = SIZE * 1.25
  const [sharpOnes, smooth] = await Promise.all([patch.clone().raw().toBuffer(), patch.clone().blur(14).raw().toBuffer()])
  const at = (x, y) => sharpOnes[y * side + x] - smooth[y * side + x]
  const over = side - SIZE
  const fade = (n) => Math.min(1, n / over)
  return (x, y) => {
    const row = (yy) => at(x, yy) * fade(x) + (x < over ? at(x + SIZE, yy) * (1 - fade(x)) : 0)
    return row(y) * fade(y) + (y < over ? row(y + SIZE) * (1 - fade(y)) : 0)
  }
}

const fiber = await fibers()
for (const [name, hex] of Object.entries(FELTS)) {
  const color = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const strength = name === 'cream' ? 0.45 : 0.8
  const pixels = Buffer.alloc(SIZE * SIZE * 3)
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++)
      for (let c = 0; c < 3; c++) pixels[(y * SIZE + x) * 3 + c] = Math.max(0, Math.min(255, color[c] + fiber(x, y) * strength))
  await sharp(pixels, { raw: { width: SIZE, height: SIZE, channels: 3 } }).webp({ quality: 82 }).toFile(`${OUT}/felt-${name}.webp`)
}

await sharp('docs/art/stories/treehouse-room.png').extract({ left: 260, top: 330, width: 1010, height: 470 }).modulate({ brightness: 1.09, saturation: 0.58, hue: 5 }).webp({ quality: 88 }).toFile(`${OUT}/maple.webp`)

/** Thread over the edge of a piece of felt, as a border picture. The edge is 6 in from the outside, and its corners have a radius of 24. */
function stitches(thread, shade) {
  const one = (x, y, turn) => `<g transform="translate(${x} ${y}) rotate(${turn})"><path d="M-1-6 1 6" stroke="${shade}" stroke-width="6.4"/><path d="M-1-6 1 6" stroke="${thread}" stroke-width="4.4"/></g>`
  const corner = [[30.4, 6, 0], [6, 30.4, -90]]
  for (const degrees of [45]) {
    const a = (degrees * Math.PI) / 180
    corner.push([30 - 24 * Math.cos(a), 30 - 24 * Math.sin(a), degrees - 90])
  }
  const side = [49.6, 68.8].map((x) => one(x, 6, 0)).join('')
  const quarter = corner.map((spot) => one(...spot)).join('') + side
  const all = [0, 90, 180, 270].map((turn) => `<g transform="rotate(${turn} 59.2 59.2)">${quarter}</g>`).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" width="118.4" height="118.4" viewBox="0 0 118.4 118.4" stroke-linecap="round" fill="none">${all}</svg>`
}
writeFileSync(`${OUT}/thread-gold.svg`, stitches('#e8b03a', '#a97418'))
writeFileSync(`${OUT}/thread-leaf.svg`, stitches('#6cc46f', '#2c7a3c'))
writeFileSync(`${OUT}/thread-green.svg`, stitches('#23683f', '#123d24'))
