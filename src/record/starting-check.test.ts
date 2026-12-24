import { describe, expect, it } from 'vitest'
import type { Answer } from './record'
import { MOST_ABOUT_ONE_PATTERN, MOST_STARTING_QUESTIONS, nextInStartingCheck, type StartingCheckAnswer } from './starting-check'

const patternsOf = (count: number) => Array.from({ length: count }, (_, i) => `p${i}`)

/** Runs the whole check with a rule for how the child answers. `at` is the pattern's place, from 0. */
function run(count: number, answer: (at: number, question: number, asked: number) => Answer) {
  const catalog = { patterns: patternsOf(count).map((id) => ({ id })), sentences: [], stories: [] }
  const given: StartingCheckAnswer[] = []
  let before: string[] = []
  for (;;) {
    const step = nextInStartingCheck(catalog, given)
    expect(step.found, 'a find is never taken back').toEqual(expect.arrayContaining(before))
    before = step.found
    if (!step.done) expect(step.question).toBeLessThan(MOST_ABOUT_ONE_PATTERN)
    if (step.done) return { found: step.found, asked: given.map(({ pattern }) => Number(pattern.slice(1))) }
    given.push({ pattern: step.ask, answer: answer(Number(step.ask.slice(1)), step.question, given.length) })
  }
}

const knowsFirst = (known: number) => (at: number) => (at < known ? 'right' : 'missed')

describe.each([1, 4, 6, 12, 55])('with %i patterns', (count) => {
  it('finds the place of every child in twelve questions or fewer, and never goes past it', () => {
    for (let known = 0; known <= count; known += 1) {
      const { found, asked } = run(count, knowsFirst(known))
      expect(asked.length).toBeLessThanOrEqual(MOST_STARTING_QUESTIONS)
      expect(found).toEqual(patternsOf(found.length))
      expect(found.length).toBeLessThanOrEqual(known)
      expect(found.length, `knows ${known}`).toBeGreaterThanOrEqual(known - (count > 12 ? 6 : 0))
    }
  })

  it('is short and easy for a beginner', () => {
    const { found, asked } = run(count, () => 'missed')
    expect(found).toEqual([])
    expect(asked.length).toBeLessThanOrEqual(6)
    expect(Math.max(...asked)).toBeLessThanOrEqual(1)
  })
})

it.each([4, 6, 12])('finds all %i patterns for a child who has them all', (count) => {
  expect(run(count, () => 'right').found).toEqual(patternsOf(count))
})

it('forgives a slip on the very first question', () => {
  expect(run(12, (_at, _question, asked) => (asked === 0 ? 'missed' : 'right')).found.length).toBeGreaterThanOrEqual(10)
})

it('finds nothing from one lucky guess', () => {
  expect(run(55, (_at, _question, asked) => (asked === 0 ? 'right' : 'missed')).found).toEqual([])
})

it('looks past one gap and leaves it out', () => {
  const { found } = run(12, (at) => (at === 2 ? 'missed' : 'right'))
  // The questions run out before the end, and what is left is for the lantern to offer.
  expect(found).toEqual(['p0', 'p1', 'p3', 'p4', 'p5'])
})

it('asks again when a question was not heard, and gives up on sound that never plays', () => {
  expect(run(12, (_at, _question, asked) => (asked === 0 ? 'unheard' : 'right')).found).toHaveLength(12)
  expect(run(12, () => 'unheard')).toEqual({ found: [], asked: [0, 0, 0] })
})
