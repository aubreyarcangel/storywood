import { expect, test } from 'vitest'
import { MOST_LILIES, type RecordEvent, viewPond } from './record'
import { catalog, play, sentence } from './test-catalog'

const atPond = (pond: string, answer: 'right' | 'missed' = 'right'): RecordEvent => ({ type: 'sentence answered', sentence: `${pond}-1`, answer, pond })
const read = (count: number, event: RecordEvent) => play(Array.from({ length: count }, () => [1, event] as [number, RecordEvent]))
const lilies = (record: ReturnType<typeof play>, ...patterns: string[]) => viewPond(record, catalog, patterns).lilies
const readInSet = (record: ReturnType<typeof play>, ...patterns: string[]) => viewPond(record, catalog, patterns).readInSet

test('the first lily opens for a sentence read right, as it did before there were sets', () => {
  const before = play([[1, sentence('sh-1')]])
  expect(lilies(before, 'sh', 'a_e')).toBe(1)
  expect(lilies(before, 'short-a')).toBe(0)
  expect(lilies(play([[1, sentence('sh-1', 'missed')]]), 'sh')).toBe(0)
})

test('each set of five adds one, however the answers went', () => {
  expect(lilies(read(4, atPond('sh')), 'sh')).toBe(1)
  expect(lilies(read(5, atPond('sh')), 'sh')).toBe(2)
  expect(lilies(read(10, atPond('sh')), 'sh')).toBe(3)
  expect(lilies(read(5, atPond('sh', 'missed')), 'sh')).toBe(1)
})

test('patterns that share a pond fill it together, and it does not overflow', () => {
  const both = play([...Array.from({ length: 5 }, () => [1, atPond('sh')] as [number, RecordEvent]), ...Array.from({ length: 5 }, () => [2, atPond('a_e')] as [number, RecordEvent])])
  expect(lilies(both, 'sh', 'a_e')).toBe(3)
  expect(lilies(read(100, atPond('sh')), 'sh')).toBe(MOST_LILIES)
})

test('a set begun on one pattern ends on another that shares the pond', () => {
  const three = read(3, atPond('sh', 'missed'))
  expect(readInSet(three, 'sh', 'a_e')).toBe(3)
  const five = play([[2, atPond('a_e', 'missed')], [2, atPond('a_e', 'missed')]], three)
  expect(lilies(five, 'sh', 'a_e')).toBe(1)
  expect(readInSet(five, 'sh', 'a_e')).toBe(0)
})

test('a set left partway goes on from there, whenever that is', () => {
  expect(readInSet(read(3, atPond('sh')), 'sh')).toBe(3)
  expect(readInSet(read(5, atPond('sh')), 'sh')).toBe(0)
  // Another clearing's pond.
  expect(readInSet(read(3, atPond('sh')), 'short-a')).toBe(0)
})

test('a sentence read with a grown-up counts toward a set', () => {
  expect(readInSet(play([[1, { type: 'sentence answered', sentence: 'sh-1', answer: 'right', pond: 'sh', withGrownUp: true }]]), 'sh')).toBe(1)
})

test('the record keeps the order sentences were last read in, also within a day', () => {
  const record = play([[1, sentence('sh-1')], [1, sentence('sh-2')], [1, sentence('sh-1')]])
  expect(Object.keys(record.sentences)).toEqual(['sh-2', 'sh-1'])
})
