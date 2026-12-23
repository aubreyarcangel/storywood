import { expect, it } from 'vitest'
import type { Answer } from './record'
import { nextInStartingCheck, type StartingCheckAnswer } from './starting-check'
import { catalog } from './test-catalog'

/** Runs the whole check with a rule for how the child answers. */
function run(answer: (pattern: string, question: number) => Answer) {
  const given: StartingCheckAnswer[] = []
  for (;;) {
    const step = nextInStartingCheck(catalog, given)
    if (step.done) return { found: step.found, asked: given.length }
    given.push({ pattern: step.ask, answer: answer(step.ask, step.question) })
  }
}

it('ends after four questions for a beginner', () => {
  expect(run(() => 'missed')).toEqual({ found: [], asked: 4 })
})

it('finds every pattern a strong reader has', () => {
  expect(run(() => 'right')).toEqual({ found: ['short-a', 'short-vowels', 'sh', 'a_e'], asked: 8 })
})

it('forgives one slip in a pattern with a third question', () => {
  expect(run((_, question) => (question === 0 ? 'missed' : 'right')).found).toHaveLength(4)
})

it('looks past one gap, and stops at the second', () => {
  const knows = (...ids: string[]) => run((id) => (ids.includes(id) ? 'right' : 'missed')).found
  expect(knows('short-a', 'sh', 'a_e')).toEqual(['short-a', 'sh', 'a_e'])
  expect(knows('short-a', 'a_e')).toEqual(['short-a'])
})

it('asks again when a question was not heard, and gives up on sound that never plays', () => {
  expect(run((_, question) => (question === 0 ? 'unheard' : 'right')).found).toHaveLength(4)
  expect(run(() => 'unheard')).toEqual({ found: [], asked: 3 })
})
