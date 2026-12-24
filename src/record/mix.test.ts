import { describe, expect, it } from 'vitest'
import { mergeRecords } from './merge'
import { CHECKS_BEFORE_A_MIX, DAYS_BETWEEN_MIXES, mixFor, suggest, viewPattern } from './offer'
import { addToRecord, type RecordEvent } from './record'
import { readFile, writeFile } from './saved-file'
import { catalog as plain, check, finished, found, jan, mixed, play, sentence, taught } from './test-catalog'

const catalog = { ...plain, sentences: [], stories: [], mixes: true }
const learned = play([[1, finished('short-a')], [2, finished('short-vowels')], [3, finished('sh')]])

/** A mix with one slip in it, on the pattern named first. */
const slipped = (...patterns: string[]): RecordEvent => ({
  type: 'mix finished',
  answers: patterns.flatMap((pattern, i) => [{ pattern, answer: 'right' as const }, { pattern, answer: i === 0 ? ('missed' as const) : ('right' as const) }]),
})

describe('which patterns a mix asks about', () => {
  it('needs three finished patterns, and none that is only half taught or only found by the starting check', () => {
    const two = play([[1, finished('short-a')], [1, finished('short-vowels')], [1, taught('sh')], [1, found('a_e')]])
    expect(mixFor(two, catalog)).toBeUndefined()
    expect(mixFor(learned, catalog)).toEqual(['short-a', 'short-vowels', 'sh'])
    // Passing its first check hatches one the starting check found.
    expect(mixFor(play([[2, check('a_e')]], two), catalog)).toEqual(['short-a', 'short-vowels', 'a_e'])
  })

  it('has only patterns that show, and none at all while there is no mix to offer', () => {
    expect(mixFor(learned, { ...catalog, patterns: catalog.patterns.filter(({ id }) => id !== 'sh') })).toBeUndefined()
    expect(mixFor(learned, { ...catalog, mixes: false })).toBeUndefined()
  })

  it('starts from the one left alone the longest, with one like it beside it', () => {
    const alike = { ...catalog, patterns: catalog.patterns.map(({ id }) => ({ id, alike: id === 'short-a' ? ['a_e'] : [] })) }
    const four = play([[4, finished('a_e')]], learned)
    expect(mixFor(four, alike)).toEqual(['short-a', 'a_e', 'short-vowels'])
    // The next mix starts with what this one left out.
    expect(mixFor(play([[5, mixed('short-a', 'a_e', 'short-vowels')]], four), alike)?.[0]).toBe('sh')
  })
})

describe('when the lantern offers a mix', () => {
  const offers = (record = learned, day = 4) => suggest(record, catalog, jan(day))

  it('is the third check of a day, once the child has done something else', () => {
    const one = play([[4, check('short-a')]], learned)
    expect(offers(one)).toMatchObject({ why: 'check' })
    const two = play([[4, check('short-vowels')]], one)
    expect(offers(two)?.why).toBe('learn')
    const four = play([[2, finished('u_e')], [4, check('short-a')], [4, check('short-vowels')], [4, finished('a_e')]], learned)
    expect(CHECKS_BEFORE_A_MIX).toBe(2)
    expect(offers(four)).toEqual({ activity: 'mix', why: 'practice' })
  })

  it('comes sooner when no check is due, but not on the day of a lesson it would ask about', () => {
    expect(suggest(play([[1, finished('short-a')], [1, finished('short-vowels')], [1, finished('sh')]]), catalog, jan(1))).not.toMatchObject({ activity: 'mix' })
    const checked = play([[4, check('short-a')], [4, check('short-vowels')], [5, check('sh')], [5, finished('a_e')]], learned)
    expect(offers(checked, 5)).toEqual({ activity: 'mix', why: 'practice' })
  })

  it('waits a week for the next, and counts as one of the four checks a day and of two in a row', () => {
    const after = play([[5, mixed('short-a', 'short-vowels', 'sh')]], learned)
    expect(after.checksInARow).toEqual({ on: jan(5), count: 1 })
    for (let day = 5; day < 5 + DAYS_BETWEEN_MIXES; day++) expect(offers(after, day)).not.toMatchObject({ activity: 'mix' })
    const rested = play([[12, check('short-a')], [12, check('short-vowels')], [12, finished('a_e')]], after)
    expect(offers(rested, 12)).toMatchObject({ activity: 'mix' })
  })
})

describe('what a mix is worth', () => {
  it('is one right reading for a pattern whose check is due, and never a check by itself', () => {
    const after = play([[4, mixed('short-a', 'short-vowels', 'sh')]], learned)
    expect(after.patterns['short-a']).toMatchObject({ steps: 0, readings: [`mix:${jan(4)}`], mixedOn: jan(4) })
    const read = play([[4, sentence('short-a-1')], [4, sentence('short-a-2')]], after)
    expect(read.patterns['short-a']).toMatchObject({ steps: 1, readings: [] })
  })

  it('takes nothing away after a miss, and a second misreading in a row asks for practice', () => {
    const once = play([[4, slipped('short-a', 'short-vowels', 'sh')]], play([[3, check('short-a')]], learned))
    expect(viewPattern(once, 'short-a', jan(4))).toMatchObject({ creature: 'growing', wantsPractice: false })
    expect(once.patterns['short-a']).toMatchObject({ steps: 1, misreadings: 1 })
    expect(once.patterns['short-vowels']).toMatchObject({ misreadings: 0 })
    expect(play([[5, sentence('short-a-1', 'missed')]], once).patterns['short-a']!.wantsPractice).toBe(true)
  })

  it('counts once a day, and only for patterns the child has met', () => {
    const once = play([[4, mixed('short-a', 'short-vowels', 'sh')]], learned)
    expect(addToRecord(once, slipped('short-a', 'short-vowels', 'sh'), catalog, jan(4))).toBe(once)
    expect(play([[4, mixed('a_e')]], learned).patterns.a_e).toBeUndefined()
  })

  it('does not put a check off, and joins with a backup', () => {
    const after = play([[4, mixed('short-a', 'short-vowels', 'sh')]], learned)
    expect(viewPattern(after, 'short-a', jan(4)).checkDue).toBe(true)
    expect(mergeRecords(learned, after).patterns['short-a']!.mixedOn).toBe(jan(4))
    const children = [{ id: 'x', name: 'Ada', addedOn: jan(1), record: after }]
    expect(readFile(writeFile({ children }))).toEqual({ file: { children } })
  })
})
