import { expect, it } from 'vitest'
import { pieceNamed } from '../activities/pieces/pieces'
import { allPatterns } from '../content/patterns'
import { signFor } from './layout'

const signs = allPatterns.flatMap(({ id, clearing, label, example, signPicture }) => (signPicture === undefined ? [] : [{ id, clearing, label, example: example.text, picture: signPicture }]))

/** The picture that lesson 3 calls a shop is a store to an American child too. */
const ALSO_CALLED: Record<string, string> = { store: 'shop' }

it.each(signs.map((sign) => [sign.id, sign] as const))('the sign for %s shows the word the voice says', (_id, { example, picture }) => {
  expect(pieceNamed(picture), picture).toBeDefined()
  // A cut-out can have a color or a size in its name: *red-ball*.
  expect(picture.split('-')).toContain(ALSO_CALLED[example] ?? example)
})

// A flag once stood beside "fr cl", which points a child who can't read the letters yet to the wrong sound.
it.each(signs.map(({ label, example }) => [label, example]))('the word for "%s" is spelled with its letters: %s', (label, example) => {
  // The sign says *my*, but the lesson is a y at the end of any word, such as *fly*.
  const spellings = label.replace(' or ', ' ').split(' ').map((part) => new RegExp(part === 'my' ? 'y$' : part.startsWith('-') ? `${part.slice(1)}$` : part.replace('_', '.')))
  expect(spellings.some((spelling) => spelling.test(example))).toBe(true)
})

it('shows letters alone only where the owner knows that no picture fits', () => {
  expect(allPatterns.filter(({ signPicture }) => signPicture === undefined).map(({ id }) => id).sort()).toEqual(['a_start', 'aw', 'ed_end', 'ing_end', 'joined', 'old', 'open', 'tch'])
})

// A kid is a baby goat, but the picture of one so far is a child.
it('shows no person, nothing royal, and no gown or dress', () => {
  const unwanted = /^(kid|man|girl|boy|she|he|cook|lady|clown|cowboy|kings?|queens?|princes?|princess(es)?|crowns?|castles?|gowns?|dress(es)?)$/
  expect(signs.filter(({ example, picture }) => [example, ...picture.split('-')].some((word) => unwanted.test(word)))).toEqual([])
})

it('never shows one picture twice in a clearing', () => {
  const shown = signs.map(({ clearing, picture }) => `${clearing}: ${picture}`)
  expect(shown.filter((sign, i) => shown.indexOf(sign) !== i)).toEqual([])
})

/** Long names the owner chose. Each was looked at on a phone at this size. */
const SMALLER: Record<string, number> = { 'ew ue ui': 0.63, 'old ild ind': 0.67, 'ore oar': 0.67, 'er ir ur': 0.69 }

it.each(allPatterns.map(({ label, signPicture }) => [label, signPicture] as const))('the sign "%s" is big enough to read', (label, picture) => {
  expect(signFor(label, picture !== undefined).scale).toBeGreaterThanOrEqual(SMALLER[label] ?? 0.75)
})
