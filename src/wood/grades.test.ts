import { expect, test } from 'vitest'
import { type Catalog, emptyRecord, suggest } from '../record'
import { catalogShowing, gradesIn, gradesOn, tapGrade } from './grades'

const patterns = [
  { id: 'short-a', grade: 'K' },
  { id: 'a_e', grade: '1' },
  { id: 'ou', grade: '2' },
  { id: 'ck', grade: 'K' },
] as const

test('every grade shows until one is turned off', () => {
  expect(gradesOn(patterns, undefined)).toEqual(['K', '1', '2'])
  expect(tapGrade(patterns, undefined, '2')).toEqual(['K', '1'])
})

test('turning the last one back on is the same as never choosing', () => {
  expect(tapGrade(patterns, ['K', '1'], '2')).toBeUndefined()
})

test('the only grade showing stays on', () => {
  expect(tapGrade(patterns, ['1'], '1')).toBe('last one')
})

test('every grade can be off only while the letters are on', () => {
  expect(tapGrade(patterns, ['1'], '1', true)).toEqual([])
  expect(gradesOn(patterns, [], true)).toEqual([])
  expect(tapGrade(patterns, [], 'K', true)).toEqual(['K'])
  // The reading sheets have no letters, and neither has a child whose letters are off.
  expect(gradesOn(patterns, [])).toEqual(['K', '1', '2'])
  // No choice yet is not the same as no grade.
  expect(gradesOn(patterns, undefined, true)).toEqual(['K', '1', '2'])
})

test('a grade with no patterns has no button, and choosing only it does not empty the wood', () => {
  const kindergarten = patterns.filter(({ grade }) => grade === 'K')
  expect(gradesIn(kindergarten)).toEqual(['K'])
  expect(gradesOn(kindergarten, ['2'])).toEqual(['K'])
})

test('the pointer suggests only what shows, and stories still count', () => {
  const catalog: Catalog = {
    patterns,
    sentences: [
      { id: 'ck-1', home: 'ck', patterns: ['ck'], asks: ['ck'], trickyWords: [] },
      { id: 'ou-1', home: 'ou', patterns: ['ou'], asks: ['ou'], trickyWords: [] },
    ],
    stories: [{ id: 'the-cake', patterns: ['a_e'], trickyWords: [] }],
  }
  const second = catalogShowing(catalog, patterns.filter(({ grade }) => grade === '2'))
  expect(suggest(emptyRecord(), second, '2027-01-01')).toEqual({ activity: 'pattern', pattern: 'ou', why: 'learn' })
  expect(second.sentences.map(({ id }) => id)).toEqual(['ou-1'])
  expect(second.stories).toEqual(catalog.stories)
})
