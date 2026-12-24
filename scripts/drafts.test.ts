import { expect, it } from 'vitest'
import { liveSite } from './drafts'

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
