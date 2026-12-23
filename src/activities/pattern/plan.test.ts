import { describe, expect, it } from 'vitest'
import { allPatterns, allSentences } from '../../content/patterns'
import { firstAsking, moveOn, planSteps, type Shuffle } from './plan'
import { isSpelled, nextTile, startSpelling, tryTile } from '../questions/spelling'

const [shortA, shortVowels] = allPatterns as [(typeof allPatterns)[0], (typeof allPatterns)[0]]
const sentence = allSentences.find(({ id }) => id === shortA.sentence)!
const inOrder: Shuffle = (items) => [...items]
const kinds = (input: Partial<Parameters<typeof planSteps>[0]> = {}) =>
  planSteps({ pattern: shortA, warmUpFrom: [], sentence, isTaught: () => false, shuffle: inOrder, ...input }).map(
    (step) => step.kind,
  )

describe('one sitting', () => {
  it('goes lesson, pairs, chains with reading, spelling, then a sentence', () => {
    expect(kinds()).toEqual(['lesson', 'pair', 'chain', 'read', 'chain', 'read', 'spelling', 'tricky', 'sentence'])
  })

  it('starts with a warm-up once another pattern is met', () => {
    expect(kinds({ warmUpFrom: [shortVowels] })[0]).toBe('warm-up')
  })

  it('teaches only the tricky words that are new, and only when a sentence needs them', () => {
    const steps = planSteps({
      pattern: shortA,
      warmUpFrom: [],
      sentence,
      isTaught: (text) => text === 'the',
      shuffle: inOrder,
    })
    const tricky = steps.find((step) => step.kind === 'tricky')
    expect(tricky?.words.map(({ word }) => word.text)).toEqual(sentence.trickyWords.map(({ word }) => word.text).filter((t) => t !== 'the'))
    expect(kinds({ isTaught: () => true })).not.toContain('tricky')
    expect(kinds({ sentence: undefined }).at(-1)).toBe('spelling')
  })
})

it('brings a missed question back once, after the others', () => {
  const start = firstAsking(['cat', 'hat'])
  const afterMiss = moveOn(start, true)
  expect(afterMiss).toEqual([
    { question: 'hat', again: false },
    { question: 'cat', again: true },
  ])
  expect(moveOn(moveOn(afterMiss, false), true)).toEqual([])
})

describe('spelling', () => {
  it('lands only the next right letter', () => {
    let cat = startSpelling('cat', ['t', 'c', 'o', 'a'])
    cat = tryTile(cat, 0)
    expect(cat).toMatchObject({ landed: [], misses: 1 })
    for (const tile of [1, 3, 0]) cat = tryTile(cat, tile)
    expect(cat.landed).toEqual([1, 3, 0])
    expect(isSpelled(cat)).toBe(true)
  })

  it('uses a tile once, even when a letter comes twice', () => {
    let dad = startSpelling('dad', ['d', 'a', 'd', 'i'])
    for (const tile of [2, 1]) dad = tryTile(dad, tile)
    expect(nextTile(dad)).toBe(0)
  })
})
