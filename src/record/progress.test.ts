import { expect, it } from 'vitest'
import { progressOf } from './progress'
import { emptyRecord } from './record'
import { catalog, check, finished, found, jan, play, sentence } from './test-catalog'

it('puts every pattern in one place', () => {
  const record = play([
    [1, finished('short-a')],
    [1, finished('short-vowels')],
    [1, found('sh')],
    [2, check('short-a')],
    [4, check('short-a')],
    [8, check('short-a')],
    [8, check('short-vowels', 2, 4)],
  ])
  expect(progressOf(record, catalog)).toMatchObject({
    practice: ['short-vowels'],
    known: ['short-a'],
    learning: ['sh'],
    notMet: ['a_e'],
  })
})

it('asks for practice on a known pattern after a missed check, and puts it back once practiced', () => {
  const known = play([[1, finished('sh')], [2, check('sh')], [4, check('sh')], [8, check('sh')]])
  const missed = play([[15, check('sh', 0, 6)]], known)
  expect(progressOf(missed, catalog)).toMatchObject({ practice: ['sh'], known: [] })
  expect(progressOf(play([[15, finished('sh')]], missed), catalog)).toMatchObject({ practice: [], known: ['sh'] })
})

it('counts each story and sentence once, and only sentences read right', () => {
  const record = play([[1, sentence('sh-1')], [2, sentence('sh-1')], [2, sentence('sh-2', 'missed')]])
  const story = { finishedOn: jan(1), lastReadOn: jan(2) }
  expect(progressOf({ ...record, stories: { early: story } }, catalog)).toMatchObject({ storiesFinished: 1, sentencesRead: 1 })
})

it('starts with everything still to come', () => {
  expect(progressOf(emptyRecord(), catalog)).toMatchObject({ practice: [], known: [], learning: [], notMet: catalog.patterns.map(({ id }) => id) })
})

it('counts a book in chapters once, when every chapter is read', () => {
  const chapters = [1, 2].map((n) => ({ id: `long-${n}`, book: 'long', patterns: ['sh'], trickyWords: [] }))
  const withBook = { ...catalog, stories: [...catalog.stories, ...chapters] }
  const read = { finishedOn: jan(1), lastReadOn: jan(1) }
  const count = (stories: Record<string, typeof read>) => progressOf({ ...emptyRecord(), stories }, withBook).storiesFinished
  expect(count({ 'long-1': read })).toBe(0)
  expect(count({ 'long-1': read, 'long-2': read })).toBe(1)
  expect(count({ 'long-1': read, early: read })).toBe(1)
})
