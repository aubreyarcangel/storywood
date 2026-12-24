import { describe, expect, it } from 'vitest'
import { mergeRecords } from './merge'
import { DAYS_BETWEEN_MIXES, mixFor, suggest, viewPattern } from './offer'
import { addToRecord, type ReadingRecord, type RecordEvent } from './record'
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
    expect(mixFor(two, catalog, jan(6))).toBeUndefined()
    expect(mixFor(learned, catalog, jan(6))).toEqual(['short-a', 'short-vowels', 'sh'])
    // Passing its first check hatches one the starting check found.
    expect(mixFor(play([[2, check('a_e')]], two), catalog, jan(6))).toEqual(['short-a', 'short-vowels', 'a_e'])
  })

  it('has only patterns that show, and none at all while there is no mix to offer', () => {
    expect(mixFor(learned, { ...catalog, patterns: catalog.patterns.filter(({ id }) => id !== 'sh') }, jan(6))).toBeUndefined()
    expect(mixFor(learned, { ...catalog, mixes: false }, jan(6))).toBeUndefined()
  })

  it('starts from the one left alone the longest, with one like it beside it', () => {
    const alike = { ...catalog, patterns: catalog.patterns.map(({ id }) => ({ id, alike: id === 'short-a' ? ['a_e'] : [] })) }
    const four = play([[4, finished('a_e')]], learned)
    expect(mixFor(four, alike, jan(6))).toEqual(['short-a', 'a_e', 'short-vowels'])
    // Not one the child has just worked on.
    expect(mixFor(play([[6, check('a_e')]], four), alike, jan(6))).toEqual(['short-a', 'short-vowels', 'sh'])
    // The next mix starts with what this one left out.
    expect(mixFor(play([[5, mixed('short-a', 'a_e', 'short-vowels')]], four), alike, jan(6))?.[0]).toBe('sh')
  })
})

describe('when the lantern offers a mix', () => {
  // Eight patterns, all finished on the first day, so all are due on the second.
  const ids = Array.from({ length: 8 }, (_, i) => `p${i}`)
  const eight = { ...catalog, patterns: ids.map((id) => ({ id })) }
  const allDue = play(ids.map((id) => [1, finished(id)]))
  const offered = (record: ReadingRecord, day: number, from = eight) => suggest(record, from, jan(day))
  const isMix = (record: ReadingRecord, day: number, from = eight) => offered(record, day, from)?.activity === 'mix'
  /** Follows the lantern for a day, up to its last resorts. What it offered, in order. */
  function day(record: ReadingRecord, on: number, from = eight) {
    const offers: string[] = []
    let after = record
    for (let turn = 0; turn < 8; turn++) {
      const s = offered(after, on, from)!
      const pattern = s.activity === 'pattern' ? s.pattern : ''
      offers.push(s.activity === 'mix' ? 'mix' : s.why)
      const event = s.activity === 'mix' ? mixed(...mixFor(after, from, jan(on))!) : s.why === 'check' ? check(pattern) : finished(pattern)
      after = play([[on, event]], after)
    }
    return offers
  }

  it('is in place of a check, after two of them and something else', () => {
    const offers = day(allDue, 2)
    expect(offers.filter((one) => one === 'check' || one === 'mix')).toEqual(['check', 'check', 'mix', 'check'])
    expect(offers[2]).not.toBe('mix')
    // Without a mix it is just as many.
    expect(day(allDue, 2, { ...eight, mixes: false }).filter((one) => one === 'check')).toHaveLength(4)
  })

  it('is never extra: with fewer checks than fill the day, there is none among them', () => {
    const [a, b, c, ...rest] = ids
    const threeDue = play(rest.map((id) => [2, check(id)]), allDue)
    const twoDone = play([[3, check(a!)], [3, check(b!)], [3, finished('p9')]], threeDue)
    expect(offered(twoDone, 3)).toMatchObject({ pattern: c, why: 'check' })
  })

  it('comes instead of a whole lesson again when nothing else is left, but not on the day of that lesson', () => {
    expect(isMix(play(ids.map((id) => [2, check(id)]), allDue), 3)).toBe(true)
    expect(isMix(allDue, 1)).toBe(false)
  })

  it('waits a week for the next, and counts as one of the four checks a day and of two in a row', () => {
    const after = play([[3, mixed('p0', 'p1', 'p2')]], play(ids.map((id) => [2, check(id)]), allDue))
    expect(after.checksInARow).toEqual({ on: jan(3), count: 1 })
    const quiet = play(ids.map((id) => [4, check(id)]), after)
    for (const on of [5, 6]) expect(isMix(quiet, on)).toBe(false)
    expect(DAYS_BETWEEN_MIXES).toBe(7)
    expect(isMix(play(ids.map((id) => [8, check(id)]), quiet), 10)).toBe(true)
  })

  it('and a check on the same pattern are not on the same day', () => {
    const after = play([[2, mixed(...ids.slice(0, 3))]], allDue)
    expect(offered(after, 2)).toMatchObject({ pattern: 'p3', why: 'check' })
    expect(offered(after, 3)).toMatchObject({ pattern: 'p0', why: 'check' })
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
