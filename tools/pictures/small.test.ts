import { existsSync, readdirSync, statSync } from 'node:fs'
import { expect, it } from 'vitest'
import { eggs } from './eggs.ts'

const bytes = (file: string) => (existsSync(file) ? statSync(file).size : Infinity)
/** Full pictures with no small copy, or one that is hardly smaller. */
const withoutSmall = (full: readonly string[]) => full.filter((file) => bytes(file.replace('.webp', '-small.webp')) > bytes(file) / 2)

// A picture without one still shows, at its full size, so nothing else would tell that the first screen got slow again.
it('has a small copy of every creature for the wood', () => {
  const creatures = Object.keys(eggs).flatMap((creature) => ['hatching', 'baby', 'grown'].map((age) => `src/wood/pictures/${creature}-${age}.webp`))
  expect(creatures.length).toBeGreaterThan(0)
  expect(withoutSmall(creatures), 'run npm run pictures').toEqual([])
})

it('has a small copy of every story cover for the shelf', () => {
  const covers = readdirSync('content/stories').map((file) => `src/activities/story/pictures/${file.replace('.json', '')}-1.webp`).filter((file) => existsSync(file))
  expect(covers.length).toBeGreaterThan(0)
  expect(withoutSmall(covers), 'run npm run pictures').toEqual([])
})
