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
  // Two new pairs next time takes four pairs to choose from, and a pattern may have only three.
  const repeats = second!.filter((question) => first!.some((before) => JSON.stringify(before) === JSON.stringify(question)))
  expect(repeats.filter(({ kind }) => kind !== 'pair' || pattern.pairs.length >= 4)).toEqual([])
})
