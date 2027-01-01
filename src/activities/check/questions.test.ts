import { expect, it } from 'vitest'
import { allPatterns } from '../../content/patterns'
import { CHECK_QUESTIONS } from '../../record'
import { checkQuestions } from './questions'

/** The owner chose three words to spell here, not four (2026-12-24), so the second check spells one of them again. */
const SPELLS_ONE_AGAIN = ['ness']

it.each(allPatterns.map((p) => [p.id, p] as const))('asks a full check on %s, with new words next time', (id, pattern) => {
  const [first, second] = [0, 1].map((round) => checkQuestions(pattern, round))
  for (const questions of [first!, second!, checkQuestions(pattern, 7)]) {
    expect(questions).toHaveLength(CHECK_QUESTIONS)
    expect(new Set(questions.map((q) => JSON.stringify(q))).size).toBe(CHECK_QUESTIONS)
  }
  const again = second!.filter((question) => first!.some((old) => JSON.stringify(old) === JSON.stringify(question)))
  expect(again.map(({ kind }) => kind)).toEqual(SPELLS_ONE_AGAIN.includes(id) ? ['spelling'] : [])
})

// With only words that double their letter, the letter would always be right.
it('asks for one word that changes and one that does not, in every check', () => {
  const doubling = allPatterns.find(({ id }) => id === 'dbl')!
  const rounds = Array.from({ length: 20 }, (_, round) => checkQuestions(doubling, round).flatMap((question) => (question.kind === 'two moves' ? [question.move] : [])))
  for (const [round, moves] of rounds.entries()) expect(moves.map(({ changes }) => changes)).toEqual(round % 2 === 0 ? [true, false] : [false, true])
  // Every word has its turn.
  expect(new Set(rounds.flat()).size).toBe(doubling.twoMoves!.words.length)
})
