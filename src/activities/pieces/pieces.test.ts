import { expect, it } from 'vitest'
import { allPieces } from '../../content/pieces'
import { allSentences } from '../../content/patterns'
import { allStories } from '../../content/stories'
import type { Picture } from '../../content/types'
import { isMade } from '../sentence/ScenePicture'
import { pictureOf } from '../story/pictures'
import { otherNames, pieceFor, pieceNamed, type Where } from './pieces'

/**
 * Pictures that are not made yet, by the name a story uses, or the sentence's whole picture, as *cat in box*. Add a name here when its content is written first, and
 * take it out when the picture is made. A name in neither place is a mistake: a child would see an emoji, and nobody was told.
 */
const NOT_MADE_YET: Readonly<Record<Where, readonly string[]>> = { story: [], sentence: [] }

const tables = Object.entries(otherNames).flatMap(([table, names]) => Object.entries(names).map(([name, picture]) => [table, name, picture] as const))

it.each(tables)('%s: "%s" leads to a picture that is made, "%s"', (_table, _name, picture) => {
  expect(pieceNamed(picture)).toBeDefined()
})

it('writes a name for both only where no picture already has it', () => {
  // Otherwise that picture could never be shown.
  expect(Object.keys(otherNames.both).filter(pieceNamed)).toEqual([])
})

// Drafts too, so a picture is missed when the content is written and not when it goes live.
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

it('keeps the differences between stories and sentences that are on purpose', () => {
  const fileOf = (name: string, where: Where) => pieceFor(name, where)?.file
  expect(fileOf('ship', 'sentence')).toBe(pieceNamed('toy-ship')!.file)
  expect(fileOf('ship', 'story')).toBe(pieceNamed('ship')!.file)
  expect(fileOf('he', 'sentence')).toBe(pieceNamed('cat')!.file)
  expect(fileOf('she', 'sentence')).toBe(pieceNamed('dog')!.file)
})

function unmade(names: readonly string[], made: (name: string) => boolean): string[] {
  return [...new Set(names)].filter((name) => !made(name)).sort()
}
