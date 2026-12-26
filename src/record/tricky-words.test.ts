import { describe, expect, it } from 'vitest'
import { mergeRecords } from './merge'
import { suggest, trickyWordBack, viewTrickyWord } from './offer'
import type { Answer, ReadingRecord, RecordEvent } from './record'
import { readFile, settleDays, writeFile } from './saved-file'
import { catalog, check, finished, jan, play, sentence } from './test-catalog'

const teach = (word: string): RecordEvent => ({ type: 'tricky word taught', word })
const asked = (word: string, answer: Answer = 'right'): RecordEvent => ({ type: 'tricky word asked', word, answer })
const practiced = (word: string): RecordEvent => ({ type: 'tricky word practiced', word })
const back = (record: ReadingRecord, day: number) => trickyWordBack(record, () => true, jan(day))
const many = ['the', 'is', 'was', 'said', 'of', 'you', 'no', 'are']

describe('a tricky word that comes back', () => {
  it('comes 1, 2 and 4 days apart, built and found in turn, until it is known', () => {
    let record = play([[1, teach('said')]])
    expect(viewTrickyWord(record, 'said')).toEqual({ state: 'met', wantsPractice: false })
    for (const [day, how] of [[2, 'build'], [4, 'find'], [8, 'build']] as const) {
      expect(back(record, day - 1)).toBeUndefined()
      expect(back(record, day)).toEqual({ word: 'said', how })
      expect(viewTrickyWord(record, 'said').state).toBe('met')
      record = play([[day, asked('said')]], record)
    }
    expect(viewTrickyWord(record, 'said').state).toBe('known')
    expect(back(record, 14)).toBeUndefined()
    expect(back(record, 15)).toEqual({ word: 'said', how: 'find' })
  })

  it('takes nothing away after a miss, but is practiced on a later day and asked the day after that', () => {
    const missed = play([[1, teach('said')], [2, asked('said')], [4, asked('said', 'missed')]])
    expect(viewTrickyWord(missed, 'said')).toEqual({ state: 'met', wantsPractice: true })
    expect(back(missed, 4)).toBeUndefined()
    expect(back(missed, 5)).toEqual({ word: 'said', how: 'practice' })
    const again = play([[5, practiced('said')]], missed)
    expect(back(again, 5)).toBeUndefined()
    expect(back(again, 6)).toEqual({ word: 'said', how: 'find' })
  })

  it('decides nothing when it was not heard, not due, or never taught', () => {
    const record = play([[1, teach('said')]])
    expect(play([[2, asked('said', 'unheard')]], record)).toBe(record)
    expect(play([[1, asked('said')], [2, asked('was')], [2, practiced('was')]], record)).toBe(record)
    expect(viewTrickyWord(record, 'was').state).toBe('new')
  })

  it('leaves out a word that has no way to come back', () => {
    expect(trickyWordBack(play([[1, teach('a')]]), (word) => word !== 'a', jan(9))).toBeUndefined()
  })

  it('brings the longest wait first, after any that was missed', () => {
    const record = play([[2, teach('is')], [1, teach('the')], [1, teach('was')], [3, asked('was', 'missed')]])
    expect(back(record, 4)?.word).toBe('was')
    expect(back(play([[4, practiced('was')]], record), 4)?.word).toBe('the')
  })
})

