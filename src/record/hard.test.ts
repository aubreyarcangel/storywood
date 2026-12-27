import { describe, expect, it } from 'vitest'
import type { Catalog } from './catalog'
import { mergeRecords } from './merge'
import { mixFor, needsLetters, storiesToRead, suggest, warmUpFor } from './offer'
import { progressOf } from './progress'
import type { ReadingRecord, RecordEvent } from './record'
import { catalog, check, finished, found, jan, play, sentence } from './test-catalog'

const withLetters: Catalog = { ...catalog, letters: [{ id: 'a-m', letters: ['a', 'm'] }] }
const next = (record: ReadingRecord, day: number) => suggest(record, withLetters, jan(day))
/** Three checks missed in a row, each with practice before the next. */
const missedThree = (id: string, from: number): [number, RecordEvent][] => [
  [from, check(id, 0, 6)], [from, finished(id)],
  [from + 1, check(id, 0, 6)], [from + 1, finished(id)],
  [from + 2, check(id, 0, 6)],
]

describe('a pattern whose checks are missed three times in a row', () => {
  // The first pattern was remembered, and the second keeps being missed.
  const stuck = play([[1, finished('short-a')], [2, check('short-a')], [2, finished('short-vowels')], ...missedThree('short-vowels', 3)])

  it('rests for three days, and then comes back', () => {
    expect(next(play([[4, check('short-vowels', 0, 6)]], play([[1, finished('short-vowels')], [2, check('short-vowels', 0, 6)]])), 4)).toMatchObject({ pattern: 'short-vowels', why: 'practice' })
    expect(next(stuck, 6)).not.toMatchObject({ pattern: 'short-vowels' })
    expect(next(stuck, 8)).toMatchObject({ pattern: 'short-vowels', why: 'practice' })
  })

  it('gives way to an earlier one that was remembered, once a day, and to nothing that uses it', () => {
    const today = play([[5, check('short-a')]], stuck)
    expect(next(today, 6)).toEqual({ activity: 'pattern', pattern: 'short-a', why: 'practice' })
    const after = play([[6, finished('short-a')]], today)
    expect(next(after, 6)).not.toMatchObject({ pattern: 'short-vowels' })
    expect(next(after, 6)).not.toMatchObject({ story: 'early' })
    expect(next(after, 6)).not.toMatchObject({ sentence: 'short-vowels-1' })
  })

  it('keeps the story of a story day from using it', () => {
    const others = play([[1, found('short-a', 'short-vowels', 'sh', 'a_e')], ...missedThree('short-vowels', 2), [6, check('short-a')], [6, check('sh')]])
    expect(next(others, 6)).toEqual({ activity: 'story', story: 'late', why: 'read' })
    // The first books in the treehouse are the ones the arrow would ask for.
    expect(storiesToRead(others, catalog, jan(6))).toEqual(['late'])
    expect(storiesToRead(others, catalog, jan(20))).toEqual(['early', 'late'])
  })

  it('is in no warm-up, and in no mix while it rests', () => {
    expect(warmUpFor(stuck, catalog, 'short-a')).toEqual([])
    const more = play([[2, finished('sh')], [2, finished('a_e')]], stuck)
    expect(mixFor(more, { ...catalog, mixes: true }, jan(6))).not.toContain('short-vowels')
  })

  it('counts one miss a day', () => {
    expect(play([[5, check('short-vowels', 0, 6)]], stuck).patterns['short-vowels']!.missedChecks).toBe(3)
  })

  it('counts until a check is passed, whatever lesson is finished between', () => {
    expect(stuck.patterns['short-vowels']!.missedChecks).toBe(3)
    expect(play([[8, finished('short-vowels')]], stuck).patterns['short-vowels']!.missedChecks).toBe(3)
    expect(play([[8, finished('short-vowels')], [9, check('short-vowels')]], stuck).patterns['short-vowels']!.missedChecks).toBeUndefined()
  })

  it('has a place of its own for a grown-up', () => {
    expect(progressOf(stuck, catalog)).toMatchObject({ hard: ['short-vowels'], practice: [] })
  })

  it('keeps the count of the copy that was checked last', () => {
    const passed = play([[9, check('short-vowels')]], stuck)
    for (const joined of [mergeRecords(stuck, passed), mergeRecords(passed, stuck)]) expect(joined.patterns['short-vowels']!.missedChecks).toBeUndefined()
    // Reading stood in for the check, on a day with no check.
    const read = play([[12, sentence('short-vowels-1')], [12, sentence('short-vowels-2')], [12, sentence('short-vowels-3')]], stuck)
    expect(read.patterns['short-vowels']!.steps).toBe(1)
    for (const joined of [mergeRecords(stuck, read), mergeRecords(read, stuck)]) expect(joined.patterns['short-vowels']!.missedChecks).toBeUndefined()
    const before = play([[1, finished('short-a')], [2, finished('short-vowels')]])
    for (const joined of [mergeRecords(stuck, before), mergeRecords(before, stuck)]) expect(joined.patterns['short-vowels']!.missedChecks).toBe(3)
  })
})

