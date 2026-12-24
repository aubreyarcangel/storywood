import { expect, it } from 'vitest'
import { draftParts, liveSite } from './drafts'

const approved = (file: string) => ({ file, approval: 'approved' })
const draft = (file: string) => ({ file, approval: 'draft' })

it('leaves out drafts that can be missing, and builds', () => {
  const files = [approved('lines.json'), approved('patterns/sh.json'), draft('patterns/ou.json'), draft('stories/a-story.json'), draft('pieces.json')]
  expect(liveSite(files)).toEqual({ leftOut: ['patterns/ou.json', 'stories/a-story.json', 'pieces.json'], stops: [] })
})

it('does not build while wording every screen needs is a draft', () => {
  const files = [approved('patterns/sh.json'), draft('lines.json'), draft('stories/lines.json')]
  expect(liveSite(files).stops).toEqual(['lines.json is a draft', 'stories/lines.json is a draft'])
})

it('does not build with no pattern to learn', () => {
  expect(liveSite([draft('patterns/sh.json'), approved('stories/a-story.json')]).stops).toEqual(['no pattern is approved'])
})

it('does not build when an approved pattern has no approved sentence', () => {
  const pattern = (...approvals: string[]) => ({ ...approved('patterns/sh.json'), sentences: approvals.map((approval, i) => ({ id: `sh-${i}`, approval })) })
  expect(liveSite([pattern('draft', 'draft')]).stops).toEqual(['patterns/sh.json has no approved sentence'])
  expect(liveSite([pattern('draft', 'approved')]).stops).toEqual([])
})

it('names the draft parts of an approved pattern', () => {
  const sentences = [{ id: 'sh-1', approval: 'approved' }, { id: 'sh-2', approval: 'draft' }, { id: 'sh-3' }]
  const names = (approval: string) => draftParts('patterns/sh.json', { approval, sentences, closeWords: { approval: 'draft' } }).map(({ file }) => file)
  expect(names('approved')).toEqual(['patterns/sh.json (sh-2)', 'patterns/sh.json (sh-3)', 'patterns/sh.json (close words)'])
  expect(names('draft')).toEqual([])
})
