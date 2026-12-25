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
