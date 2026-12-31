import { VOWEL_SOUNDS } from './sounds'
import type { Word } from './types'
import { graphemesOf } from './word'

/** Which spellings are a pattern's own. One written `f r` is a run of two, such as the start of *frog*. */
export interface Spellings {
  graphemes: readonly string[]
  /** For a pattern that is only ever at one end of a word. The end comes before an added ending: the mp of *jumped*. */
  where?: 'start' | 'end'
  /** For the pattern that joins two words, as in *sunset*. Its part of a word is the second one. */
  joinsWords?: true
  /** For the patterns about where beats come apart, named after a word that does it. */
  splitsWords?: SplitKind
}

/** Between two consonants as in *rabbit*, beside one as in *tiger* and *camel*, in more than one place as in *banana*, or between two vowels as in *lion*. */
export const SPLIT_KINDS = ['rabbit', 'tiger', 'banana', 'lion'] as const
export type SplitKind = (typeof SPLIT_KINDS)[number]

/** Which parts of the word are one of these spellings, as places in its `parts`. With `sounds`, only those that make one of them. */
export function partsSpelled(word: Word, { graphemes, where, joinsWords, splitsWords }: Spellings, sounds?: readonly string[]): number[] {
  const parts = graphemesOf(word)
  const second = word.secondWordAt
  if (joinsWords) return second === undefined ? [] : parts.flatMap((_, i) => (i >= second ? [i] : []))
  if (splitsWords) return partsAfterSplit(word, splitsWords)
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

/** Spellings that are a beat by themselves and start with a consonant. */
const WHOLE_BEATS: ReadonlySet<string> = new Set(['le', 'tion', 'ssion', 'ture', 'sion', 'sure'])

/** A vowel by itself, or the a and e of *create*. */
const ONE_VOWEL = /^[aeiou](_e)?$/


/** The parts of the last beat, or of every beat but the first for *banana*, or the two vowels of *lion*. A soft first beat, as in *away*, has its own pattern. */
function partsAfterSplit(word: Word, kind: SplitKind): number[] {
  const { parts, beatsAt = [], secondWordAt } = word
  if (kind === 'banana') {
    const starts = [...beatsAt, ...(secondWordAt === undefined ? [] : [secondWordAt])]
    return starts.length > 1 ? parts.flatMap((_, i) => (i >= Math.min(...starts) ? [i] : [])) : []
  }
  if (kind === 'lion') {
    const written = graphemesOf(word)
    return beatsAt.flatMap((at) => (ONE_VOWEL.test(written[at - 1]!) && ONE_VOWEL.test(written[at]!) ? [at - 1, at] : []))
  }
  const at = beatsAt.at(-1)
  if (at === undefined || parts[at - 1]!.sound === 'uh') return []
  // The le of *whistle* and the tion of *action* start with a consonant, though their one sound has a vowel in it.
  const isBetweenTwo = !VOWEL_SOUNDS.has(parts[at - 1]!.sound) && (WHOLE_BEATS.has(graphemesOf(word)[at]!) || !VOWEL_SOUNDS.has(parts[at]!.sound))
  return isBetweenTwo === (kind === 'rabbit') ? parts.flatMap((_, i) => (i >= at ? [i] : [])) : []
}

/** What a pattern teaches: some spellings and the sounds they make in it. */
export interface Teaches {
  spellings: Spellings
  sounds: readonly string[]
}

/** The same, but only where they make the pattern's sound: the ow of *cow*, not of *snow*. All of a run must: the ind of *kind*, not of *wind*. */
export const partsTaught = (word: Word, { spellings, sounds }: Teaches): number[] => partsSpelled(word, spellings, sounds)
