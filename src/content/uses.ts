import type { Word } from './types'
import { graphemesOf } from './word'

/** Which spellings are a pattern's own. One written `f r` is a run of two, such as the start of *frog*. */
export interface Spellings {
  graphemes: readonly string[]
  /** For a pattern that is only ever at one end of a word. The end comes before an added ending: the mp of *jumped*. */
  where?: 'start' | 'end'
}

/** Which parts of the word are one of these spellings, as places in its `parts`. */
export function partsSpelled(word: Word, { graphemes, where }: Spellings): number[] {
  const parts = graphemesOf(word)
  const found = new Set<number>()
  const added = word.parts.findIndex((part) => part.ending)
  for (const run of graphemes.map((grapheme) => grapheme.split(' '))) {
    const end = added < 0 || run[0]!.startsWith('+') ? parts.length : added
    for (let from = 0; from + run.length <= parts.length; from++) {
      if (where === 'start' && from > 0) break
      if (where === 'end' && from + run.length !== end) continue
      if (run.every((grapheme, i) => parts[from + i] === grapheme)) run.forEach((_, i) => found.add(from + i))
    }
  }
  return [...found].sort((a, b) => a - b)
}

/** What a pattern teaches: some spellings and the sounds they make in it. */
export interface Teaches {
  spellings: Spellings
  sounds: readonly string[]
}

/** The same, but only where they make the pattern's sound: the ow of *cow*, not of *snow*. */
export const partsTaught = (word: Word, { spellings, sounds }: Teaches): number[] =>
  partsSpelled(word, spellings).filter((part) => sounds.includes(word.parts[part]!.sound))
