/**
 * Makes the home screen icon in every size: a creature on stitched spruce felt.
 *
 *   npm run icon
 *
 * STAND-IN: the creature is cut from the approved look, until the final art is here. Then change `FROM` and `WHICH`.
 */
import { mkdir } from 'node:fs/promises'
import sharp from 'sharp'
import { backgroundOf, columnsOf, type Mask, softEdge } from './mask.ts'

const FROM = 'docs/art/looks/felt/b-creature.png'
/** The baby, counting from the left. */
const WHICH = 1
const TO = 'public/icons'
const SIZE = 1024

const { data, info } = await sharp(FROM).toColorspace('srgb').ensureAlpha().raw().toBuffer({ resolveWithObject: true })
const { width, height } = info
const thing: Mask = { width, height, on: backgroundOf(data, width, height).map((on) => 1 - on) }
const box = columnsOf(thing)[WHICH]
if (!box) throw new Error(`${FROM} has no creature number ${WHICH + 1}`)
const alpha = softEdge(thing)
for (let i = 0; i < alpha.length; i++) data[i * 4 + 3] = alpha[i]!
const creature = await sharp(data, { raw: { width, height, channels: 4 } })
  .extract(box)
  .resize({ height: 760 })
  .png()
  .toBuffer()

// Square to the edges, because an iPad rounds the corners itself.
const felt = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${SIZE}" height="${SIZE}">
  <filter id="wool" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency=".09 .05" numOctaves="4" seed="4" />
    <feColorMatrix values="0 0 0 0 .75  0 0 0 0 .95  0 0 0 0 .85  .5 0 0 0 -.14" />
  </filter>
  <rect width="100%" height="100%" fill="#1d4237" />
  <circle cx="512" cy="512" r="425" fill="#6f9440" />
  <rect width="100%" height="100%" filter="url(#wool)" />
  <circle cx="512" cy="512" r="425" fill="none" stroke="#f5bb3d" stroke-width="17" stroke-linecap="round" stroke-dasharray="46 43" />
</svg>`)
const icon = await sharp(felt).composite([{ input: creature, gravity: 'centre' }]).removeAlpha().png().toBuffer()

await mkdir(TO, { recursive: true })
await Promise.all([180, 192, 512].map((size) => sharp(icon).resize(size).png().toFile(`${TO}/icon-${size}.png`)))
