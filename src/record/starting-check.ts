import type { Catalog, PatternId } from './catalog'
import type { Answer } from './record'

/** Two right answers find a pattern and two misses do not, so a pattern takes two or three questions. */
const ANSWERS_TO_DECIDE = 2
/** The check ends at the second pattern the child does not have, so a beginner is done after four questions. */
const PATTERNS_NOT_FOUND_TO_STOP = 2
/** Sound that fails this often on one pattern ends the check there instead of asking for ever. */
const UNHEARD_TO_STOP = 3

export interface StartingCheckAnswer {
  pattern: PatternId
  answer: Answer
}

export type StartingCheckStep =
  /** Ask a question on this pattern. `question` counts from 0 within the pattern, so each can be a different one. */
  | { done: false; ask: PatternId; question: number; found: PatternId[] }
  | { done: true; found: PatternId[] }

/**
 * What the starting check does next, and what it has found so far. A child who leaves early keeps that. It is worked out
 * from every first answer so far, in order.
 */
export function nextInStartingCheck(catalog: Catalog, answers: readonly StartingCheckAnswer[]): StartingCheckStep {
  const found: PatternId[] = []
  let notFound = 0
  for (const { id } of catalog.patterns) {
    const mine = answers.filter((a) => a.pattern === id)
    const count = (answer: Answer) => mine.filter((a) => a.answer === answer).length
    if (count('right') >= ANSWERS_TO_DECIDE) {
      found.push(id)
    } else if (count('missed') >= ANSWERS_TO_DECIDE) {
      notFound += 1
      if (notFound === PATTERNS_NOT_FOUND_TO_STOP) break
    } else if (count('unheard') >= UNHEARD_TO_STOP) {
      break
    } else {
      return { done: false, ask: id, question: mine.length, found }
    }
  }
  return { done: true, found }
}
