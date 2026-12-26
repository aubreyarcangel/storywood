import { expect, it } from 'vitest'
import { draftParts, liveSite } from './drafts'

const approved = (file: string) => ({ file, approval: 'approved' })
const draft = (file: string) => ({ file, approval: 'draft' })

it('leaves out drafts that can be missing, and builds', () => {
  const files = [approved('lines.json'), approved('patterns/sh.json'), draft('patterns/ou.json'), draft('stories/a-story.json'), draft('pieces.json'), draft('build-sentences.json'), draft('cheers.json'), draft('tricky-word-practice.json'), draft('lesson-lines.json'), draft('mix-lines.json'), draft('word-book-lines.json')]
  expect(liveSite(files)).toEqual({ leftOut: ['patterns/ou.json', 'stories/a-story.json', 'pieces.json', 'build-sentences.json', 'cheers.json', 'tricky-word-practice.json', 'lesson-lines.json', 'mix-lines.json', 'word-book-lines.json'], stops: [] })
})

it('names a splitting or squeezing part that the owner has not read', () => {
  expect(draftParts('patterns/nt.json', { approval: 'approved', squeezing: { approval: 'draft' } })).toEqual([draft('patterns/nt.json (squeezing)')])
  expect(draftParts('patterns/joined.json', { approval: 'approved', splitting: { approval: 'draft' } })).toEqual([draft('patterns/joined.json (splitting)')])
})

it('does not build while wording every screen needs is a draft', () => {
  const files = [approved('patterns/sh.json'), draft('lines.json'), draft('stories/lines.json')]
  expect(liveSite(files).stops).toEqual(['lines.json is a draft', 'stories/lines.json is a draft'])
})

it('does not build with no pattern to learn', () => {
  expect(liveSite([draft('patterns/sh.json'), approved('stories/a-story.json')]).stops).toEqual(['no pattern is ready'])
})

it('does not build when an approved pattern has no approved sentence', () => {
  const pattern = (...approvals: string[]) => ({ ...approved('patterns/sh.json'), sentences: approvals.map((approval, i) => ({ id: `sh-${i}`, approval })) })
  expect(liveSite([pattern('draft', 'draft')]).stops).toEqual(['patterns/sh.json has no approved sentence'])
  expect(liveSite([pattern('draft', 'approved')]).stops).toEqual([])
})

it('does not build when an approved pattern is in a clearing whose name is a draft', () => {
  const inside = (approval: string) => ({ file: 'patterns/ee.json', approval, clearing: 'long-vowels' })
  const names = (approval: string) => ({ file: 'new-clearing-names.json', approval, names: ['long-vowels'] })
  const sh = approved('patterns/sh.json')
  expect(liveSite([sh, inside('approved'), names('draft')]).stops).toEqual(['patterns/ee.json is in a clearing whose name is a draft'])
  expect(liveSite([sh, inside('approved'), names('approved')]).stops).toEqual([])
  expect(liveSite([sh, inside('draft'), names('draft')]).stops).toEqual([])
})

it('leaves out an approved pattern that waits for its pictures, whatever its clearing', () => {
  const ee = { file: 'patterns/ee.json', approval: 'approved', waitsFor: 'pictures', clearing: 'long-vowels' }
  const names = { file: 'new-clearing-names.json', approval: 'draft', names: ['long-vowels'] }
  expect(liveSite([approved('patterns/sh.json'), ee, names])).toEqual({ leftOut: ['new-clearing-names.json', 'patterns/ee.json (waits for pictures)'], stops: [] })
  expect(liveSite([ee]).stops).toEqual(['no pattern is ready'])
  const unread = { ...ee, sentences: [{ id: 'ee-1', approval: 'draft' }] }
  expect(liveSite([approved('patterns/sh.json'), unread, names]).stops).toEqual([])
})

it('leaves out a story until every pattern it uses is live', () => {
  const story = { ...approved('stories/a-story.json'), patterns: ['sh', 'ee'] }
  const ee = approved('patterns/ee.json')
  expect(liveSite([approved('patterns/sh.json'), { ...ee, waitsFor: 'pictures' }, story]).leftOut).toEqual(['patterns/ee.json (waits for pictures)', 'stories/a-story.json (waits for ee)'])
  expect(liveSite([approved('patterns/sh.json'), ee, story]).leftOut).toEqual([])
})

it('stops at the first pattern that is not ready, and leaves out the stories after it', () => {
  const files = [
    { ...approved('patterns/sh.json'), order: 1 },
    { ...approved('patterns/ee.json'), order: 2, waitsFor: 'pictures' },
    { ...approved('patterns/ou.json'), order: 3 },
    { ...approved('stories/a-story.json'), patterns: ['sh', 'ou'] },
  ]
  expect(liveSite(files)).toEqual({ leftOut: ['patterns/ee.json (waits for pictures)', 'patterns/ou.json (waits for the patterns before it)', 'stories/a-story.json (waits for ou)'], stops: [] })
})

it('judges only the patterns that go live', () => {
  const sh = { ...approved('patterns/sh.json'), order: 1 }
  const ee = { ...approved('patterns/ee.json'), order: 2, clearing: 'long-vowels', sentences: [{ id: 'ee-1', approval: 'draft' }] }
  const names = { ...draft('new-clearing-names.json'), names: ['long-vowels'] }
  expect(liveSite([{ ...sh, waitsFor: 'pictures' }, ee, names]).stops).toEqual(['no pattern is ready'])
  const between = { ...approved('patterns/ou.json'), order: 1.5, waitsFor: 'pictures' }
  expect(liveSite([sh, between, ee, names]).stops).toEqual([])
})

it('names the draft parts of an approved pattern', () => {
  const sentences = [{ id: 'sh-1', approval: 'approved' }, { id: 'sh-2', approval: 'draft' }, { id: 'sh-3' }]
  const names = (approval: string) => draftParts('patterns/sh.json', { approval, sentences, closeWords: { approval: 'draft' }, teaching: { approval: 'draft' } }).map(({ file }) => file)
  expect(names('approved')).toEqual(['patterns/sh.json (sh-2)', 'patterns/sh.json (sh-3)', 'patterns/sh.json (close words)', 'patterns/sh.json (teaching)'])
  expect(names('draft')).toEqual([])
})

it('does not take the order of the words on the reading sheets for a place among the patterns', () => {
  const sheets = { ...approved('reading-sheets.json'), order: { sh: ['ship'] } as unknown as number }
  const files = [{ ...approved('patterns/sh.json'), order: 1 }, { ...approved('patterns/ee.json'), order: 2, waitsFor: 'pictures' }, sheets]
  expect(liveSite(files).leftOut).toEqual(['patterns/ee.json (waits for pictures)'])
})

it('does not build while wording every screen needs waits for something', () => {
  const lines = { ...approved('lines.json'), waitsFor: 'pictures' }
  expect(liveSite([approved('patterns/sh.json'), lines])).toEqual({ leftOut: [], stops: ['lines.json waits for pictures'] })
})
