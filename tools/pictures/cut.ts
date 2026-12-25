/**
 * Cuts sheets of pictures into pieces with see-through backgrounds.
 *
 *   npm run pictures
 *
 * A sheet is things in one row or two on a white background, well apart, or a grid of whole pictures with white gaps.
 * `sheets.ts` names what is on each one, from left to right. If a sheet does not hold as many things as it should, nothing
 * is written, so a bad sheet cannot slip through. A sheet that is not made yet is named and left out.
 */
import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
import { dyeEgg, dyeShell } from './dye.ts'
import { type Mask, backgroundOf, betweenRows, cardsOf, columnsOf, softEdge, thingOnWater } from './mask.ts'
import { type Names, type PictureSet, type Several, sets } from './sheets.ts'

const FROM = 'docs/art'

interface Piece {
  file: string
  webp: Buffer
  width: number
  height: number
}

async function cutSheet(file: string, sheet: Names, eggs: PictureSet['eggs']): Promise<Piece[]> {
  const rows = typeof sheet[0] === 'string' ? [sheet as readonly string[]] : (sheet as readonly (readonly string[])[])
  const { data, info } = await sharp(`${FROM}/${file}.png`).toColorspace('srgb').ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width, height } = info
  const thing: Mask = { width, height, on: backgroundOf(data, width, height).map((on) => 1 - on) }
  const middle = rows.length === 2 ? betweenRows(thing) : height
  const boxes = rows.flatMap((names, row) => {
    const columns = row === 0 ? columnsOf(thing, 0, middle) : columnsOf(thing, middle)
    if (columns.length !== names.length) throw new Error(`${file}: expected ${names.length} things (${names.join(', ')}) and found ${columns.length}`)
    return columns.flatMap((box, i) => (names[i] === '~' ? [] : { box, name: names[i] }))
  })
  const alpha = softEdge(thing)
  for (let i = 0; i < alpha.length; i++) data[i * 4 + 3] = alpha[i]!
  const pieces = await Promise.all(
    boxes.map(async ({ box, name = '' }) => {
      const cut = await sharp(data, { raw: { width, height, channels: 4 } }).extract(box).png().toBuffer()
      if (!eggs) return [await pieceOf(name, cut)]
      if (name === 'egg') return Promise.all(Object.entries(eggs).map(async ([creature, egg]) => pieceOf(`${creature}-egg`, await dyeEgg(cut, egg), EGG_WIDTH)))
      const creature = /^(.+)-hatching$/.exec(name)?.[1]
      if (!creature) return [await pieceOf(name, cut)]
      const egg = eggs[creature]
      if (!egg) throw new Error(`${creature} has no egg. Add one to tools/pictures/eggs.ts`)
      return [await pieceOf(name, await dyeShell(cut, egg))]
    }),
  )
  return pieces.flat()
}

/** Every egg is on the first screen, and none is drawn wider than this. */
const EGG_WIDTH = 180

async function pieceOf(name: string, picture: Buffer, widest?: number): Promise<Piece> {
  const { data: webp, info } = await sharp(picture)
    .resize({ ...(widest && { width: widest }), withoutEnlargement: true })
    .webp({ quality: 86, alphaQuality: 95 })
    .toBuffer({ resolveWithObject: true })
  return { file: `${name}.webp`, webp, width: info.width, height: info.height }
}

