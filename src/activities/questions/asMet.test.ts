import { expect, it } from 'vitest'
import { allPatterns } from '../../content/patterns'
import { checkQuestions } from '../check/questions'
import { planSteps } from '../pattern/plan'
import { asMet } from './asMet'

const alikes = allPatterns.find(({ soundAlikes }) => soundAlikes)!
const inOrder = <T,>(items: readonly T[]) => [...items]
const made = (words: readonly string[]) => ({ wordsMade: Object.fromEntries(words.map((word) => [word, 1])) }) as unknown as Parameters<typeof asMet>[1]

// The later checks once asked about *here* and *won* before the child had heard what either means.
it('asks later only about words that sound the same whose meaning the child has heard', () => {
  const steps = planSteps({ pattern: alikes, warmUpFrom: [], sentence: undefined, isTaught: () => true, toMake: alikes.spelling.map(({ word }) => word.text), shuffle: inOrder })
  const met = steps.flatMap((step) => (step.kind === 'lesson' ? (step.meets ?? []) : step.kind === 'meet' ? step.pairs : [])).flat().map(({ word }) => word.text)
  const spelled = steps.flatMap((step) => (step.kind === 'spelling' ? step.words.map(({ word }) => word.text) : []))
  const later = asMet(alikes, made(spelled))
  expect(later.soundAlikes!.pairs.flat().map(({ word }) => word.text)).toEqual(met)
  for (let round = 0; round < 10; round++) {
    const asked = checkQuestions(later, round).flatMap((one) => (one.kind === 'gap' ? one.pair.map(({ word }) => word.text) : one.kind === 'spelling' ? [one.spelling.word.text] : []))
    expect(met).toEqual(expect.arrayContaining(asked))
  }
})

it('leaves every other lesson, and one not begun yet, as it is', () => {
  for (const pattern of allPatterns) expect(asMet(pattern, made([]))).toBe(pattern)
})

// The right answers once went left, right, left, right in every check.
it('puts the right word of a gap on both sides in no order a child could follow', () => {
  const sides = Array.from({ length: 8 }, (_, round) => checkQuestions(alikes, round).flatMap((one) => (one.kind === 'gap' ? [one.pair.indexOf(one.asked)] : [])))
  const asked = new Set(Array.from({ length: 11 }, (_, round) => checkQuestions(alikes, round)).flat().flatMap((one) => (one.kind === 'gap' ? [one.asked.word.text] : [])))
  expect(new Set(sides.flat())).toEqual(new Set([0, 1]))
  expect(asked.size).toBeGreaterThan(alikes.soundAlikes!.pairs.length)
  expect(sides.map(String)).toContain('0,1,0,1')
  expect(sides.map(String)).toContain('1,0,1,0')
})
