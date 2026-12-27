import { describe, expect, it } from 'vitest'
import type { Catalog } from './catalog'
import { mergeRecords } from './merge'
import { storiesToRead, suggest, viewPattern } from './offer'
import { addToRecord, withParts, type ReadingRecord, type RecordEvent } from './record'
import { openSaving } from './save'
import { writeFile } from './saved-file'
import { catalog as before, check, finished, found, jan, play as playBefore, sentence, taught } from './test-catalog'

// Two single vowels were made after children had already learned the pattern that mixes them.
const PARTS = ['short-i', 'short-o']
const catalog: Catalog = {
  patterns: [
    { id: 'short-a' },
    ...PARTS.map((id) => ({ id, partOf: 'short-vowels' })),
    ...before.patterns.filter(({ id }) => id !== 'short-a'),
  ],
  sentences: [
    ...PARTS.flatMap((id) => [1, 2, 3, 4].map((n) => ({ id: `${id}-${n}`, home: id, patterns: [id], asks: [id], trickyWords: [] }))),
    ...before.sentences,
  ],
  stories: [],
}
const play = (days: readonly [number, RecordEvent][], from: ReadingRecord) =>
  days.reduce((record, [n, event]) => addToRecord(record, event, catalog, jan(n)), from)
const metNow = (record: ReadingRecord) => Object.keys(record.patterns).sort()

const learnedBefore = playBefore([[1, finished('short-a')], [2, finished('short-vowels')], [3, finished('sh')]])

describe('patterns that are part of one the child has', () => {
  it('counts them as met, and leaves everything else as it was', () => {
    const now = withParts(learnedBefore, catalog, jan(10))
    expect(metNow(now)).toEqual(['sh', 'short-a', 'short-i', 'short-o', 'short-vowels'])
    expect(now.patterns).toMatchObject(learnedBefore.patterns)
    expect(viewPattern(now, 'short-i', jan(10))).toEqual({ state: 'met', creature: 'egg', flowers: 0, checkDue: false, wantsPractice: false })
    expect(viewPattern(now, 'short-i', jan(11)).checkDue).toBe(true)
    expect(withParts(now, catalog, jan(11))).toBe(now)
  })

  it('counts them for a child whose starting check found the later pattern before they were made', () => {
    expect(metNow(withParts(playBefore([[1, found('short-a', 'short-vowels')]]), catalog, jan(10)))).toContain('short-i')
  })

  it('waits until a lesson that was begun is finished', () => {
    const begun = playBefore([[1, taught('short-vowels')]])
    expect(withParts(begun, catalog, jan(10))).toBe(begun)
    expect(metNow(play([[10, finished('short-vowels')]], begun))).toEqual(['short-i', 'short-o', 'short-vowels'])
  })

  it('leaves out one that the starting check asked about and the child missed', () => {
    const now = play([[1, found('short-a', 'short-i', 'short-vowels')], [2, finished('sh')]], playBefore([]))
    expect(metNow(now)).toEqual(['sh', 'short-a', 'short-i', 'short-vowels'])
  })

  it('leaves out a missed one even when the others were lessons', () => {
    const learned = play([[1, finished('short-a')], [2, finished('short-i')]], playBefore([]))
    expect(metNow(play([[5, found('short-vowels')]], learned))).toEqual(['short-a', 'short-i', 'short-vowels'])
  })

  it('does nothing for a child who learns them in order', () => {
    const now = play([[1, finished('short-a')], [1, finished('short-i')]], playBefore([]))
    expect(metNow(now)).toEqual(['short-a', 'short-i'])
    expect(suggest(now, { ...catalog, sentences: [] }, jan(2))).toMatchObject({ pattern: 'short-a', why: 'check' })
  })
})