/** Cuts a grid of whole pictures apart. */
async function cutCards(file: string, names: readonly string[], widest: number): Promise<Piece[]> {
  const { data, info } = await sharp(`${FROM}/${file}.png`).toColorspace('srgb').ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width, height } = info
  const boxes = cardsOf(data, width, height, names.length / 2, 2)
  if (!boxes) throw new Error(`${file}: found no straight white gap between its ${names.length} cards`)
  return Promise.all(
    boxes.flatMap((box, i) => (names[i] === '~' ? [] : { box, name: names[i] })).map(async ({ box, name }) => {
      const { data: webp, info: size } = await sharp(data, { raw: { width, height, channels: 4 } })
        .removeAlpha()
        .extract(box)
        .resize({ width: widest, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toBuffer({ resolveWithObject: true })
      return { file: `${name}.webp`, webp, width: size.width, height: size.height }
    }),
  )
}

/** The widest that one thing in two rows is, so that eight big ones do not make a huge picture. */
const IN_ROWS = 200

/** Two even rows of the same thing, all turned the same way, with clear gaps between them. */
async function inRows(name: string, count: number, one: Piece): Promise<Piece> {
  const { data: input, info } = await sharp(one.webp).resize({ width: IN_ROWS, withoutEnlargement: true }).png().toBuffer({ resolveWithObject: true })
  const perRow = count / 2
  const [across, down] = [Math.round(info.width * 1.12), Math.round(info.height * 1.1)]
  const [width, height] = [info.width + across * (perRow - 1), info.height + down]
  const webp = await sharp({ create: { width, height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(Array.from({ length: count }, (_, i) => ({ input, left: (i % perRow) * across, top: Math.floor(i / perRow) * down })))
    .webp({ quality: 86, alphaQuality: 95 })
    .toBuffer()
  return { file: `${name}.webp`, webp, width, height }
}

/** More than one of something: side by side with every other one turned round, in two rows, or in a stack. */
async function gather(name: string, { of, count, as }: Several, pieces: readonly Piece[]): Promise<Piece[]> {
  const one = pieces.find(({ file }) => file === `${of}.webp`)
  if (!one) return []
  if (as === 'rows') return [await inRows(name, count, one)]
  const across = as === 'stack' ? 0 : Math.round(one.width * (as === 'friends' ? 0.86 : 1.06))
  const up = as === 'stack' ? Math.round(one.height * 0.55) : 0
  const width = one.width + across * (count - 1)
  const height = one.height + up * (count - 1)
  const copies = await Promise.all(
    Array.from({ length: count }, async (_, i) => ({
      input: await sharp(one.webp).flop(i % 2 === 1).png().toBuffer(),
      left: i * across,
      top: height - one.height - i * up,
    })),
  )
  const webp = await sharp({ create: { width, height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite(copies)
    .webp({ quality: 86, alphaQuality: 95 })
    .toBuffer()
  return [{ file: `${name}.webp`, webp, width, height }]
}

/** One thing by itself, out of a picture of it on the pond's blue felt. */
async function liftOff(name: string, of: string, pieces: readonly Piece[]): Promise<Piece[]> {
  const pond = pieces.find(({ file }) => file === `${of}.webp`)
  if (!pond) return []
  const { width, height } = pond
  const data = await sharp(pond.webp).ensureAlpha().raw().toBuffer()
  const thing: Mask = { width, height, on: thingOnWater(data, width, height) }
  const box = columnsOf(thing)[0]
  if (!box) throw new Error(`${of}: found nothing on the water`)
  const alpha = softEdge(thing)
  for (let i = 0; i < alpha.length; i++) data[i * 4 + 3] = alpha[i]!
  const { data: webp, info: size } = await sharp(data, { raw: { width, height, channels: 4 } })
    .extract(box)
    .webp({ quality: 86, alphaQuality: 95 })
    .toBuffer({ resolveWithObject: true })
  return [{ file: `${name}.webp`, webp, width: size.width, height: size.height }]
}

/** Leaves out what is not made yet, and says so. */
function made(file: string): boolean {
  const there = existsSync(`${FROM}/${file}.png`)
  if (!there) console.log(`not made yet: ${file}`)
  return there
}

async function shrinkScene(name: string, widest: number): Promise<Piece> {
  const { data: webp, info } = await sharp(`${FROM}/${name}.png`)
    .resize({ width: widest, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true })
  return { file: `${name.replace(/^.*\//, '')}.webp`, webp, width: info.width, height: info.height }
}

async function smallCopy({ file, webp }: Piece, width: number): Promise<Omit<Piece, 'width' | 'height'>> {
  return { file: file.replace('.webp', '-small.webp'), webp: await sharp(webp).resize({ width }).webp({ quality: 86, alphaQuality: 95 }).toBuffer() }
}

// Everything is cut before anything is written.
const cut = await Promise.all(
  sets.map(async ({ to, sheets, scenes, sceneWidth, cards = {}, several = {}, offWater = {}, eggs, small }) => {
    const pieces = (
      await Promise.all([
        ...Object.entries(sheets).filter(([file]) => made(file)).map(([file, names]) => cutSheet(file, names, eggs)),
        ...Object.entries(cards).filter(([file]) => made(file)).map(([file, names]) => cutCards(file, names, sceneWidth)),
        ...scenes.map(async (name) => [await shrinkScene(name, sceneWidth)]),
      ])
    ).flat()
    const gathered = await Promise.all(Object.entries(several).map(([name, group]) => gather(name, group, pieces)))
    const lifted = await Promise.all(Object.entries(offWater).map(([name, of]) => liftOff(name, of, pieces)))
    const spent = new Set(Object.values(offWater).map((of) => `${of}.webp`))
    const all = [...pieces.filter(({ file }) => !spent.has(file)), ...gathered.flat(), ...lifted.flat()]
    const copies = small ? all.filter(({ file }) => small.of.test(file.replace('.webp', ''))).map((piece) => smallCopy(piece, small.width(piece.width))) : []
    return { to, pieces: all, copies: await Promise.all(copies) }
  }),
)

for (const { to, pieces, copies } of cut) {
  await mkdir(to, { recursive: true })
  await Promise.all([...pieces, ...copies].map(({ file, webp }) => writeFile(`${to}/${file}`, webp)))
  const sizes = Object.fromEntries(pieces.map(({ file, width, height }) => [file.replace('.webp', ''), { width, height }]))
  await writeFile(`${to}/sizes.json`, `${JSON.stringify(sizes, null, 2)}\n`)
  const kilobytes = Math.round([...pieces, ...copies].reduce((sum, { webp }) => sum + webp.length, 0) / 1024)
  console.log(`${to}: ${pieces.length} pictures and ${copies.length} small copies, ${kilobytes} KB`)
}
