import written from '../../content/build-sentences.json'
import { isShown } from './optional'
import { allPieces } from './pieces'
import type { Sentence } from './types'

/** What the voice says while a child builds a sentence. */
export const buildLines = written.says

/** Until the owner has approved it, the live site only has sentences to read. */
export const canBuild = isShown('build-sentences.json')

const others: Readonly<Record<string, readonly string[]>> = written.otherOrders

/** Whether someone has looked for other right orders of this sentence. They are kept by its text, so that a new wording is looked at again. */
export const ordersLookedFor = ({ text }: Sentence): boolean => Object.hasOwn(others, text)

/** Every other order of the sentence that is good English and true of its picture. */
export function otherOrders(sentence: Sentence): readonly Sentence[] {
  const wordFor = (shown: string) => sentence.words.find(({ text }) => text.toLowerCase() === shown.replace(/[.,!?]/g, '').toLowerCase())!
  return (others[sentence.text] ?? []).map((text) => ({ ...sentence, text, words: text.split(' ').map(wordFor) }))
}

/** The sentence as it is written, and then its other orders. */
export const rightOrders = (sentence: Sentence): readonly Sentence[] => [sentence, ...otherOrders(sentence)]

/** Words that could go somewhere else in a sentence and still fit, or make it unkind. */
export const notBuiltWith: ReadonlySet<string> = new Set(written.notWith)

/** Words that could be just as true of something else in the picture: *the pie is on the wooden bench*, *the machine makes plain bubbles*. */
export const describesOthers: ReadonlySet<string> = new Set(written.describesOthers)

const heavy: ReadonlySet<string> = new Set(written.heavy)
/** Whether it would be unkind to put this on top of an animal. */
export const isHeavy = (text: string): boolean => heavy.has(text)

const living = new Set([
  ...allPieces.who.filter(({ kind }) => kind !== 'thing').flatMap(({ word: { text } }) => [text, `${text}s`, `${text}es`]),
  ...written.alsoLiving,
])
/** Whether the word is an animal, one or many. */
export const isLiving = (text: string): boolean => living.has(text)
