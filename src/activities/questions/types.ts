import type { ChainStep, SoundAlike, SoundAlikePair, SpellingWord, Word } from '../../content/types'
import type { Answer } from '../../record'
import type { TwoMovesFound } from './twoMoves'

/** What a question asks about. */
export type Question =
  | { kind: 'pair'; shown: readonly [Word, Word]; asked: Word; why?: string | undefined }
  | { kind: 'chain'; from: Word; step: ChainStep }
  | ({ kind: 'two moves' } & TwoMovesFound)
  /** A sentence with a gap, and two words that sound the same. */
  | { kind: 'gap'; pair: SoundAlikePair; asked: SoundAlike; hint: string }
  | { kind: 'spelling'; spelling: SpellingWord }

/**
 * What every question takes besides what it asks about. Give each question a new `key`. A question waits until the
 * child has heard it, so it never answers "unheard".
 */
export interface QuestionProps {
  /** The first answer, once. The child still goes on to find the right one. */
  onAnswer?: (answer: Answer) => void
  /** The child got there, however many tries it took. It comes with the tap, before the voice says so. */
  onSolved?: () => void
  /** The right answer has been found and said. */
  onDone: () => void
  /** Goes on without an answer. Give it where having no sound must not stop the child, and it shows only then. */
  onSkip?: () => void
}
