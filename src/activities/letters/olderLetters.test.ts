import { describe, expect, it } from 'vitest'
import { allLetterLessons } from '../../content/letters'
import { emptyRecord, type ReadingRecord } from '../../record'
import { olderLetters } from './olderLetters'

const asked = (letters: Record<string, { on: string; misses: number; missedOn?: string }>) => ({ ...emptyRecord(), letters: { found: {}, finished: {}, asked: letters } }) as ReadingRecord
const lettersFor = (id: string, record: ReadingRecord) => olderLetters(allLetterLessons.find((one) => one.id === id)!, record, allLetterLessons).map(({ letter }) => letter)

it('asks for none until there are letters from before the last lesson', () => {
  expect(lettersFor('a-m', emptyRecord())).toEqual([])
  expect(lettersFor('s-t', emptyRecord())).toEqual([])
  expect(lettersFor('p-i', emptyRecord())).toEqual(['a', 'm'])
})

it('asks first for one that was missed, and then for the one left alone the longest', () => {
  const record = asked({ a: { on: '2027-01-03', misses: 0 }, m: { on: '2027-01-02', misses: 0 }, s: { on: '2027-01-01', misses: 0 }, t: { on: '2027-01-04', misses: 1, missedOn: '2027-01-04' } })
  expect(lettersFor('n-f', record)).toEqual(['t', 's'])
})

describe.each(allLetterLessons)('the lesson $id', ({ id, lookBack }) => {
  it('brings rows that the owner has read, with letters the child has met, and none twice', () => {
    const older = olderLetters({ id, lookBack }, emptyRecord(), allLetterLessons)
    const before = allLetterLessons.slice(0, allLetterLessons.findIndex((one) => one.id === id))
    const met = before.flatMap(({ letters }) => letters.map(({ letter }) => letter))
    for (const row of older) {
      expect(before.flatMap(({ find }) => find)).toContain(row)
      expect(row.choices.filter((choice) => !met.includes(choice))).toEqual([])
    }
    const all = [...lookBack, ...older].map(({ letter }) => letter)
    expect(new Set(all).size).toBe(all.length)
  })
})
