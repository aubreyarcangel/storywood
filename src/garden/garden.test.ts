import { expect, test } from 'vitest'
import { type Day, emptyRecord, type ReadingRecord } from '../record'
import { creatureIn, gardenPointer } from './garden'

const lessons = ['a m', 's t', 'p i', 'n f'].map((letters) => ({ id: letters.replace(' ', '-'), letters: letters.split(' ') }))
const having = (finished: Record<string, string>, found: Record<string, string> = {}): ReadingRecord => ({
  ...emptyRecord(),
  letters: { chosen: { on: '2027-01-01' as Day, learning: true }, found: found as Record<string, Day>, finished: finished as Record<string, Day> },
})
const creatures = (record: ReadingRecord) => lessons.map((lesson) => creatureIn(lesson, lessons, record))

test('a creature hatches after its lesson, and grows with the ones after it', () => {
  expect(creatures(emptyRecord())).toEqual(['egg', 'egg', 'egg', 'egg'])
  expect(creatures(having({ 'a-m': '2027-01-01' }))).toEqual(['baby', 'egg', 'egg', 'egg'])
  expect(creatures(having({ 'a-m': '2027-01-01', 's-t': '2027-01-02' }))).toEqual(['growing', 'baby', 'egg', 'egg'])
  expect(creatures(having({ 'a-m': '2027-01-01', 's-t': '2027-01-02', 'p-i': '2027-01-03' }))).toEqual(['grown', 'growing', 'baby', 'egg'])
})

test('when the last egg hatches, all of them are grown', () => {
  expect(creatures(having({ 'a-m': '2027-01-01', 's-t': '2027-01-02', 'p-i': '2027-01-03', 'n-f': '2027-01-04' }))).toEqual(['grown', 'grown', 'grown', 'grown'])
})

test('letters that the letter check found count as learned', () => {
  expect(creatures(having({}, { a: '2027-01-01', m: '2027-01-01', s: '2027-01-01' }))).toEqual(['baby', 'egg', 'egg', 'egg'])
})

test('the pointer goes to the next lesson, one a day, and then to the arch', () => {
  const today = '2027-01-02' as Day
  expect(gardenPointer(emptyRecord(), lessons, today)).toEqual({ by: 'nest', id: 'a-m' })
  expect(gardenPointer(having({ 'a-m': '2027-01-01' }), lessons, today)).toEqual({ by: 'nest', id: 's-t' })
  expect(gardenPointer(having({ 'a-m': '2027-01-02' }), lessons, today)).toBeUndefined()
  expect(gardenPointer(having(Object.fromEntries(lessons.map(({ id }) => [id, '2027-01-02']))), lessons, today)).toEqual({ by: 'arch' })
})

test('a lesson whose letter keeps being missed comes before the next one', () => {
  const record = having({ 'a-m': '2027-01-01', 's-t': '2027-01-02' })
  const missed = { ...record, letters: { ...record.letters!, asked: { a: { on: '2027-01-04' as Day, misses: 3, missedOn: '2027-01-04' as Day } } } }
  expect(gardenPointer(missed, lessons, '2027-01-05' as Day)).toEqual({ by: 'nest', id: 'a-m' })
})
