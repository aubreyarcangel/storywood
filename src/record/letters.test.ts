import { expect, it } from 'vitest'
import { mergeRecords } from './merge'
import { emptyRecord, hasFinishedLetters, inLetterGarden, isHard, letterLessonToRepeat, missesInARow, nextLetterLesson, type Answer, type RecordEvent } from './record'
import { jan, play } from './test-catalog'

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

it('keeps the first day, however often a lesson is played, and the last', () => {
  expect(play([[1, finished('s-t')], [5, finished('s-t')]]).letters).toMatchObject({ finished: { 's-t': jan(1) }, playedOn: { 's-t': jan(5) } })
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

const answered = (letter: string, answer: Answer = 'missed'): RecordEvent => ({ type: 'letter answered', letter, answer })

it('counts a day with any miss once, and starts again after a day with none', () => {
  const oneLesson = play([[1, answered('s')], [1, answered('s')], [1, answered('s', 'right')]])
  expect(oneLesson.letters!.asked!.s).toEqual({ on: jan(1), misses: 1, missedOn: jan(1) })
  const three = play([[2, answered('s', 'right')], [2, answered('s')], [3, answered('s')]], oneLesson)
  expect(isHard(three.letters!.asked!.s)).toBe(true)
  const right = play([[4, answered('s', 'right')]], three)
  expect(missesInARow(right.letters!.asked!.s)).toBe(0)
  expect(missesInARow(play([[5, answered('s')]], right).letters!.asked!.s)).toBe(1)
  expect(play([[1, answered('s', 'unheard')]])).toEqual(emptyRecord())
})

it('repeats the lesson of a letter that keeps being missed, and then leaves it alone for three days', () => {
  const twice = play([[1, finished('a-m')], [1, answered('a')], [2, answered('a')]])
  expect(letterLessonToRepeat(twice, lessons, jan(4))).toBeUndefined()
  const hard = play([[4, answered('a')]], twice)
  expect(letterLessonToRepeat(hard, lessons, jan(5))).toBe(am)
  const again = play([[5, finished('a-m')], [5, answered('a')]], hard)
  // The next one is new, and only then may the hard one come again.
  expect(letterLessonToRepeat(again, lessons, jan(8))).toBeUndefined()
  const moved = play([[6, finished('s-t')]], again)
  expect(letterLessonToRepeat(moved, lessons, jan(7))).toBeUndefined()
  expect(letterLessonToRepeat(moved, lessons, jan(8))).toBe(am)
})

it('counts reading a word alone the same way', () => {
  const word = (answer: Answer): RecordEvent => ({ type: 'letter word answered', answer })
  const hard = play([[1, word('missed')], [2, word('missed')], [3, word('missed')]])
  expect(isHard(hard.letters!.reading)).toBe(true)
  expect(isHard(play([[4, word('right')]], hard).letters!.reading)).toBe(false)
})
