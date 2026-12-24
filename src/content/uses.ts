import type { Word } from './types'
import { graphemesOf } from './word'

/** Which spellings are a pattern's own. One written `f r` is a run of two, such as the start of *frog*. */
export interface Spellings {
  graphemes: readonly string[]
  /** For a pattern that is only ever at one end of a word. The end comes before an added ending: the mp of *jumped*. */
  where?: 'start' | 'end'
  /** For the pattern that joins two words, as in *sunset*. Its part of a word is the second one. */
  joinsWords?: true
}

/** Which parts of the word are one of these spellings, as places in its `parts`. With `sounds`, only those that make one of them. */
export function partsSpelled(word: Word, { graphemes, where, joinsWords }: Spellings, sounds?: readonly string[]): number[] {
  const parts = graphemesOf(word)
  const second = word.secondWordAt
  if (joinsWords) return second === undefined ? [] : parts.flatMap((_, i) => (i >= second ? [i] : []))
  // Each half of *starfish* starts and ends like a word of its own, and no run crosses from one to the other.
  if (second !== undefined) {
    const half = (from: number, to?: number) => partsSpelled({ text: word.text, parts: word.parts.slice(from, to) }, { graphemes, ...(where && { where }) }, sounds).map((i) => i + from)
    return [...half(0, second), ...half(second)]
  }
  const found = new Set<number>()
  const added = word.parts.findIndex((part) => part.ending)
  for (const run of graphemes.map((grapheme) => grapheme.split(' '))) {
    const end = added < 0 || run[0]!.startsWith('+') ? parts.length : added
    for (let from = 0; from + run.length <= parts.length; from++) {
      if (where === 'start' && from > 0) break
      if (where === 'end' && from + run.length !== end) continue
      if (run.every((grapheme, i) => parts[from + i] === grapheme && (!sounds || sounds.includes(word.parts[from + i]!.sound)))) run.forEach((_, i) => found.add(from + i))
    }
  }
  return [...found].sort((a, b) => a - b)
}

/** What a pattern teaches: some spellings and the sounds they make in it. */
export interface Teaches {
  spellings: Spellings
  sounds: readonly string[]
}

/** The same, but only where they make the pattern's sound: the ow of *cow*, not of *snow*. All of a run must: the ind of *kind*, not of *wind*. */
export const partsTaught = (word: Word, { spellings, sounds }: Teaches): number[] => partsSpelled(word, spellings, sounds)
