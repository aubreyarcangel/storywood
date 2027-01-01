import { expect, it } from 'vitest'
import { allPatterns } from '../../content/patterns'
import { checkQuestions } from '../check/questions'
import { addToRecord, emptyRecord, type ReadingRecord } from '../../record'
import { alikesIn, planSteps } from '../pattern/plan'
import { asMet } from './asMet'

const alikes = allPatterns.find(({ soundAlikes }) => soundAlikes)!
const inOrder = <T,>(items: readonly T[]) => [...items]
/** The record after lessons on words that sound the same, by a child who has also made every word of every other lesson. */
const catalog = { patterns: allPatterns, sentences: [], stories: [] }
const day = '2026-01-01'
const everyWord = allPatterns.filter(({ soundAlikes }) => !soundAlikes).flatMap(({ words }) => words.map(({ text }) => text))
const start = everyWord.reduce((record, word) => addToRecord(record, { type: 'word made', word }, catalog, day), emptyRecord())
const sitting = (record: ReadingRecord) => alikesIn(planSteps({ pattern: alikes, warmUpFrom: [], sentence: undefined, isTaught: () => true, alikesMet: record.patterns[alikes.id]?.alikesMet, shuffle: inOrder }))
const finish = (record: ReadingRecord) => addToRecord(record, { type: 'pattern finished', pattern: alikes.id, alikesMet: sitting(record).map(([first]) => first.word.text) }, catalog, day)

// The later checks once asked about *here* and *won* before the child had heard what either means. Then they counted *hair* and *right* as met
// because other lessons make those words, so *write* was asked about all the same.
it('asks later only about words that sound the same whose meaning the child has heard', () => {
  let record = start
  for (const pairs of [5, 10, 11]) {
    const heard = sitting(record).flat().map(({ word }) => word.text)
    record = finish(record)
    const later = asMet(alikes, record)
    const met = later.soundAlikes!.pairs.flat().map(({ word }) => word.text)
    expect(later.soundAlikes!.pairs).toHaveLength(pairs)
    expect(met).toEqual(expect.arrayContaining(heard))
    for (let round = 0; round < 10; round++) {
      const asked = checkQuestions(later, round).flatMap((one) => (one.kind === 'gap' ? one.pair.map(({ word }) => word.text) : one.kind === 'spelling' ? [one.spelling.word.text] : []))
      expect(met).toEqual(expect.arrayContaining(asked))
    }
  }
})

it('leaves every other lesson, and one not begun yet, as it is', () => {
  for (const pattern of allPatterns) expect(asMet(pattern, start)).toBe(pattern)
})

// The right answers once went left, right, left, right in every check.
it('puts the right word of a gap on both sides in no order a child could follow', () => {
  const sides = Array.from({ length: 8 }, (_, round) => checkQuestions(alikes, round).flatMap((one) => (one.kind === 'gap' ? [one.pair.indexOf(one.asked)] : [])))
  const asked = new Set(Array.from({ length: 11 }, (_, round) => checkQuestions(alikes, round)).flat().flatMap((one) => (one.kind === 'gap' ? [one.asked.word.text] : [])))
  expect(new Set(sides.flat())).toEqual(new Set([0, 1]))
  expect(asked.size).toBeGreaterThan(alikes.soundAlikes!.pairs.length)
  expect(sides.map(String)).toContain('0,1,0,1')
  expect(sides.map(String)).toContain('1,0,1,0')
})
