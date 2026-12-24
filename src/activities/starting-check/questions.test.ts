import { expect, it } from 'vitest'
import { allPatterns } from '../../content/patterns'
import { startingQuestion } from './questions'

it.each(allPatterns.map((p) => [p.id, p] as const))('asks fair questions on %s', (_, pattern) => {
  const questions = [0, 1, 2].map((n) => startingQuestion(pattern, n))
  for (const { word, choices } of questions) {
    expect(new Set(choices.map((c) => c.text)).size).toBe(3)
    expect(choices).toContain(word)
  }
  expect(new Set(questions.map((q) => q.word.text)).size).toBe(3)
  expect(new Set(questions.map((q) => q.choices.indexOf(q.word))).size).toBe(3)
})
