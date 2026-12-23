import { expect, it } from 'vitest'
import { allPatterns } from '../../content/patterns'
import { CHECK_QUESTIONS } from '../../record'
import { checkQuestions } from './questions'

it.each(allPatterns.map((p) => [p.id, p] as const))('asks a full check on %s, with new words next time', (_, pattern) => {
  const [first, second] = [0, 1].map((round) => checkQuestions(pattern, round))
  for (const questions of [first!, second!, checkQuestions(pattern, 7)]) {
    expect(questions).toHaveLength(CHECK_QUESTIONS)
    expect(new Set(questions.map((q) => JSON.stringify(q))).size).toBe(CHECK_QUESTIONS)
  }
  // Two rounds take four pairs, so a pattern with three has to ask one again.
  const repeats = second!.filter((question) => first!.some((q) => JSON.stringify(q) === JSON.stringify(question)))
  expect(repeats).toHaveLength(Math.max(0, 4 - pattern.pairs.length))
})
