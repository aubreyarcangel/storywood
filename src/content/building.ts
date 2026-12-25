import written from '../../content/build-sentences.json'
import { isShown } from './optional'
import { allPieces } from './pieces'

/** What the voice says while a child builds a sentence. */
export const buildLines = written.says

/** Until the owner has approved it, the live site only has sentences to read. */
export const canBuild = isShown('build-sentences.json')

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
