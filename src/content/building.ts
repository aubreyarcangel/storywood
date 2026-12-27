import written from '../../content/build-sentences.json'
import { isShown } from './optional'
import { allPieces } from './pieces'
import type { Sentence, SentenceId } from './types'

/** What the voice says while a child builds a sentence. */
export const buildLines = written.says

/** Until the owner has approved it, the live site only has sentences to read. */
export const canBuild = isShown('build-sentences.json')

/** Whether someone has looked for other right orders of this sentence, even if there are none. */
export const hasOtherOrders = (id: SentenceId): boolean => Object.hasOwn(written.alsoRight, id)

/** The sentence as it is written, and then every other order that is good English and true of its picture. */
export function rightOrders(sentence: Sentence): readonly [Sentence, ...Sentence[]] {
  const others: readonly string[] = (written.alsoRight as Readonly<Record<SentenceId, readonly string[]>>)[sentence.id] ?? []
  const wordFor = (shown: string) => sentence.words.find(({ text }) => text.toLowerCase() === shown.replace(/[.,!?]/g, '').toLowerCase())!
  return [sentence, ...others.map((text) => ({ ...sentence, text, words: text.split(' ').map(wordFor) }))]
}

/** Words that could go somewhere else in a sentence and still fit, or make it unkind. */
export const notBuiltWith: ReadonlySet<string> = new Set(written.notWith)

const heavy: ReadonlySet<string> = new Set(written.heavy)
/** Whether it would be unkind to put this on top of an animal. */
export const isHeavy = (text: string): boolean => heavy.has(text)

const living = new Set(
  allPieces.who.filter(({ kind }) => kind !== 'thing').flatMap(({ word: { text } }) => [text, `${text}s`, `${text}es`]),
)
/** Whether the word is an animal, one or many. */
export const isLiving = (text: string): boolean => living.has(text)
