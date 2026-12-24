import written from '../../content/build-sentences.json'
import { allPieces } from './pieces'

/** What the voice says while a child builds a sentence. */
export const buildLines = written.says

/** Until the owner has approved it, the live site only has sentences to read. */
export const canBuild = __SHOW_DRAFTS__ || written.approval === 'approved'

/** Words that could go somewhere else in a sentence and still fit, or make it unkind. */
export const notBuiltWith: ReadonlySet<string> = new Set(written.notWith)

const living = new Set(
  allPieces.who.filter(({ kind }) => kind !== 'thing').flatMap(({ word: { text } }) => [text, `${text}s`, `${text}es`]),
)
/** Whether the word is a person or an animal, one or many. */
export const isLiving = (text: string): boolean => living.has(text)
