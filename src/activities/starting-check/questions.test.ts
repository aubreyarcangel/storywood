import { expect, it } from 'vitest'
import { allPatterns } from '../../content/patterns'
import { MOST_ABOUT_ONE_PATTERN } from '../../record'
import { startingQuestion } from './questions'

const questionsOn = (pattern: (typeof allPatterns)[number]) =>
  Array.from({ length: MOST_ABOUT_ONE_PATTERN }, (_, number) => startingQuestion(pattern, number))

it.each(allPatterns.map((p) => [p.id, p] as const))('asks fair questions on %s', (_, pattern) => {
  const questions = questionsOn(pattern)
  for (const { word, choices } of questions) {
    expect(new Set(choices.map((c) => c.text)).size).toBe(4)
    expect(choices).toContain(word)
  }
  expect(new Set(questions.map((q) => q.choices.indexOf(q.word))).size).toBe(questions.length)
})

it('never asks for the same word twice', () => {
  const asked = allPatterns.flatMap((pattern) => questionsOn(pattern).map(({ word }) => word.text))
  expect(asked.filter((word, i) => asked.indexOf(word) !== i)).toEqual([])
})
