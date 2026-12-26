import { expect, test } from 'vitest'
import { addToRecord, type Day, emptyRecord, type ReadingRecord } from '../record'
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

test('a child who misses every letter still gets to the last lesson', () => {
  let record = emptyRecord()
  const day = (n: number) => `2027-0${1 + Math.floor(n / 28)}-${String(1 + (n % 28)).padStart(2, '0')}` as Day
  const nothing = { patterns: [], sentences: [], stories: [] }
  let days = 0
  for (; days < 40; days++) {
    const pointer = gardenPointer(record, lessons, day(days))
    if (pointer?.by !== 'nest') break
    for (const letter of lessons.flatMap((lesson) => (lesson.id === pointer.id || record.letters?.finished[lesson.id] ? lesson.letters : [])))
      record = addToRecord(record, { type: 'letter answered', letter, answer: 'missed' }, nothing, day(days))
    record = addToRecord(record, { type: 'letters finished', lesson: pointer.id }, nothing, day(days))
  }
  expect(Object.keys(record.letters!.finished)).toHaveLength(lessons.length)
  expect(days).toBeLessThan(12)
})

test('a child who has done every lesson and comes back gets the one from longest ago', () => {
  const done = having({ 'a-m': '2027-01-02', 's-t': '2027-01-01', 'p-i': '2027-01-03', 'n-f': '2027-01-04' })
  const pattern = { metOn: '2027-01-05', metBy: 'lesson', steps: 0, gapFrom: '2027-01-05', passedCheck: false, checkedOn: '2027-01-08', missedChecks: 3, wantsPractice: true, readings: [], misreadings: 0 } as const
  const back = { ...done, letters: { ...done.letters!, chosen: undefined! }, patterns: { 'short-a': pattern as unknown as ReadingRecord['patterns'][string] } }
  expect(gardenPointer(back, lessons, '2027-01-09' as Day)).toEqual({ by: 'nest', id: 's-t' })
})
