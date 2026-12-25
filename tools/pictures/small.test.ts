import { existsSync, readdirSync, statSync } from 'node:fs'
import sharp from 'sharp'
import { expect, it } from 'vitest'
import { eggs } from './eggs.ts'

/** Every creature. The plain egg stands in for one that is not drawn yet, so nothing hatches from it. */
const drawn = Object.keys(eggs).filter((creature) => creature !== 'plain')

const bytes = (file: string) => (existsSync(file) ? statSync(file).size : Infinity)
/** Full pictures with no small copy, or one that is hardly smaller. */
const withoutSmall = (full: readonly string[]) => full.filter((file) => bytes(file.replace('.webp', '-small.webp')) > bytes(file) / 2)

// A picture without one still shows, at its full size, so nothing else would tell that the first screen got slow again.
it('has a small copy of every creature for the wood', () => {
  const creatures = drawn.flatMap((creature) => ['hatching', 'baby', 'grown'].map((age) => `src/wood/pictures/${creature}-${age}.webp`))
  expect(creatures.length).toBeGreaterThan(0)
  expect(withoutSmall(creatures), 'run npm run pictures').toEqual([])
})

/** A picture at a few dots across, over the nest's brown. */
const glance = (file: string) => sharp(file).flatten({ background: '#6b4a32' }).resize(12, 12, { fit: 'fill' }).toColorspace('srgb').raw().toBuffer()

// Joining two branches can bring a redrawn animal in with the small copies of the old one.
it('has small copies of the creatures as they are drawn now', async () => {
  const creatures = drawn.flatMap((creature) => ['hatching', 'baby', 'grown'].map((age) => `src/wood/pictures/${creature}-${age}.webp`))
  const old = await Promise.all(
    creatures.map(async (file) => {
      const [full, small] = await Promise.all([glance(file), glance(file.replace('.webp', '-small.webp'))])
      return full.reduce((sum, value, i) => sum + Math.abs(value - small[i]!), 0) / full.length > 8 ? [file] : []
    }),
  )
  expect(old.flat(), 'run npm run pictures').toEqual([])
})

it('has a small copy of every story cover for the shelf', () => {
  const covers = readdirSync('content/stories').map((file) => `src/activities/story/pictures/${file.replace('.json', '')}-1.webp`).filter((file) => existsSync(file))
  expect(covers.length).toBeGreaterThan(0)
  expect(withoutSmall(covers), 'run npm run pictures').toEqual([])
})
