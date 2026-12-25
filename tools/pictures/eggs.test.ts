import { existsSync } from 'node:fs'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { allPatterns } from '../../src/content/patterns'
import { CREATURES } from '../../src/wood/pictures'

const FOLDER = 'src/wood/pictures'
/** About how big an egg is in the whole wood on a phone. */
const SMALL = { width: 9, height: 12 }

/** The middle of an egg, in the colors a child sees when it is small. */
async function seen(file: string, gray = false): Promise<number[]> {
  const { data } = await sharp(`${FOLDER}/${file}.webp`)
    .flatten({ background: '#6b4a32' })
    .resize({ ...SMALL, fit: 'fill' })
    .toColorspace('srgb')
    .raw()
    .toBuffer({ resolveWithObject: true })
  if (!gray) return [...data]
  return Array.from({ length: data.length / 3 }, (_, i) => 0.3 * data[i * 3]! + 0.59 * data[i * 3 + 1]! + 0.11 * data[i * 3 + 2]!)
}

/** The usual difference between two pictures, from 0 to 255. */
const apart = (a: readonly number[], b: readonly number[]) => Math.sqrt(a.reduce((sum, value, i) => sum + (value - b[i]!) ** 2, 0) / a.length)

/** The foot of an egg, or of a shell, in a few rows of colors. Where they sit is measured from the bottom, because a shell has lost its top. */
async function lowerPart(file: string): Promise<number[]> {
  const { width, height } = await sharp(`${FOLDER}/${file}.webp`).metadata()
  const { data } = await sharp(`${FOLDER}/${file}.webp`)
    .extract({ left: Math.round(width * 0.24), top: Math.round(height - width * 0.5), width: Math.round(width * 0.52), height: Math.round(width * 0.43) })
    .flatten({ background: '#6b4a32' })
    .resize(9, 7, { fit: 'fill' })
    .raw()
    .toBuffer({ resolveWithObject: true })
  return [...data]
}

const LIKE_ITS_EGG = 40

const creatures = Object.values(CREATURES)

async function closest(gray: boolean) {
  const eggs = await Promise.all(creatures.map((creature) => seen(`${creature}-egg`, gray)))
  return creatures.flatMap((one, i) => creatures.slice(i + 1).map((other, j) => ({ pair: `${one} and ${other}`, apart: apart(eggs[i]!, eggs[i + 1 + j]!) }))).sort((a, b) => a.apart - b.apart)
}

/** Every lesson up to *a_start*, the 54th, has its creature. A later one that waits for its pictures is checked from the day it gets its own. */
const last = allPatterns.findIndex(({ id }) => id === 'a_start')
const drawn = allPatterns.filter(({ id, waitsFor }, i) => i <= last || waitsFor !== 'pictures' || CREATURES[id])

describe.each(drawn.map(({ id }) => [id, CREATURES[id]] as const))('%s', (_id, creature) => {
  it('has a creature with an egg and all its ages', () => {
    expect(creature, 'add it to CREATURES in src/wood/pictures.tsx').toBeDefined()
    const missing = ['egg', 'hatching', 'baby', 'grown'].filter((age) => !existsSync(`${FOLDER}/${creature}-${age}.webp`))
    expect(missing, 'add its egg to tools/pictures/eggs.ts and run npm run pictures').toEqual([])
  })

  it('hatches from its own egg', async () => {
    const shell = await lowerPart(`${creature}-hatching`)
    const others = await Promise.all(creatures.map(async (other) => ({ other, apart: apart(shell, await lowerPart(`${other}-egg`)) })))
    const own = others.find(({ other }) => other === creature)!.apart
    // The plain spotted shell that they all had is further than this from every egg but the mole's and the hedgehog's.
    expect(own, 'run npm run pictures').toBeLessThan(LIKE_ITS_EGG)
    // Two eggs can have the same foot, such as the hedgehog's and the owl's, so another may be nearer.
    expect(others.filter((other) => other.apart < own - 12).map(({ other }) => other), 'looks more like these').toEqual([])
  })
})

it('gives no two lessons the same creature', () => {
  expect(creatures.filter((creature, i) => creatures.indexOf(creature) !== i)).toEqual([])
})

// The limits are from looking at the eggs side by side at this size. A crow and a starling at 17.6 were too alike.
it('makes every egg look different, even small', async () => {
  expect((await closest(false)).filter(({ apart: difference }) => difference < 22)).toEqual([])
})

it('makes every egg look different to a child who does not see the colors', async () => {
  expect((await closest(true)).filter(({ apart: difference }) => difference < 14)).toEqual([])
})
