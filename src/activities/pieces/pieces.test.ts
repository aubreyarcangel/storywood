import { expect, it } from 'vitest'
import { allPieces } from '../../content/pieces'
import { allSentences } from '../../content/patterns'
import { allStories } from '../../content/stories'
import type { Picture } from '../../content/types'
import { isMade } from '../sentence/ScenePicture'
import { pictureOf } from '../story/pictures'
import { otherNames, pieceFor, pieceNamed, type UsedIn } from './pieces'

/**
 * Pictures that are not made yet, by the name a story uses, or the sentence's whole picture, as *cat in box*. Add a name here when its content is written first, and
 * take it out when the picture is made. A name in neither place is a mistake: a child would see an emoji, and nobody was told.
 */
const NOT_MADE_YET: Readonly<Record<UsedIn, readonly string[]>> = { story: ['jelly-bean', 'seahorse-eggs', 'seahorse-fin', 'seahorse-pouch', 'seahorse-snout', 'seahorse-tail'], sentence: [] }

const tables = Object.entries(otherNames).flatMap(([table, names]) => Object.entries(names).map(([name, picture]) => [table, name, picture] as const))

it.each(tables)('%s: "%s" leads to a picture that is made, "%s"', (_table, _name, picture) => {
  expect(pieceNamed(picture)).toBeDefined()
})

it('writes a name for both only where no picture already has it', () => {
  // Otherwise that picture could never be shown.
  expect(Object.keys(otherNames.both).filter(pieceNamed)).toEqual([])
})

// Drafts too, so a missing picture is noticed when the content is written and not when it goes live.
it('knows every name that a story asks for', () => {
  const names = allStories.flatMap(({ questions }) => questions.flatMap(({ answer, wrong }) => [answer, ...wrong]))
  expect(unmade(names, (name) => pictureOf(name) !== undefined)).toEqual(NOT_MADE_YET.story)
})

it('knows every name that a sentence asks for', () => {
  const nameOf = (picture: Picture) => (picture.kind === 'drawn' ? picture.id : `${picture.who} ${picture.relation} ${picture.place}`)
  const pictures = new Map(allSentences.flatMap(({ picture, wrong }) => [picture, ...wrong.map((each) => each.picture)]).map((picture) => [nameOf(picture), picture]))
  expect(unmade([...pictures.keys()], (name) => isMade(pictures.get(name)!))).toEqual(NOT_MADE_YET.sentence)
  // Someone in a silly sentence stands alone until a place is chosen.
  const alone = allPieces.who.filter(({ silly }) => silly).map(({ id }) => id)
  expect(unmade(alone, (name) => pieceFor(name, 'sentence') !== undefined)).toEqual([])
})

// Written out again here, because another picture that exists would show a child the wrong thing and nothing else would notice.
it.each([
  ['story', { anchor: 'gray-anchor', bread: 'bread-roll', candy: 'purple-candy', flag: 'flag', flags: 'flag', horn: 'gold-horn', ice: 'ice', key: 'red-key', paper: 'drawing-paper', scarf: 'blue-scarf', ship: 'ship', sleigh: 'blue-sleigh', socks: 'sock', tape: 'blue-tape', tractor: 'silver-tractor', trunk: 'photo-of-trunk', violin: 'orange-violin' }],
  ['sentence', { anchor: 'anchor', bunny: 'rabbit', candy: 'candy', flag: 'red-flag', he: 'cat', ice: 'ice-cubes', key: 'key', 'red-rose': 'rose', scarf: 'red-scarf', she: 'dog', ship: 'toy-ship', sleigh: 'sleigh', tractor: 'tractor', trunk: 'trunk' }],
] as const)('keeps what a %s calls by a name that the other uses differently', (usedIn, pictures) => {
  for (const [name, picture] of Object.entries(pictures)) expect(pieceFor(name, usedIn), name).toEqual(pieceNamed(picture))
  expect(Object.keys(pictures)).toEqual(expect.arrayContaining(Object.keys(otherNames[usedIn])))
})

function unmade(names: readonly string[], made: (name: string) => boolean): string[] {
  return [...new Set(names)].filter((name) => !made(name)).sort()
}