describe('what the pointer offers then', () => {
  it('is never the lesson again, and a missed check asks for practice of that one only', () => {
    const now = play([[3, check('short-a')], [3, check('short-vowels')]], withParts(learnedBefore, catalog, jan(3)))
    expect(suggest(now, catalog, jan(3))).toEqual({ activity: 'sentence', sentence: 'sh-1', why: 'read' })
    const missed = play([[4, check('short-i', 3, 3)], [4, check('short-o')]], now)
    expect(suggest(missed, catalog, jan(4))).toEqual({ activity: 'pattern', pattern: 'short-i', why: 'practice' })
    expect(viewPattern(missed, 'short-o', jan(4)).creature).toBe('growing')
  })

  it('puts their easy sentences after all the others', () => {
    const today = 20
    const all = before.patterns.map(({ id }): [number, RecordEvent] => [today, finished(id)])
    const now = withParts(playBefore(all), catalog, jan(today))
    const readNewest = play([1, 2, 3].map((n): [number, RecordEvent] => [today, sentence(`a_e-${n}`)]), now)
    expect(suggest(readNewest, catalog, jan(today))).toMatchObject({ sentence: 'short-a-1' })
    const readAll = play(before.sentences.map(({ id }): [number, RecordEvent] => [today, sentence(id)]), now)
    expect(suggest(readAll, catalog, jan(today))).toMatchObject({ sentence: 'short-i-1' })
  })
})

describe('saving them', () => {
  const file = (record: ReadingRecord, id = 'one') => writeFile({ children: [{ id, name: '', addedOn: jan(1), record }], current: id })
  function device(text?: string) {
    const kept = new Map(text ? [['storywood', text]] : [])
    const clock = { day: 10 }
    const shelf = { getItem: (key: string) => kept.get(key) ?? null, setItem: (key: string, value: string) => void kept.set(key, value) }
    return { clock, open: () => openSaving({ catalog, shelf: () => shelf, now: () => new Date(2027, 0, clock.day, 12) }) }
  }
  const partOf = (saving: ReturnType<typeof openSaving>) => saving.getState().children[0]!.record.patterns['short-i']

  it('counts the wait from the first day, however often the app is opened', () => {
    const { clock, open } = device(file(learnedBefore))
    expect(partOf(open())?.gapFrom).toBe(jan(10))
    clock.day = 12
    expect(partOf(open())?.gapFrom).toBe(jan(10))
  })

  it('counts them when a backup from before is restored', () => {
    const saving = device().open()
    expect(saving.restoreBackup(file(learnedBefore))).toEqual({ restored: 1 })
    expect(partOf(saving)).toMatchObject({ metBy: 'starting check', metOn: jan(2) })
  })

  it('keeps what the child really did, on whichever copy it is', () => {
    const missed = play([[6, check('short-i', 3, 3)]], withParts(learnedBefore, catalog, jan(5)))
    const saving = device(file(learnedBefore)).open()
    saving.restoreBackup(file(missed))
    expect(partOf(saving)).toMatchObject({ wantsPractice: true, checkedOn: jan(6) })
    const opened = withParts(learnedBefore, catalog, jan(10))
    expect(mergeRecords(missed, opened).patterns['short-i']!.wantsPractice).toBe(true)
  })

  it('takes a real lesson over a record made for the child later', () => {
    const real = play([[8, finished('short-i')]], learnedBefore)
    const made = withParts(learnedBefore, catalog, jan(10))
    for (const both of [mergeRecords(real, made), mergeRecords(made, real)]) {
      expect(both.patterns['short-i']).toMatchObject({ metBy: 'lesson', finishedOn: jan(8), gapFrom: jan(8) })
    }
  })

  it('does not ask again for practice that was done later on the day of the miss', () => {
    const missed = play([[4, check('sh', 3, 3)]], learnedBefore)
    const practiced = play([[4, finished('sh')]], missed)
    expect(mergeRecords(missed, practiced).patterns.sh!.wantsPractice).toBe(false)
    expect(mergeRecords(practiced, missed).patterns.sh!.wantsPractice).toBe(false)
  })

  it('keeps the practice that misreading asked for, on whichever copy it is', () => {
    const learned = play([[1, finished('sh')]], playBefore([]))
    const misread = { type: 'sentence answered', sentence: 'sh-1', answer: 'missed', misread: ['sh'] } as RecordEvent
    const missed = play([[5, misread], [6, misread]], learned)
    const played = play([[2, finished('sh')]], learned)
    expect(missed.patterns.sh!.wantsPractice).toBe(true)
    for (const both of [mergeRecords(missed, played), mergeRecords(played, missed)]) expect(both.patterns.sh!.wantsPractice).toBe(true)
  })

  it('keeps the practice asked for on one copy when the other has a single misreading later, or practice the same day', () => {
    const misread = { type: 'sentence answered', sentence: 'sh-1', answer: 'missed', misread: ['sh'] } as RecordEvent
    const learned = play([[1, finished('sh')]], playBefore([]))
    const wants = play([[5, misread], [6, misread]], learned)
    const others = [play([[7, misread]], learned), play([[6, finished('sh')]], learned)]
    for (const other of others)
      for (const both of [mergeRecords(wants, other), mergeRecords(other, wants)]) expect(both.patterns.sh!.wantsPractice).toBe(true)
  })
})

