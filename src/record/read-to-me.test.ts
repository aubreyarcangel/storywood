import { describe, expect, it } from 'vitest'
import { mergeRecords } from './merge'
import type { RecordEvent } from './record'
import { catalog, check, finished, found, jan, play } from './test-catalog'
import { suggest, trickyWordBack } from './offer'

const heard = (hard: Record<string, string | undefined>, rest: Partial<Extract<RecordEvent, { type: 'read to me' }>> = {}): RecordEvent => ({
  type: 'read to me', check: 'one', heard: 'all', hard: Object.keys(hard), patterns: Object.values(hard).flatMap((id) => id ?? []), ...rest,
})
const all = found('short-a', 'short-vowels', 'sh', 'a_e')
const waiting = (record: ReturnType<typeof play>) => Object.keys(record.patterns).filter((id) => record.patterns[id]!.wantsPractice)

describe('a child reads to a grown-up', () => {
  it('brings back the lesson behind one hard word, and the arrow then leads to it', () => {
    const record = play([[1, all], [2, heard({ crate: 'a_e' })]])
    expect(waiting(record)).toEqual(['a_e'])
    expect(record.readToMe).toEqual({ one: { on: jan(2), heard: 'all', hard: ['crate'] } })
    expect(JSON.stringify(suggest(record, catalog, jan(2)))).toContain('a_e')
  })

  it('brings back two at most: the one behind the most hard words, and then the one taught first', () => {
    expect(waiting(play([[1, all], [2, heard({ crate: 'a_e', came: 'a_e', swish: 'sh', cap: 'short-a' })]])).sort()).toEqual(['a_e', 'short-a'])
  })

  it('counts those that wait already, and adds nothing to two', () => {
    const before: [number, RecordEvent][] = [[1, all], [2, check('sh', 2, 4)], [2, check('a_e', 2, 4)]]
    expect(waiting(play([...before, [3, heard({ cap: 'short-a' })]])).sort()).toEqual(['a_e', 'sh'])
  })

  it('leaves out a lesson that the child has not met, or that a grade button hides', () => {
    expect(waiting(play([[1, found('sh')], [2, heard({ crate: 'a_e' })]]))).toEqual([])
    expect(waiting(play([[1, all], [2, heard({ crate: 'a_e', swish: 'sh' }, { showing: ['sh'] })]]))).toEqual(['sh'])
  })

  it('takes nothing earned away, and earns nothing', () => {
    const before = play([[1, finished('a_e')], [2, check('a_e')]])
    expect(play([[3, heard({ crate: 'a_e' })]], before).patterns.a_e).toMatchObject({ steps: 1, gapFrom: jan(2), passedCheck: true })
    expect(play([[9, heard({})]], before).patterns).toEqual(before.patterns)
  })

  it('asks a hard tricky word again on a later day, if it has been taught', () => {
    const record = play([[1, { type: 'tricky word taught', word: 'they' }], [2, heard({ they: undefined, was: undefined })]])
    expect(record.trickyWordChecks).toEqual({ they: { steps: 0, gapFrom: jan(1), checkedOn: jan(2), wantsPractice: true } })
  })

  it('asks a hard tricky word the next day, however long its gap is', () => {
    const asked = (day: number): [number, RecordEvent] => [day, { type: 'tricky word asked', word: 'they', answer: 'right' }]
    const record = play([[1, { type: 'tricky word taught', word: 'they' }], asked(2), asked(4), asked(8), [9, heard({ they: undefined })]])
    expect(trickyWordBack(record, () => true, jan(9))).toBeUndefined()
    expect(trickyWordBack(record, () => true, jan(10))).toEqual({ word: 'they', how: 'practice' })
  })

  it('keeps the last time when two copies are joined, whichever comes first', () => {
    const [early, late] = [play([[2, heard({ crate: 'a_e' })]]), play([[3, heard({})]])]
    for (const joined of [mergeRecords(early, late), mergeRecords(late, early)]) expect(joined.readToMe!.one!.on).toBe(jan(3))
  })
})
