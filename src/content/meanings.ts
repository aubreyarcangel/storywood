import written from '../../content/word-meanings.json'
import { isShown } from './optional'
import { spelled, type TrickyWord } from './spellings'
import type { Sentence } from './types'

/** A word shown by itself before the first sentence that has it: a tricky word, or an explained word. */
export interface WordToShow extends TrickyWord {
  /** The picture piece that shows what it means. */
  picture?: string
}

const shown = isShown('word-meanings.json') ? written.words : []
/** The words a child is shown with a picture of what they mean. */
export const explained: readonly WordToShow[] = shown.map(({ word, line, picture }) => ({ word: spelled(word), line, oddAt: [], picture }))

/**
 * What to show a child before this sentence, the first time. Each is recorded as a tricky word is once it is taught. A word with
 * a meaning to explain never comes back for practice, because `tricky-word-practice.json` has no entry for it.
 */
export const wordsToShow = (sentence: Sentence): readonly WordToShow[] => [
  ...explained.filter(({ word }) => sentence.words.some(({ text }) => text.toLowerCase() === word.text)),
  ...sentence.trickyWords,
]
