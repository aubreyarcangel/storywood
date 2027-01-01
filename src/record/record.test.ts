import { describe, expect, it } from 'vitest'
import { addDays, dayOf } from './day'
import { mergeRecords } from './merge'
import { addToRecord, checkDueOn, isCheckDue, type ReadingMark, type ReadingRecord, type RecordEvent } from './record'
import type { Catalog } from './catalog'
import { answers, catalog, check, finished, found, jan, play, sentence, taught } from './test-catalog'

const A = 'short-a'
const lesson: [number, RecordEvent][] = [
  [1, taught(A)],
  [1, finished(A)],
]

describe('days', () => {
  it('are the calendar days where the child is', () => {
    expect(dayOf(new Date(2027, 0, 5, 23, 59))).toBe('2027-01-05')
    expect(addDays('2027-02-27', 2)).toBe('2027-03-01')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })
})

describe('knowing a pattern', () => {
  it('meets a pattern when its lesson step ends, and checks it only once the lesson is finished', () => {
    const halfway = play([[1, taught(A)]]).patterns[A]!
    expect(halfway.metOn).toBe(jan(1))
    expect(isCheckDue(halfway, jan(9))).toBe(false)
    const later = play([[1, taught(A)], [5, finished(A)]]).patterns[A]!
    expect(checkDueOn(later)).toBe(jan(6))
  })

  it('becomes known at the third check, after gaps of 1, 2 and 4 days, and stays known', () => {
    const twice = play([...lesson, [2, check(A)], [4, check(A)]])
    expect(twice.patterns[A]!.knownOn).toBeUndefined()
    const known = play([[8, check(A)]], twice)
    expect(known.patterns[A]!.knownOn).toBe(jan(8))
    expect(checkDueOn(known.patterns[A]!)).toBe(jan(15))
    const forgot = play([[15, check(A, 1, 5)]], known).patterns[A]!
    expect(forgot).toMatchObject({ knownOn: jan(8), steps: 3, wantsPractice: true })
  })

  it('keeps checking for good, a month apart in the end', () => {
    const record = play([...lesson, [2, check(A)], [4, check(A)], [8, check(A)], [15, check(A)], [29, check(A)]])
    expect(checkDueOn(record.patterns[A]!)).toBe('2027-02-28')
    const again = addToRecord(record, check(A), catalog, '2027-02-28')
    expect(checkDueOn(again.patterns[A]!)).toBe('2027-03-30')
  })

  it('earns nothing from a check that is not due', () => {
    expect(play([...lesson, [1, check(A)]]).patterns[A]!.steps).toBe(0)
    expect(play([...lesson, [2, check(A)], [2, check(A)], [3, check(A)]]).patterns[A]!.steps).toBe(1)
    // Practiced this morning, so the check waits for tomorrow.
    expect(isCheckDue(play([...lesson, [2, taught(A)]]).patterns[A]!, jan(2))).toBe(false)
  })

  it('takes nothing away after a miss, asks for practice, and offers the check again the next day', () => {
    const missed = play([...lesson, [2, check(A)], [4, check(A, 3, 3)]]).patterns[A]!
    expect(missed).toMatchObject({ steps: 1, wantsPractice: true })
    expect(isCheckDue(missed, jan(4))).toBe(false)
    expect(isCheckDue(missed, jan(5))).toBe(true)
    expect(play([...lesson, [2, check(A, 0, 6)], [2, finished(A)]]).patterns[A]!.wantsPractice).toBe(false)
  })

  it.each([
    ['one miss in six passes', check(A, 5, 1), 1],
    ['two misses do not', check(A, 4, 2), 0],
    ['a short check allows none', check(A, 3, 1), 0],
    ['unheard questions are not scored', check(A, 3, 0, 3), 1],
    ['too few heard questions decide nothing', check(A, 2, 0, 4), 0],
  ])('%s', (_, event, steps) => {
    expect(play([...lesson, [2, event]]).patterns[A]!.steps).toBe(steps)
  })

  it('leaves a check that decided nothing due the same day', () => {
    expect(isCheckDue(play([...lesson, [2, check(A, 2, 0, 4)]]).patterns[A]!, jan(2))).toBe(true)
  })
})