describe('a story for the lessons before the one that mixes them', () => {
  const story = (id: string, patterns: string[]) => ({ id, patterns, trickyWords: [] })
  const early = { outgrownWith: 'short-vowels' }
  const withStories: Catalog = {
    ...catalog,
    stories: [{ ...story('first', ['short-a']), ...early }, { ...story('second', ['short-a', 'short-i']), ...early }, story('later', ['short-a', 'short-vowels'])],
  }
  const toRead = (record: ReadingRecord, from = withStories) => storiesToRead(record, from, jan(20))
  const past = withParts(learnedBefore, catalog, jan(10))

  it('is offered as soon as its own lessons are done', () => {
    const one = play([[1, finished('short-a')]], playBefore([]))
    expect(toRead(one)).toEqual(['first'])
    expect(toRead(play([[2, finished('short-i')]], one))).toEqual(['first', 'second'])
  })

  it('comes last for a child who is past them, also with the grade of those lessons turned off', () => {
    expect(toRead(past)).toEqual(['later', 'first', 'second'])
    const onlySh = { ...withStories, patterns: withStories.patterns.filter(({ id }) => id === 'sh') }
    expect(toRead(past, onlySh)).toEqual(['later', 'first', 'second'])
  })

  it('is not what the pointer asks for then, also with every other story read', () => {
    // Two checks on a day that a story takes the place of the others.
    const checked = play([[20, check('short-a')], [20, check('sh')]], past)
    const asked = (stories: Catalog['stories']) => suggest(checked, { ...withStories, stories }, jan(20))
    expect(asked(withStories.stories)).toMatchObject({ story: 'later' })
    expect(asked(withStories.stories.slice(0, 2))?.activity).not.toBe('story')
  })

  it('is not the one to read again while there is another', () => {
    const readOn = (day: number) => ({ finishedOn: jan(day), lastReadOn: jan(day) })
    const checked = play([[20, check('short-a')], [20, check('sh')]], past)
    const again = (stories: ReadingRecord['stories']) => suggest({ ...checked, stories }, withStories, jan(20))
    expect(again({ first: readOn(4), second: readOn(5), later: readOn(12) })).toEqual({ activity: 'story', story: 'later', why: 'read again' })
    expect(suggest({ ...checked, stories: { first: readOn(4) } }, { ...withStories, stories: withStories.stories.slice(0, 1) }, jan(20))).toEqual({ activity: 'story', story: 'first', why: 'read again' })
  })

  it('comes first again while the lesson that mixes them rests', () => {
    const missed = [11, 12, 13].flatMap((n): [number, RecordEvent][] => [[n, check('short-vowels', 0, 6)], [n, finished('short-vowels')]]).slice(0, -1)
    expect(storiesToRead(play(missed, past), withStories, jan(14))).toEqual(['first', 'second'])
  })
})
