import trickyFile from '../../content/tricky-words.json'
import plain from '../../content/words.json'
import { patternFiles } from './pattern-files'
import type { PatternId, Word } from './types'
import { partsTaught, type Spellings } from './uses'
import { word } from './word'

export interface TrickyWord {
  word: Word
  /** What the voice says about the letters that do not say what they usually say. */
  line: string
  /** The places of those letters in the word. */
  oddAt: readonly number[]
}

const allWords: Readonly<Record<string, Word>> = {
  ...Object.fromEntries(Object.entries(plain).map(([text, parts]) => [text, word(parts)])),
  ...Object.fromEntries(trickyFile.words.map((tricky) => [tricky.word, word(tricky.parts)])),
}

/** Every word written out with its spellings, tricky ones too. */
export const everyWord: readonly Word[] = Object.values(allWords)

/** The word with its spellings, so it can be sounded out. Throws for a word nobody has written the spellings of. */
export function spelled(text: string): Word {
  const found = Object.hasOwn(allWords, text) ? allWords[text] : undefined
  if (!found) throw new Error(`"${text}" has no spellings in content/`)
  return found
}

/** A word with these letters and these sounds, if there is one. */
export function spelledSame(text: string, sounds: readonly string[]): Word | undefined {
  const found = Object.hasOwn(allWords, text) ? allWords[text] : undefined
  return found?.parts.map(({ sound }) => sound).join() === sounds.join() ? found : undefined
}

/** The same for a word in a sentence, which may have a capital only because it comes first. */
export const spelledInSentence = (text: string): Word => spelled(Object.hasOwn(allWords, text) ? text : text.toLowerCase())

export function trickyWord(text: string): TrickyWord {
  const entry = trickyFile.words.find((tricky) => tricky.word === text)
  if (!entry) throw new Error(`"${text}" is not in content/tricky-words.json`)
  return { word: spelled(text), line: entry.line, oddAt: oddPlaces(text, entry.odd) }
}

/** Every tricky word written so far. */
export const allTrickyWords: readonly TrickyWord[] = trickyFile.words.map(({ word }) => trickyWord(word))

/** Where the letters that do not say what they usually say are in the word. */
export function oddPlaces(text: string, odds: readonly string[]): number[] {
  const places: number[] = []
  for (const odd of odds) {
    const from = text.indexOf(odd, (places.at(-1) ?? -1) + 1)
    if (from < 0) throw new Error(`"${text}" does not have "${odd}" there`)
    for (let i = 0; i < odd.length; i++) places.push(from + i)
  }
  return places
}

/** The `order` of the last of the first 82 lessons. Lesson 2 has four more beside it, 2a to 2d, so it is not 82. */
const LAST_OF_FIRST = 78
/**
 * Words that sentences, sheets and stories of the first 82 lessons already had. They are read there without the later lessons on their spelling, such as
 * the one on three beats for *elephant*, so nothing waits for those because of them.
 */
const BEFORE_THEIR_LESSON: ReadonlySet<string> = new Set([
  'almost', 'alphabet', 'chameleon', 'character', 'color', 'colorful', 'disagree', 'disappear', 'elephant', 'elephants', 'enough', 'fluffiness',
  'funnier', 'funniest', 'give', 'granddaughter', 'happier', 'happiest', 'happiness', 'kangaroo', 'koala', 'listening', 'mechanic', 'octopus',
  'quietly', 'reopen', 'reuse', 'roll', 'rolled', 'rough', 'sillier', 'silliest', 'silliness', 'sleepily', 'sleepiness', 'sleeveless', 'spread',
  'stomach', 'sunnier', 'thread', 'tough', 'umbrella', 'unroll', 'unrolled',
])

/** The `order` of the last lesson before the set that starts with the u of *bush*. */
const LAST_BEFORE_BUSH = 90
/** The same for the lessons after that one: *puppies* was read long before the i of *pizza*. */
const BEFORE_BUSH: ReadonlySet<string> = new Set([
  'babies', 'bunnies', 'candies', 'chef', 'cities', 'early', 'fluffier', 'fluffiness', 'full', 'funnier', 'funniest', 'guitar', 'happier', 'happiest',
  'happiness', 'heard', 'leaves', 'lollipop', 'luckiest', 'machine', 'parties', 'pennies', 'piano', 'ponies', 'pull', 'puppies', 'push', 'put',
  'radio', 'rhymes', 'sillier', 'silliest', 'silliness', 'sleepiness', 'sugar', 'sunnier', 'themselves', 'these',
])

/** The `order` of the last lesson before the set on word parts. Many words only look as if they have one, such as *in*, *uncle*, *for* and the en of *shipment*, so only a lesson's own words count for it. */
const LAST_BEFORE_WORD_PARTS = 102
/** Words of these lessons that stories and sentences already had. */
const BEFORE_WORD_PARTS: ReadonlySet<string> = new Set(['actor', 'bicycle', 'bicycles', 'comic', 'conductor', 'music', 'plastic', 'preschool', 'sailor', 'tricycle'])

/** Words that start like *unlock* or *dislike*, with nothing added in front. */
const ONLY_LOOKS_LIKE_UN: ReadonlySet<string> = new Set(['under', 'dish', 'dishes', 'disk'])

/**
 * The patterns a child uses to read this word. A word that is only ever tricky has none. *In* and *on* are tricky just
 * until short vowels are taught, so `words.json` lists them too. A pattern about choosing a spelling, such as c or k, is not
 * needed to read, so no word counts for it.
 *
 * A pattern such as *short-i* is part of a later one, *short-vowels*. Only its own sentences count its words for it, so pass the
 * pattern a sentence belongs to as `home`. Everywhere else the later pattern stands for all its parts.
 *
 * A child who knows er from *her* can read the er of *tiger* before the lesson about er, ar and or at the end of a word. So
 * that later lesson does not count where *er* already taught the letters.
 */
export function patternsIn(text: string, home?: PatternId): PatternId[] {
  if (!Object.hasOwn(plain, text)) return []
  const found = spelled(text)
  const whole = wholeOf(patternFiles.find(({ id }) => id === home))
  const counts = (pattern: (typeof patternFiles)[number]) => !(pattern.id === 'un' && ONLY_LOOKS_LIKE_UN.has(text)) && !(pattern.id === 's_end' && text.endsWith('ous')) && (whole ? pattern.id !== whole : !wholeOf(pattern))
  const all = patternFiles
    .filter((pattern) => !('choosesSpelling' in pattern) && counts(pattern))
    .filter(({ id, order }) => id === home || order <= LAST_OF_FIRST || !BEFORE_THEIR_LESSON.has(text))
    .filter(({ id, order }) => id === home || order <= LAST_BEFORE_BUSH || !BEFORE_BUSH.has(text))
    .filter(({ id, order, words }) => order <= LAST_BEFORE_WORD_PARTS || ((words as readonly string[]).includes(text) && (id === home || !BEFORE_WORD_PARTS.has(text))))
    .map((pattern) => ({ pattern, at: partsTaught(found, { spellings: pattern as Spellings, sounds: pattern.sounds }) }))
    .filter(({ at }) => at.length > 0)
  const taughtBy = (id: PatternId) => all.find(({ pattern }) => pattern.id === id)?.at ?? []
  return all.filter(({ pattern, at }) => !(pattern.id === 'er_end' && at.every((place) => taughtBy('er').includes(place)))).map(({ pattern }) => pattern.id)
}

const wholeOf = (pattern: object | undefined) => (pattern && 'partOf' in pattern ? pattern.partOf : undefined)
