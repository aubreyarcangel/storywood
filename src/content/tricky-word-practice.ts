import written from '../../content/tricky-word-practice.json'
import { isShown } from './optional'
import { spelled, trickyWord, type TrickyWord } from './spellings'
import type { SpellingWord, Word } from './types'

/** How a tricky word is asked for again on a later day. */
export interface TrickyWordPractice {
  tricky: TrickyWord
  /** Words the child can read by then, to find it beside. */
  others: readonly Word[]
  /** Undefined for a word that another spelling is right for by ear, such as *two*. It is only ever found. */
  spelling: SpellingWord | undefined
}

/** Every one written so far, drafts too. */
export const allTrickyWordPractice: readonly TrickyWordPractice[] = written.words.map(({ word, others, tiles }) => ({
  tricky: trickyWord(word),
  others: others.map(spelled),
  spelling: tiles ? { word: spelled(word), tiles } : undefined,
}))

const shown = isShown('tricky-word-practice.json') ? allTrickyWordPractice : []

/** What a child can see here. A word without one does not come back. */
export const practiceFor = (word: string): TrickyWordPractice | undefined => shown.find(({ tricky }) => tricky.word.text === word)
