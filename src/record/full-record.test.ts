import { describe, expect, it } from 'vitest'
import { mergeRecords } from './merge'
import { emptyRecord, type ReadingRecord } from './record'
import { readFile, settleDays, writeFile, type Child } from './saved-file'
import { jan } from './test-catalog'

/** Nothing may be left out, so a new field that is not added here fails the type check. */
type Full<T> = T extends object ? { [K in keyof T]-?: Full<T[K]> } : T

/** Every field there is, each with a value of its own. Made up: no child has it. */
const full: Full<ReadingRecord> = {
  startingCheckOn: jan(1),
  patterns: {
    sh: {
      metOn: jan(2),
      metBy: 'lesson',
      finishedOn: jan(3),
      practicedOn: jan(4),
      checkedOn: jan(5),
      mixedOn: jan(6),
      broughtBackOn: jan(7),
      steps: 3,
      gapFrom: jan(8),
      passedCheck: true,
      knownOn: jan(9),
      checks: 4,
      missedChecks: 3,
      missedInLesson: ['spelling ship'],
      alikesMet: ['sea', 'tail'],
      place: { on: jan(10), stepsDone: 2, chains: [1, 0], twoMoves: [3, 0], soundAlikes: [1, 4], misses: { pair: 1, chain: 2 }, missed: ['pair hop', 'chain hope', 'chain rope'] },
      wantsPractice: true,
      readings: ['sh-1', 'sh-2'],
      misreadings: 1,
    },
  },
  sentences: { 'sh-1': { lastReadOn: jan(11), rightOn: jan(12) } },
  stories: { early: { finishedOn: jan(13), lastReadOn: jan(14), broughtBack: ['sh'] } },
  bookmarks: { late: { page: 2 } },
  trickyWords: { said: jan(15) },
  trickyWordChecks: { said: { steps: 2, gapFrom: jan(16), checkedOn: jan(17), practicedOn: jan(18), wantsPractice: true } },
  wordsMade: { ship: jan(19) },
  pagesWritten: [{ id: 'one', who: 'fox', relation: 'in', place: 'tub', on: jan(29) }],
  readAtPond: { sh: 5 },
  checksInARow: { on: jan(20), count: 2 },
  letters: { chosen: { on: jan(21), learning: true }, found: { m: jan(22) }, finished: { 's-t': jan(23) }, playedOn: { 's-t': jan(24) }, asked: { s: { on: jan(25), misses: 2, missedOn: jan(26) } }, reading: { on: jan(27), misses: 3, missedOn: jan(28) } },
  readToMe: { one: { on: jan(30), heard: 'words', hard: ['ship'] } },
}
const child: Full<Child> = { id: 'one', name: 'One', addedOn: jan(1), grades: ['K', '1'], storyGrades: ['2'], record: full }

/** The same places in the record with only what must be there, as an older app or a copy that did less would have. */
const bare: ReadingRecord = {
  ...emptyRecord(),
  patterns: { sh: { metOn: jan(2), metBy: 'lesson', steps: 9, gapFrom: jan(30), passedCheck: false, wantsPractice: false, readings: [], misreadings: 0 } },
  sentences: { 'sh-1': { lastReadOn: jan(30) } },
  trickyWords: { said: jan(15) },
  trickyWordChecks: { said: { steps: 9, gapFrom: jan(30), wantsPractice: false } },
}

describe('a record with every field filled in', () => {
  it('is the same after it is saved and opened again', () => {
    expect(readFile(writeFile({ children: [child], current: 'one' }))).toEqual({ file: { children: [child], current: 'one' } })
  })

  it('is the same after its days are settled, once they have all passed', () => {
    expect(settleDays(full, jan(31))).toEqual(full)
  })

  it('has no day left in the future after its days are settled', () => {
    const settled = settleDays(full, '2026-12-31')
    // A place to go on from counts only on its own day, so that one is left as it is.
    const { place, ...pattern } = settled.patterns.sh!
    expect(place).toEqual(full.patterns.sh!.place)
    expect(JSON.stringify({ ...settled, patterns: { sh: pattern } })).not.toContain('2027-')
  })

  it('is the same after it is joined with itself, or with an empty one', () => {
    for (const other of [full, emptyRecord()]) {
      expect(mergeRecords(full, other)).toEqual(full)
      expect(mergeRecords(other, full)).toEqual(full)
    }
  })

  it('loses no field when it is joined with a copy that got further but has fewer of them', () => {
    for (const joined of [mergeRecords(full, bare), mergeRecords(bare, full)]) {
      expect(Object.keys(joined).sort()).toEqual(Object.keys(full).sort())
      // Where a sitting stopped goes with the copy that got further.
      const { place: _, ...kept } = full.patterns.sh!
      expect(Object.keys(joined.patterns.sh!).sort()).toEqual(Object.keys(kept).sort())
      expect(joined.sentences['sh-1']).toEqual({ lastReadOn: jan(30), rightOn: jan(12) })
      expect(Object.keys(joined.trickyWordChecks!.said!).sort()).toEqual(Object.keys(full.trickyWordChecks.said!).sort())
    }
  })
})
