import { expect, it } from 'vitest'
import { pieceNamed } from '../activities/pieces/pieces'
import { allPatterns } from '../content/patterns'
import { signWithPicture, WIDEST_SIGN } from './layout'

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

it.each(signs.map(({ label }) => label))('"%s" fits beside its picture and stays easy to read', (label) => {
  const { width, scale } = signWithPicture(label)
  expect(width).toBeLessThanOrEqual(WIDEST_SIGN)
  // *ore oar* is the smallest, at 0.68, looked at on a phone. Its clearing has few nests, so they are drawn larger.
  expect(scale).toBeGreaterThanOrEqual(0.67)
})
