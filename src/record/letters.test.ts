import { expect, it } from 'vitest'
import { mergeRecords } from './merge'
import { emptyRecord, hasFinishedLetters, inLetterGarden, nextLetterLesson, type RecordEvent } from './record'
import { play } from './test-catalog'

const lessons = [{ id: 'a-m', letters: ['a', 'm'] }, { id: 's-t', letters: ['s', 't'] }]
const [am, st] = lessons as [(typeof lessons)[0], (typeof lessons)[0]]
const chosen = (learning: boolean): RecordEvent => ({ type: 'letters chosen', learning })
const found = (...letters: string[]): RecordEvent => ({ type: 'letters found', letters })
const finished = (lesson: string): RecordEvent => ({ type: 'letters finished', lesson })

it('sends a child to the garden only when a grown-up says so, until every lesson is done', () => {
  expect(inLetterGarden(emptyRecord(), lessons)).toBe(false)
  expect(inLetterGarden(play([[1, finished('a-m')]]), lessons)).toBe(false)
  expect(inLetterGarden(play([[1, chosen(true)]]), lessons)).toBe(true)
  expect(inLetterGarden(play([[1, chosen(true)], [2, chosen(false)]]), lessons)).toBe(false)
  expect(inLetterGarden(play([[1, chosen(true)], [1, finished('a-m')], [2, finished('s-t')]]), lessons)).toBe(false)
})

it('passes over a lesson only when both its letters were found', () => {
  const one = play([[1, found('a')]])
  expect(nextLetterLesson(one, lessons)).toBe(am)
  const both = play([[1, found('a')], [1, found('a', 'm')]])
  expect(nextLetterLesson(both, lessons)).toBe(st)
  expect(hasFinishedLetters(both, am)).toBe(true)
  expect(hasFinishedLetters(emptyRecord(), { id: 'none', letters: [] })).toBe(false)
})

it('keeps the first day, however often a lesson is played', () => {
  const once = play([[1, finished('s-t')]])
  expect(play([[1, finished('s-t')], [5, finished('s-t')]])).toEqual(once)
})

it('joins two copies the same way around, and goes by what a grown-up said last', () => {
  const here = play([[1, chosen(true)], [2, found('a')], [3, finished('s-t')]])
  const there = play([[2, chosen(true)], [2, chosen(false)], [4, found('a', 'm')]])
  const joined = mergeRecords(here, there)
  expect(mergeRecords(there, here)).toEqual(joined)
  expect(joined.letters).toMatchObject({ chosen: { learning: false }, found: { a: here.letters!.found.a, m: there.letters!.found.m }, finished: here.letters!.finished })
  const again = play([[1, chosen(true)], [5, chosen(true)]])
  expect(mergeRecords(again, play([[3, chosen(false)]])).letters!.chosen!.learning).toBe(true)
  const sameDay = [play([[1, chosen(true)]]), play([[1, chosen(false)]])] as const
  expect(mergeRecords(...sameDay)).toEqual(mergeRecords(sameDay[1], sameDay[0]))
})
