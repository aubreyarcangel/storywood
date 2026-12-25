import type { Pattern, Word } from '../../content/types'
import type { Shuffle } from '../shuffle'

/** Two words on screen. The voice asks for one of them. */
export interface PairItem {
  shown: readonly [Word, Word]
  asked: Word
  /** The pattern's own word, whichever is asked. It names the pair. */
  pair: Word
  /** What the letters of the other word do, for a child who taps it. */
  why?: string | undefined
}

/** Asks for either word of each pair, so the pattern's own word is not always the answer. */
export const askPairs = ({ pairs, teaching }: Pick<Pattern, 'pairs' | 'teaching'>, shuffle: Shuffle, count = pairs.length): PairItem[] =>
  shuffle(pairs)
    .slice(0, count)
    .map(({ word, other }) => {
      const [first, second] = shuffle([word, other]) as [Word, Word]
      const [asked, unasked] = shuffle([word, other]) as [Word, Word]
      return { shown: [first, second], asked, pair: word, why: teaching?.why[unasked.text] }
    })
