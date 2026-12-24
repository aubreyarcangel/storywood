/**
 * Cuts sheets of pictures into pieces with see-through backgrounds.
 *
 *   npm run pictures
 *
 * A sheet is things in one row on a white background, well apart. `sheets.ts` names what is on each one, from left to
 * right. If a sheet does not hold as many things as it should, nothing is written, so a bad sheet cannot slip through.
 */
import { mkdir, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { type Mask, backgroundOf, columnsOf, softEdge } from './mask.ts'
import { sets } from './sheets.ts'

const FROM = 'docs/art'

interface Piece {
  file: string
  webp: Buffer
  width: number
  height: number
}

async function cutSheet(file: string, names: readonly string[]): Promise<Piece[]> {
  const { data, info } = await sharp(`${FROM}/${file}.png`).toColorspace('srgb').ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width, height } = info
  const thing: Mask = { width, height, on: backgroundOf(data, width, height).map((on) => 1 - on) }
  const columns = columnsOf(thing)
  if (columns.length !== names.length) throw new Error(`${file}: expected ${names.length} things (${names.join(', ')}) and found ${columns.length}`)
  const alpha = softEdge(thing)
  for (let i = 0; i < alpha.length; i++) data[i * 4 + 3] = alpha[i]!
  return Promise.all(
    columns.flatMap((box, i) => (names[i] === '~' ? [] : { box, name: names[i] })).map(async ({ box, name }) => {
      const { data: webp, info: size } = await sharp(data, { raw: { width, height, channels: 4 } })
        .extract(box)
        .webp({ quality: 86, alphaQuality: 95 })
        .toBuffer({ resolveWithObject: true })
      return { file: `${name}.webp`, webp, width: size.width, height: size.height }
    }),
  )
}

async function shrinkScene(name: string, widest: number): Promise<Piece> {
  const { data: webp, info } = await sharp(`${FROM}/${name}.png`)
    .resize({ width: widest, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true })
  return { file: `${name.replace(/^.*\//, '')}.webp`, webp, width: info.width, height: info.height }
}

// Everything is cut before anything is written.
const cut = await Promise.all(
  sets.map(async ({ to, sheets, scenes, sceneWidth }) => ({
    to,
    pieces: (
      await Promise.all([
        ...Object.entries(sheets).map(([file, names]) => cutSheet(file, names)),
        ...scenes.map(async (name) => [await shrinkScene(name, sceneWidth)]),
      ])
    ).flat(),
  })),
)

for (const { to, pieces } of cut) {
  await mkdir(to, { recursive: true })
  await Promise.all(pieces.map(({ file, webp }) => writeFile(`${to}/${file}`, webp)))
  const sizes = Object.fromEntries(pieces.map(({ file, width, height }) => [file.replace('.webp', ''), { width, height }]))
  await writeFile(`${to}/sizes.json`, `${JSON.stringify(sizes, null, 2)}\n`)
  const kilobytes = Math.round(pieces.reduce((sum, { webp }) => sum + webp.length, 0) / 1024)
  console.log(`${to}: ${pieces.length} pictures, ${kilobytes} KB`)
}
