/**
 * The shape of everything a child can read, see or hear.
 *
 * Content is fixed data that a person can read in one sitting. The app never makes up a word, a wrong answer or a
 * sentence while it runs.
 */
import type { SoundId } from './sounds'

/** Only approved content reaches the site children use. The owner approves it by reading it. */
export type Approval = 'draft' | 'approved'

/** One spelling and the sound it makes. `at` holds its letters' places in the word: magic e in *hope* is [1, 3]. */
export interface WordPart {
  sound: SoundId
  at: readonly number[]
}

export interface Word {
  text: string
  parts: readonly WordPart[]
}

export type PatternId = string
export type SentenceId = string
export type StoryId = string

/** A family of patterns shares a clearing in the wood. */
export const CLEARINGS = ['short-vowels', 'two-letters-one-sound', 'magic-e', 'gliding-vowels'] as const
export type ClearingId = (typeof CLEARINGS)[number]

export interface Pattern {
  id: PatternId
  approval: Approval
  clearing: ClearingId
  /** What a child sees on the way in, such as "a" or "sh". */
  label: string
  /** What the voice calls it. */
  spokenName: string
  /** The word that stands for the pattern, such as *cat*. */
  example: Word
  /** The sounds that belong to this pattern. Their letters light up. */
  sounds: readonly SoundId[]
  lesson: Lesson
  /** Two words that differ only by the pattern. The voice asks for either. */
  pairs: readonly Pair[]
  chains: readonly Chain[]
  /** Words to spell, with their tiles in the order they are laid out. */
  spelling: readonly SpellingWord[]
  /** The sentence that ends the activity. */
  sentence: SentenceId
}

export interface Lesson {
  /** What the voice teaches. */
  lines: readonly string[]
  /** Words that show the pattern, for the child to tap and hear. */
  words: readonly Word[]
}

export interface Pair {
  word: Word
  other: Word
}

/** Words that change by one spelling at a time: *hop, hope, rope*. */
export interface Chain {
  start: Word
  steps: readonly ChainStep[]
}

export interface ChainStep {
  word: Word
  /** The wrong tile offered beside the right one, or null when a letter is taken away. */
  decoy: string | null
}

export interface SpellingWord {
  word: Word
  /** Every letter of the word and at least one more, in a fixed order, so no tray spells something unwanted. */
  tiles: readonly string[]
}

/** The sentence activity may add to this. `words` is what the child reads, in order, without punctuation. */
export interface Sentence {
  id: SentenceId
  approval: Approval
  /** The pattern this sentence practices. */
  pattern: PatternId
  /** Every pattern a child must have met before it is ready. */
  needs: readonly PatternId[]
  text: string
  words: readonly Word[]
  /** The common words in it that a child cannot sound out yet. */
  trickyWords: readonly TrickyWord[]
}

export interface TrickyWord {
  text: string
  /** The letters that do not make their usual sounds. */
  odd: readonly string[]
  /** What the voice says about them. */
  line: string
}