describe('the first pattern, missed three times with nothing remembered yet', () => {
  const stuck = play([[1, finished('short-a')], ...missedThree('short-a', 2), [4, sentence('short-a-1')]])

  it('leads to one letter lesson a day, and to no new pattern', () => {
    expect(next(stuck, 5)).toEqual({ activity: 'letters', why: 'practice' })
    expect(next(play([[5, { type: 'letters finished', lesson: 'a-m' }]], stuck), 5)).toBeUndefined()
  })

  it('leads there after two checks too, and not to a story', () => {
    const missed = (id: string): [number, RecordEvent][] => [[8, check(id, 0, 6)], [8, finished(id)]]
    const more = play([[4, finished('short-vowels')], [4, finished('sh')], ...missed('short-vowels'), ...missed('sh'), [8, finished('short-a')]], stuck)
    expect(next(more, 8)).toEqual({ activity: 'letters', why: 'practice' })
  })

  it('comes back after three days, and still brings no new pattern after its practice', () => {
    expect(next(stuck, 7)).toMatchObject({ pattern: 'short-a', why: 'practice' })
    expect(next(play([[7, finished('short-a')]], stuck), 7)).toEqual({ activity: 'letters', why: 'practice' })
    // An app without the letter lessons offers nothing for these days.
    expect(suggest(stuck, catalog, jan(5))).toBeUndefined()
  })

  it('still leads there after two taps on the abc button, and until a check is passed', () => {
    const twoTaps = play([[5, { type: 'letters chosen', learning: true }], [5, { type: 'letters chosen', learning: false }]], stuck)
    expect(next(twoTaps, 5)).toEqual({ activity: 'letters', why: 'practice' })
    expect(needsLetters(play([[8, check('short-a')]], twoTaps))).toBe(false)
  })
})

it('offers no new pattern while two of them rest', () => {
  const first = play([[1, finished('short-a')], [2, check('short-a')], [2, finished('short-vowels')], [2, finished('sh')]])
  const one = play(missedThree('short-vowels', 3), first)
  const two = play(missedThree('sh', 3), one)
  const offers = (record: ReadingRecord) => {
    const readAll = { ...catalog, sentences: [], stories: [] }
    return suggest(play([[6, check('short-a')], [6, finished('short-a')]], record), readAll, jan(6))
  }
  expect(offers(play([[5, check('sh')]], one))).toMatchObject({ pattern: 'a_e', why: 'learn' })
  expect(offers(two)).toMatchObject({ pattern: 'short-a', why: 'practice' })
})

it('keeps the questions missed in the last lesson that was finished', () => {
  const paused: RecordEvent = { type: 'pattern paused', pattern: 'sh', stepsDone: 3, missed: ['spelling ship'] }
  const once = play([[1, { type: 'pattern taught', pattern: 'sh' }], [1, paused], [1, finished('sh')]])
  expect(once.patterns.sh).toMatchObject({ missedInLesson: ['spelling ship'] })
  expect(play([[2, finished('sh')]], once).patterns.sh!.missedInLesson).toBeUndefined()
})
