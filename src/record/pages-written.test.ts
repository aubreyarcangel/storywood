import { expect, it } from 'vitest'
import { mergeRecords } from './merge'
import type { RecordEvent } from './record'
import { readFile, settleDays, writeFile } from './saved-file'
import { finished, jan, play } from './test-catalog'

const wrote = (id: string, place = 'tub'): RecordEvent => ({ type: 'page written', page: { id, who: 'fox', relation: 'in', place } })
const ids = (record: { pagesWritten?: readonly { id: string }[] }) => record.pagesWritten?.map(({ id }) => id)

it('keeps the pages in the order they were written, and each once', () => {
  const two = play([[1, wrote('a')], [2, wrote('b', 'van')]])
  expect(two.pagesWritten).toEqual([
    { id: 'a', who: 'fox', relation: 'in', place: 'tub', on: jan(1) },
    { id: 'b', who: 'fox', relation: 'in', place: 'van', on: jan(2) },
  ])
  expect(play([[3, wrote('a')]], two)).toBe(two)
})

it('changes nothing else that is saved', () => {
  const before = play([[1, finished('sh')]])
  const { pagesWritten: _pages, ...rest } = play([[2, wrote('a')]], before)
  expect(rest).toEqual(before)
})

it('reads a page whose place this app does not know, so that nothing else is lost with it', () => {
  const file = { children: [{ id: 'x', name: 'One', addedOn: jan(1), record: play([[1, { type: 'page written', page: { id: 'a', who: 'yak', relation: 'under', place: 'igloo' } }]]) }] }
  expect(readFile(writeFile(file))).toEqual({ file })
})

it('joins two copies without losing a page or having one twice', () => {
  const both = play([[1, wrote('a')], [2, wrote('b')]])
  const here = play([[5, wrote('e')]], both)
  const there = play([[3, wrote('c')], [4, wrote('d')]], both)
  expect(ids(mergeRecords(here, there))).toEqual(['a', 'b', 'c', 'd', 'e'])
  expect(ids(mergeRecords(there, here))).toEqual(['a', 'b', 'c', 'd', 'e'])
  expect(mergeRecords(play([]), play([]))).not.toHaveProperty('pagesWritten')
})

it('brings a day after today back to today', () => {
  expect(settleDays(play([[9, wrote('a')]]), jan(2)).pagesWritten?.[0]?.on).toBe(jan(2))
})
