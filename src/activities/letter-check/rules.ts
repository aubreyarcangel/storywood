import type { LetterChoice } from '../../content/letters'

/** After this many misses the check ends, so a child who knows no letters is done in about four questions. */
export const MISSES_TO_STOP = 3
/**
 * Nothing counts as known until this many are right. One tap in four is right by luck, and what is found is never taken back. With
 * this, about one child in sixty who knows no letters skips a lesson, and without it one in sixteen.
 */
export const RIGHT_TO_COUNT = 4
/** One slip is forgiven. A child who knows all eight letters gets every one right only about half the time. */
const SLIPS_FORGIVEN = 1

export interface LetterCheckStep {
  /** The question to ask next, or none when the check is over. */
  ask?: LetterChoice
  /** The letters the child knows. None is ever taken back. */
  found: readonly string[]
  /** The child knows the letters, so words come next. */
  readyForWords: boolean
}

/** What the letter check does next, from every answer so far, in order. */
export function nextInLetterCheck(questions: readonly LetterChoice[], answers: readonly ('right' | 'missed')[]): LetterCheckStep {
  const right = questions.filter((_, i) => answers[i] === 'right').map(({ letter }) => letter)
  const misses = answers.length - right.length
  const over = misses >= MISSES_TO_STOP || answers.length >= questions.length
  const ask = over ? undefined : questions[answers.length]
  return {
    ...(ask && { ask }),
    found: right.length >= RIGHT_TO_COUNT ? right : [],
    readyForWords: answers.length >= questions.length && misses <= SLIPS_FORGIVEN,
  }
}