describe('tricky words and the four checks a day', () => {
  const taught = play(many.map((word) => [1, teach(word)]))

  it('brings back six in a day', () => {
    const five = play(many.slice(0, 5).map((word) => [9, asked(word)]), taught)
    expect(back(five, 9)).toBeDefined()
    expect(back(play([[9, asked(many[5]!)]], five), 9)).toBeUndefined()
  })

  it('counts them together as one check', () => {
    const lessons = catalog.patterns.map(({ id }): [number, RecordEvent] => [1, finished(id)])
    const read: [number, RecordEvent][] = [[9, sentence('sh-1')]]
    const story: [number, RecordEvent] = [8, { type: 'story finished', story: 'early', answers: ['right', 'right', 'right'] }]
    const three = play([...lessons, story, [9, check('short-a')], [9, check('short-vowels')], [9, check('sh')], ...read], taught)
    expect(suggest(three, catalog, jan(9))).toMatchObject({ why: 'check' })
    expect(suggest(play([[9, asked('the')], [9, asked('is')]], three), catalog, jan(9))).not.toMatchObject({ why: 'check' })
    expect(back(three, 9)).toBeDefined()
    expect(back(play([[9, check('a_e')], ...read], three), 9)).toBeUndefined()
  })

  it('brings none back after two checks and a story, which took the place of the other two', () => {
    const lessons = catalog.patterns.map(({ id }): [number, RecordEvent] => [1, finished(id)])
    const two = play([...lessons, [9, check('short-a')], [9, check('sh')], [9, sentence('sh-1')]], taught)
    expect(back(two, 9)).toBeDefined()
    expect(back(play([[9, { type: 'story finished', story: 'early', answers: ['right', 'right', 'right'] }]], two), 9)).toBeUndefined()
  })

  it('brings none back straight after two checks, and is no break between checks', () => {
    const lessons = catalog.patterns.map(({ id }): [number, RecordEvent] => [1, finished(id)])
    const one = play([...lessons, [9, check('short-a')], [9, asked('the')]], taught)
    expect(back(one, 9)).toBeDefined()
    const two = play([[9, check('sh')]], one)
    expect(back(two, 9)).toBeUndefined()
    expect(suggest(two, catalog, jan(9))).not.toMatchObject({ why: 'check' })
    expect(back(play([[9, sentence('sh-1')]], two), 9)).toBeDefined()
  })
})

describe('keeping how tricky words are going', () => {
  const near = play([[1, teach('said')], [2, asked('said')]])
  const far = play([[4, asked('said')]], near)
  const file = (record: ReadingRecord) => writeFile({ children: [{ id: 'x', name: 'One', addedOn: jan(1), record }] })

  it('comes back the same from a file, and a file from before still opens', () => {
    for (const record of [far, play([[1, teach('said')]])]) expect(readFile(file(record))).toMatchObject({ file: { children: [{ record }] } })
    expect(readFile(file({ ...far, trickyWordChecks: { said: { steps: -1 } as never } }))).toEqual({ problem: 'damaged' })
  })

  it('keeps the further of two copies, and the last day either was tried', () => {
    const missed = play([[5, asked('said', 'missed')]], near)
    expect(mergeRecords(far, missed).trickyWordChecks).toEqual(mergeRecords(missed, far).trickyWordChecks)
    expect(mergeRecords(far, missed).trickyWordChecks?.said).toMatchObject({ steps: 2, checkedOn: jan(5) })
    expect(mergeRecords(near, play([[1, teach('was')]])).trickyWordChecks).toEqual(near.trickyWordChecks)
  })

  it('keeps the last thing that happened to a word when two copies are joined, a miss or its practice', () => {
    const before = play([[1, teach('said')]])
    const missed = play([[2, asked('said', 'missed')]], before)
    const after = play([[3, practiced('said')]], missed)
    for (const [a, b, wantsPractice] of [[before, missed, true], [missed, after, false]] as const) {
      expect(mergeRecords(a, b).trickyWordChecks?.said?.wantsPractice).toBe(wantsPractice)
      expect(mergeRecords(b, a).trickyWordChecks?.said?.wantsPractice).toBe(wantsPractice)
    }
    const alsoBlank = { ...before, trickyWordChecks: { said: { steps: 0, gapFrom: jan(1), wantsPractice: false } } }
    expect(mergeRecords(alsoBlank, missed).trickyWordChecks?.said?.wantsPractice).toBe(true)
    expect(mergeRecords(missed, alsoBlank).trickyWordChecks?.said?.wantsPractice).toBe(true)
  })

  it('moves days after today back to today', () => {
    expect(settleDays(far, jan(3)).trickyWordChecks?.said).toMatchObject({ gapFrom: jan(3), checkedOn: jan(3) })
  })
})