describe('credit from reading', () => {
  const three: [number, RecordEvent][] = [
    [2, sentence('short-a-1')],
    [2, sentence('short-a-2')],
    [2, sentence('short-a-3')],
  ]

  it('counts three different sentences, read once a check is due, as that check', () => {
    expect(play([...lesson, ...three]).patterns[A]).toMatchObject({ steps: 1, gapFrom: jan(2), readings: [] })
  })

  it('does not count the same sentence twice, or reading on the day of the lesson', () => {
    const same = sentence('short-a-1')
    expect(play([...lesson, [2, same], [3, same], [4, same]]).patterns[A]!.steps).toBe(0)
    const sameDay = three.map(([, event]): [number, RecordEvent] => [1, event])
    expect(play([...lesson, ...sameDay]).patterns[A]).toMatchObject({ steps: 0, readings: [] })
  })

  it('cannot make up for a check missed that day', () => {
    expect(play([...lesson, [2, check(A, 0, 6)], ...three]).patterns[A]!.steps).toBe(0)
  })

  it('cannot make a pattern known without one real check', () => {
    const read = (day: number) => three.map(([, event]): [number, RecordEvent] => [day, event])
    const twice = play([...lesson, ...read(2), ...read(4), ...read(8)])
    expect(twice.patterns[A]).toMatchObject({ steps: 2, passedCheck: false })
    expect(play([[8, check(A)]], twice).patterns[A]!.knownOn).toBe(jan(8))
    expect(play([...lesson, [2, check(A)], ...read(4), ...read(8)]).patterns[A]!.knownOn).toBe(jan(8))
  })

  it('gives nothing for words the child tapped to hear, or for patterns not met', () => {
    const helped = { ...sentence('short-a-1'), helped: [A] } as RecordEvent
    expect(play([...lesson, [2, helped]]).patterns[A]!.readings).toEqual([])
    expect(play([[2, sentence('sh-1')]]).patterns).toEqual({})
  })

  it('takes no evidence from reading with a grown-up, but remembers it was read', () => {
    const right = { ...sentence('short-a-1'), withGrownUp: true } as RecordEvent
    const missed = { ...sentence('short-a-2', 'missed'), withGrownUp: true } as RecordEvent
    const record = play([...lesson, [2, right], [2, missed]])
    expect(record.patterns[A]).toMatchObject({ readings: [], misreadings: 0 })
    expect(record.sentences).toEqual({
      'short-a-1': { lastReadOn: jan(2), rightOn: jan(2) },
      'short-a-2': { lastReadOn: jan(2) },
    })
  })

  it('brings a pattern back for practice after two misreadings in a row, and takes nothing away', () => {
    const miss = sentence('short-a-1', 'missed')
    const known = play([...lesson, [2, check(A)], [4, check(A)], [8, check(A)]])
    expect(play([[9, miss], [9, sentence('short-a-2')], [9, miss]], known).patterns[A]!.wantsPractice).toBe(false)
    expect(play([[9, miss], [9, miss]], known).patterns[A]).toMatchObject({
      wantsPractice: true,
      knownOn: jan(8),
      steps: 3,
    })
  })

  it('ignores a sentence the child could not hear', () => {
    const record = play(lesson)
    expect(addToRecord(record, sentence('short-a-1', 'unheard'), catalog, jan(2))).toBe(record)
  })

  const story = (right = 3, missed = 0): RecordEvent => ({ type: 'story finished', story: 'early', answers: answers(right, missed) })
  const marked = (mark: ReadingMark): RecordEvent => ({ type: 'reading marked', story: 'early', mark })

  it('gives nothing for a reading marked on a later day, when other checks may be due', () => {
    const read = play([...lesson, [2, story(1, 2)]])
    expect(addToRecord(read, marked('smooth'), catalog, jan(2)).patterns[A]!.steps).toBe(1)
    expect(addToRecord(read, marked('smooth'), catalog, jan(6)).patterns[A]!.steps).toBe(0)
  })

  it.each([
    ['two of three questions right is one reading', [story(2, 1)], 0, 1],
    ['one of three is none', [story(1, 2)], 0, 0],
    ['marked smooth is a whole check, whatever was missed', [story(0, 3), marked('smooth')], 1, 0],
    ['marked as helped is nothing', [story(), marked('some-help')], 0, 0],
    ['read with a grown-up is nothing', [{ ...story(), withGrownUp: true } as RecordEvent], 0, 0],
  ])('from a story: %s', (_, events, steps, readings) => {
    const record = play([...lesson, ...events.map((event): [number, RecordEvent] => [2, event])])
    expect(record.patterns[A]!.steps).toBe(steps)
    expect(record.patterns[A]!.readings).toHaveLength(readings)
    expect(record.stories['early']).toEqual({ finishedOn: jan(2), lastReadOn: jan(2) })
  })

  describe('whose questions were missed', () => {
    const both = play([[1, finished(A)], [1, finished('short-vowels')]])
    const wanted = (record: ReadingRecord) => Object.keys(record.patterns).filter((id) => record.patterns[id]!.wantsPractice)
    const big: Catalog = { ...catalog, stories: [{ id: 'big', patterns: ['short-a', 'short-vowels', 'sh', 'a_e'], trickyWords: [] }] }
    const missBig = (from: ReadingRecord, day = 9, more = {}) => addToRecord(from, { type: 'story finished', story: 'big', answers: answers(0, 3), ...more }, big, jan(day))
    /** short-a was remembered twice, and the others once. */
    const four = play([
      ...['short-a', 'short-vowels', 'sh', 'a_e'].map((id): [number, RecordEvent] => [1, finished(id)]),
      [2, check('short-a')], [4, check('short-a')], [5, check('sh')], [6, check('a_e')], [7, check('short-vowels')],
    ])

    it('brings its patterns back, takes nothing earned away, and is remembered with the story', () => {
      for (const missed of [story(0, 3), story(1, 2)]) {
        const after = play([[2, missed]], both)
        expect(wanted(after)).toEqual([A, 'short-vowels'])
        expect(after.patterns[A]).toMatchObject({ steps: 0, broughtBackOn: jan(2) })
        expect(after.stories.early!.broughtBack).toHaveLength(2)
      }
    })

    it('counts one miss, with another unheard, as one misreading', () => {
      for (const [right, unheard] of [[0, 2], [1, 1]] as const) {
        const once = play([[2, { type: 'story finished', story: 'early', answers: answers(right, 1, unheard) }]], both)
        expect(wanted(once)).toEqual([])
        expect(once.patterns[A]!.misreadings).toBe(1)
      }
      expect(play([[2, { type: 'story finished', story: 'early', answers: answers(0, 0, 3) }]], both).patterns).toEqual(both.patterns)
    })

    it('lets one miss of two questions change nothing, and two bring practice, in a story that also asks why', () => {
      const answered = (right: number, missed: number, unheard = 0) => play([[2, { type: 'story finished', story: 'early', answers: answers(right, missed, unheard) }]], both)
      for (const one of [answered(1, 1), answered(0, 1, 1)]) {
        expect(one.patterns).toEqual(both.patterns)
        expect(one.stories.early).toEqual({ finishedOn: jan(2), lastReadOn: jan(2) })
      }
      expect(wanted(answered(0, 2))).toEqual([A, 'short-vowels'])
      expect(answered(2, 0).patterns[A]!.readings).toHaveLength(1)
    })

    it('counts the two patterns remembered the fewest times, and of those the ones taught last', () => {
      expect(wanted(missBig(four))).toEqual(['sh', 'a_e'])
      expect(wanted(missBig(play([[8, check('a_e')], [8, check('sh')]], four)))).toEqual(['short-vowels', 'a_e'])
    })

    it('adds no more while two wait for practice, from this story or anything else', () => {
      const once = missBig(four)
      expect(wanted(missBig(once, 11))).toEqual(['sh', 'a_e'])
      expect(wanted(play([[11, story(0, 3)]], once))).toEqual(['sh', 'a_e'])
      expect(wanted(missBig(play([[8, check('short-a', 0, 6)]], four)))).toEqual(['short-a', 'a_e'])
    })

    it('makes no difference between words tapped to hear and others, and counts nothing when read with a grown-up', () => {
      expect(wanted(missBig(four, 9, { helped: ['short-a', 'short-vowels', 'sh', 'a_e'] }))).toEqual(['sh', 'a_e'])
      expect(missBig(four, 9, { withGrownUp: true }).patterns).toEqual(four.patterns)
    })

    it('passes over a pattern that rests, though it was remembered the fewest times', () => {
      const others = play([[1, finished('short-a')], [1, finished('short-vowels')], [1, finished('sh')], [1, finished('a_e')], [2, check('short-a')], [2, check('short-vowels')], [2, check('sh')]])
      const resting = play([10, 11, 12].flatMap((n): [number, RecordEvent][] => [[n, check('a_e', 0, 6)], [n, finished('a_e')]]), others)
      expect(resting.patterns.a_e!.steps).toBe(0)
      expect(wanted(missBig(resting, 13))).toEqual(['short-vowels', 'sh'])
    })

    it('passes over a pattern that a grade button hides, also one that waits', () => {
      const showing = ['short-vowels', 'sh']
      expect(wanted(missBig(four, 9, { showing }))).toEqual(['short-vowels', 'sh'])
      const waiting = play([[8, check('short-a', 0, 6)], [8, check('a_e', 0, 6)]], four)
      expect(wanted(missBig(waiting, 9, { showing }))).toEqual(['short-a', 'short-vowels', 'sh', 'a_e'])
    })

    it('blames nothing when the story has a pattern that was never taught', () => {
      const three = play([[1, finished('short-a')], [1, finished('short-vowels')], [1, finished('sh')]])
      expect(missBig(three).patterns).toEqual(three.patterns)
    })

    describe('and a listener who marks it', () => {
      // Remembered yesterday, so no check is due. When one is, a smooth reading is worth it, and that alone would end the practice.
      const fresh = play([[2, check(A)], [2, check('short-vowels')]], both)
      const missedThen = (...marks: ReadingMark[]) => play([[3, story(0, 3)], ...marks.map((mark): [number, RecordEvent] => [3, marked(mark)])], fresh)

      it('ends the practice when it was smooth, and only then', () => {
        expect(wanted(missedThen())).toEqual([A, 'short-vowels'])
        expect(missedThen('smooth').patterns).toEqual(fresh.patterns)
        expect(wanted(missedThen('some-help'))).toEqual([A, 'short-vowels'])
      })

      it('forgets the misses when it was smooth, also of a word tapped to hear', () => {
        const tapped = play([[3, { type: 'story finished', story: 'early', answers: answers(0, 3), helped: [A] }], [3, { type: 'reading marked', story: 'early', mark: 'smooth', helped: [A] }]], fresh)
        expect(wanted(play([[3, sentence('short-a-1', 'missed')]], tapped))).toEqual([])
      })

      it('can tap another mark, and the last one decides', () => {
        expect(wanted(missedThen('smooth', 'lots-of-help'))).toEqual([A, 'short-vowels'])
        expect(wanted(missedThen('smooth', 'some-help', 'smooth'))).toEqual([])
      })

      it('decides also about what an earlier reading of the story brought back', () => {
        for (const again of [story(0, 3), story()]) for (const day of [3, 4]) {
          expect(wanted(play([[day, again], [day, marked('smooth')]], missedThen()))).toEqual([])
        }
      })

      it('leaves practice that something else asked for', () => {
        const before = play([[2, check(A, 0, 6)]], both)
        expect(wanted(play([[2, story(0, 3)], [2, marked('smooth')]], before))).toEqual([A])
        // Practiced since, and then missed in a check.
        const since = play([[4, finished(A)], [4, finished('short-vowels')], [6, check(A, 0, 6)], [6, story()], [6, marked('smooth')]], missedThen())
        expect(wanted(since)).toEqual([A])
        // Practiced since, and then brought back by missed sentences.
        const bySentences = play([[7, finished(A)], [7, finished('short-vowels')], [7, sentence('short-a-1', 'missed')], [7, sentence('short-a-2', 'missed')], [7, story()], [7, marked('smooth')]], missedThen())
        expect(wanted(bySentences)).toEqual([A])
      })

      it('does not hide a check missed on another device', () => {
        const twice = play([[4, check(A)], [4, check('short-vowels')]], fresh)
        const other = play([[5, check(A, 0, 6)]], twice)
        const here = play([[6, story(0, 3)], [6, marked('smooth')]], twice)
        for (const joined of [mergeRecords(here, other), mergeRecords(other, here)]) expect(wanted(joined)).toEqual([A])
      })
    })
  })
})

it('keeps the place in a story until it is finished', () => {
  const paused = play([[1, { type: 'story paused', story: 'early', bookmark: { page: 3 } }]])
  expect(paused.bookmarks).toEqual({ early: { page: 3 } })
  expect(play([[2, { type: 'story finished', story: 'early', answers: [] }]], paused).bookmarks).toEqual({})
})

describe('the starting check', () => {
  it('makes patterns met, not known, and never changes one already met', () => {
    const record = play([...lesson, [2, check(A)], [3, found(A, 'sh')]])
    expect(record.patterns[A]!.steps).toBe(1)
    expect(record.patterns['sh']).toMatchObject({ metBy: 'starting check', steps: 0 })
    expect(record.patterns['sh']!.knownOn).toBeUndefined()
    expect(isCheckDue(record.patterns['sh']!, jan(4))).toBe(true)
  })
})

it('never changes the record it was given', () => {
  const record = play(lesson)
  const before = structuredClone(record)
  for (const event of [taught(A), check(A), sentence('short-a-1'), found('sh'), finished('sh')]) {
    addToRecord(record, event, catalog, jan(2))
  }
  expect(record).toEqual(before)
})
