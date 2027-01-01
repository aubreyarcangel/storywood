import { expect, it } from 'vitest'
import { allPatterns } from '../../content/patterns'
import { partsTaught } from '../../content/uses'
import { MOST_ABOUT_ONE_PATTERN } from '../../record'
import { word } from '../../content/word'
import { startingQuestion } from './questions'

/** The check asks which word a child hears, so it passes over words that sound the same. */
const patternsAsked = allPatterns.filter(({ soundAlikes }) => !soundAlikes)

const questionsOn = (pattern: (typeof allPatterns)[number]) =>
  Array.from({ length: MOST_ABOUT_ONE_PATTERN }, (_, number) => startingQuestion(pattern, number))

it.each(patternsAsked.map((p) => [p.id, p] as const))('asks fair questions on %s', (_, pattern) => {
  const questions = questionsOn(pattern)
  for (const { word, choices } of questions) {
    expect(choices.length).toBeGreaterThanOrEqual(3)
    expect(new Set(choices.map((c) => c.text)).size).toBe(choices.length)
    // Two that sound the same, such as *tale* and *tail*, would make a right answer count as a miss.
    expect(new Set(choices.map((c) => c.parts.map((part) => part.sound).join(' '))).size).toBe(choices.length)
    expect(choices).toContain(word)
    expect(partsTaught(word, pattern).length).toBeGreaterThan(0)
  }
  expect(new Set(questions.map((q) => q.choices.indexOf(q.word))).size).toBeGreaterThan(1)
})

it('never asks for the same word twice', () => {
  const asked = patternsAsked.flatMap((pattern) => questionsOn(pattern).map(({ word }) => word.text))
  expect(asked.filter((word, i) => asked.indexOf(word) !== i)).toEqual([])
})

it('asks from the close-sounding sets first, then from the pairs, without repeating a word', () => {
  const shortA = allPatterns.find(({ id }) => id === 'short-a')!
  const sets = [{ word: word('c a t'), others: [word('c u t'), word('c o t')] }]
  const [first, ...rest] = questionsOn({ ...shortA, closeWords: { approval: 'approved', sets } })
  expect(first!.choices.map(({ text }) => text).sort()).toEqual(['cat', 'cot', 'cut'])
  expect(rest.map((question) => question.word.text)).not.toContain('cat')
  expect(rest.every(({ choices }) => choices.length === 4)).toBe(true)
})
