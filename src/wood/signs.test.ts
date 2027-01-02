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

/** Letters that make a word-like label, and are not a word. */
const NOT_WORDS = ['augh', 'eigh']

// A sign once said *earth* while the voice said "as in earth" and then *pearl*, so a child who can't read it yet heard two words for one sign.
it('says the word on its sign, where the sign is a word', () => {
  const words = allPatterns.filter(({ label }) => /^[a-z]{4,}$/.test(label) && !NOT_WORDS.includes(label))
  expect(words.filter(({ label, example }) => label !== example.text).map(({ id }) => id)).toEqual([])
})

const LETTERS_ALONE = [
  'a_start', 'aw', 'ed_end', 'ing_end', 'joined', 'old', 'open', 'tch', 'le', 'dbl', 'drop_e', 'er_est', 'y_to_i', 'er_end', 'er_who', 'kn', 'wr',
  'nt', 'mark', 'augh', 'un', 're', 'ful', 'ly', 'ness', 'tion',
  'e_e', 'ci_ti', 'y_i', 'same',
  'own', 'o_u', 'our_or', 'ost', 'beats', 'el_al', 'ture', 'sion',
  'pre', 'mis', 'over_under', 'non', 'ment', 'or_ist', 'able', 'in_im', 'uni_bi_tri', 'ic', 'ous',
]

it('shows letters alone only where the owner knows that no picture fits', () => {
  expect(allPatterns.filter(({ signPicture }) => signPicture === undefined).map(({ id }) => id).sort()).toEqual([...LETTERS_ALONE].sort())
})

// A kid is a baby goat, so its sign would look like the goat's.
it('shows no person, nothing royal, and no gown or dress', () => {
  const unwanted = /^(kid|man|girl|boy|she|he|cook|lady|clown|cowboy|kings?|queens?|princes?|princess(es)?|crowns?|castles?|gowns?|dress(es)?)$/
  expect(signs.filter(({ example, picture }) => [example, ...picture.split('-')].some((word) => unwanted.test(word)))).toEqual([])
})

it('never shows one picture twice in a clearing', () => {
  const shown = signs.map(({ clearing, picture }) => `${clearing}: ${picture}`)
  expect(shown.filter((sign, i) => shown.indexOf(sign) !== i)).toEqual([])
})

/** Long names the owner chose, and *leaves*, which has a picture beside it. Each was looked at on a phone at this size. */
const SMALLER: Record<string, number> = { 'ew ue ui': 0.63, 'ear eer': 0.67, 'wa wor': 0.7, 'air are': 0.71, 'old ild ind': 0.67, 'ore oar': 0.67, 'er ir ur': 0.69, 'four door': 0.7, 'ost oll olt': 0.69, '-sion -sure': 0.61, '-able -ible': 0.64, 'over- under-': 0.72, 'uni- bi- tri-': 0.72, leaves: 0.73 }

it.each(allPatterns.map(({ label, signPicture }) => [label, signPicture] as const))('the sign "%s" is big enough to read', (label, picture) => {
  expect(signFor(label, picture !== undefined).scale).toBeGreaterThanOrEqual(SMALLER[label] ?? 0.75)
})
