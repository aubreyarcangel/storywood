import { expect, test } from 'vitest'
import type { Catalog } from '../record'
import { emptyRecord } from '../record'
import { hasLily, lanternSpot } from './lanternSpot'

const patterns = [
  { id: 'short-a', clearing: 'short-vowels' },
  { id: 'sh', clearing: 'two-letters-one-sound' },
] as const
const catalog: Catalog = {
  patterns,
  sentences: [{ id: 'the-ship', home: 'sh', patterns: ['sh'], asks: ['sh'], trickyWords: [] }],
  stories: [],
}

test('a suggested pattern lights its nest', () => {
  expect(lanternSpot({ activity: 'pattern', pattern: 'sh', why: 'learn' }, catalog, patterns)).toEqual({ in: 'two-letters-one-sound', by: 'sh' })
})

test('a suggested sentence lights the pond in the clearing of its pattern', () => {
  expect(lanternSpot({ activity: 'sentence', sentence: 'the-ship', why: 'read' }, catalog, patterns)).toEqual({ in: 'two-letters-one-sound', by: 'pond', pattern: 'sh' })
})

test('a suggested story lights the treehouse', () => {
  expect(lanternSpot({ activity: 'story', story: 'the-cake', why: 'read' }, catalog, patterns)).toEqual({ in: 'treehouse' })
})

test('a suggested mix lights its tiles', () => {
  expect(lanternSpot({ activity: 'mix', why: 'practice' }, catalog, patterns)).toEqual({ in: 'mix' })
})

test('with nothing to suggest there is no lantern', () => {
  expect(lanternSpot(undefined, catalog, patterns)).toBeUndefined()
})

test('a lily opens only where a sentence was read right', () => {
  const read = { ...emptyRecord(), sentences: { 'the-ship': { lastReadOn: '2027-01-02', rightOn: '2027-01-02' } } }
  const missed = { ...emptyRecord(), sentences: { 'the-ship': { lastReadOn: '2027-01-02' } } }
  expect(hasLily(read, catalog, [patterns[1]])).toBe(true)
  expect(hasLily(read, catalog, [patterns[0]])).toBe(false)
  expect(hasLily(missed, catalog, [patterns[1]])).toBe(false)
})
