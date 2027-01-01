/** Which pages a child can write, and how the ones they wrote make books. No screen code. */
import { patterns } from '../../content'
import { allPieces } from '../../content/pieces'
import type { PatternId, SpellingWord, Who } from '../../content/types'
import { writable } from '../../content/writing'
import type { WrittenPage } from '../../record'
import { sillyHalves, type Silly, type SillyRelation } from '../sentence/silly'

/** A page's sentence: "The {who} is {relation} the {place}." */
export type Scene = Required<Silly>

/** Pages in one book. */
export const PAGES_IN_A_BOOK = 4
/** Pictures to pick from, for each question. */
export const CHOICES = 4
/** Fewer than this is not a choice. */
const FEWEST = 2

const animal = (id: string) => allPieces.who.find((one) => one.id === id)
const placeCalled = (id: string) => allPieces.places.find((one) => one.id === id)

/** Every page there can be. */
export const everyScene: readonly Scene[] = writable.animals.flatMap((id) => {
  const who = animal(id)
  if (!who) throw new Error(`"${id}" is not an animal in content/pieces.json`)
  return writable.places.flatMap(({ place: to, relation }): Scene[] => {
    const place = placeCalled(to)
    if (!place || !isRelation(relation)) throw new Error(`"${relation} the ${to}" is not a place in content/pieces.json`)
    return writable.notTogether[id]?.includes(to) ? [] : [{ who, relation, place }]
  })
})

function isRelation(text: string): text is SillyRelation {
  return text === 'in' || text === 'on'
}

export const textOf = (scene: Scene): string => sillyHalves(scene).join(' ')

/** About how wide the sentence is, in the height of its letters, while the longer of its two words is being spelled. */
export const emsOf = (scene: Scene): number =>
  Math.round(textOf(scene).length * 0.55 + Math.max(scene.who.word.text.length, scene.place.word.text.length) * 0.5 + 5)

/** *In* and *on* are short vowels, and tricky words until those are taught. */
const IN_AND_ON = 'short-vowels'

/** The pages whose words are all of patterns the child has met. None at all until there is a real choice. */
export function scenesFor(met: ReadonlySet<PatternId>): readonly Scene[] {
  if (!met.has(IN_AND_ON)) return []
  const readable = everyScene.filter(({ who, place }) => met.has(who.pattern) && met.has(place.pattern))
  const enough = animalsIn(readable).filter((who) => placesFor(readable, who).length >= FEWEST)
  return enough.length >= FEWEST ? readable.filter(({ who }) => enough.includes(who)) : []
}

export const animalsIn = (scenes: readonly Scene[]): readonly Who[] => [...new Set(scenes.map(({ who }) => who))]
export const placesFor = (scenes: readonly Scene[], who: Who): readonly Scene[] => scenes.filter((scene) => scene.who === who)

/** Those not in the book yet come first, so that its pages differ. `inOrder` is already shuffled. */
export function offered<T>(inOrder: readonly T[], isUsed: (one: T) => boolean): readonly T[] {
  return [...inOrder.filter((one) => !isUsed(one)), ...inOrder.filter(isUsed)].slice(0, CHOICES)
}

/** The tiles for a word, from its own lesson if that has them. Every set of tiles in a lesson has been read. */
export function spellingOf({ word, pattern }: Pick<Who, 'word' | 'pattern'>): SpellingWord {
  const own = patterns.find(({ id }) => id === pattern)?.spelling ?? []
  const found = [...own, ...patterns.flatMap(({ spelling }) => spelling)].find((one) => one.word.text === word.text)
  if (!found) throw new Error(`No lesson has tiles for "${word.text}"`)
  return found
}

/** What a saved page shows. Undefined for one that is not on the list, such as a page from a newer app, so that only what the owner has read is ever shown. */
const sceneOf = (page: WrittenPage): Scene | undefined =>
  everyScene.find(({ who, relation, place }) => who.id === page.who && relation === page.relation && place.id === page.place)

export interface PageInBook {
  id: string
  scene: Scene
}

/** The pages this app can show, oldest first, in books of four. The last book is the one being written, and may be full. */
export function booksOf(pages: readonly WrittenPage[]): readonly (readonly PageInBook[])[] {
  const shown = pages.flatMap((page) => {
    const scene = sceneOf(page)
    return scene ? [{ id: page.id, scene }] : []
  })
  return Array.from({ length: Math.ceil(shown.length / PAGES_IN_A_BOOK) }, (_, i) => shown.slice(i * PAGES_IN_A_BOOK, (i + 1) * PAGES_IN_A_BOOK))
}

/** Every page there can be, for the owner to read. */
export function everyPageToWrite(): string {
  const rows = animalsIn(everyScene).map((who) => `- ${placesFor(everyScene, who).map(textOf).join(' ')}`)
  return `# Every page a child can write

The tests write this file from \`writing.json\`. A child picks the animal and the place from pictures, so there is no other sentence.

${rows.join('\n')}
`
}
