import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { type ContentFile, contentFiles, liveSite } from '../../scripts/drafts'
import { type Content, onLiveSite } from './live'
import { allPatterns, allSentences } from './patterns'
import { allPieces } from './pieces'
import { OPTIONAL } from './ready'
import { allStories } from './stories'

const files = contentFiles()
const everything: Content = { patterns: allPatterns, sentences: allSentences, stories: allStories, pieces: allPieces }

type State = Partial<Pick<ContentFile, 'approval' | 'waitsFor'>>
/** The real content with some patterns and stories in another state, by id, once as the site reads it and once as the report does. */
function both(changes: Readonly<Record<string, State>>) {
  const change = <T extends { id: string }>(one: T) => ({ ...one, ...changes[one.id] }) as T
  const site = onLiveSite({ ...everything, patterns: allPatterns.map(change), stories: allStories.map(change) })
  const { leftOut } = liveSite(files.map((file) => ({ ...file, ...changes[/^(?:patterns|stories)\/(.*)\.json$/.exec(file.file)?.[1] ?? ''] })))
  const isIn = (file: string) => !leftOut.some((line) => line === file || line.startsWith(`${file} (waits`))
  return {
    site: { patterns: site.patterns.map(({ id }) => id), stories: site.stories.map(({ id }) => id) },
    report: {
      patterns: allPatterns.map(({ id }) => id).filter((id) => isIn(`patterns/${id}.json`)),
      stories: allStories.map(({ id }) => id).filter((id) => isIn(`stories/${id}.json`)),
    },
  }
}

describe('the live site and the report on drafts', () => {
  const [early, late] = [allPatterns[20]!.id, allPatterns.at(-1)!.id]
  const story = allStories[0]!.id
  it.each<[string, Record<string, State>]>([
    ['as the content is now', {}],
    ['with nothing waiting', Object.fromEntries(allStories.map(({ id }) => [id, { waitsFor: undefined }]))],
    ['with an early pattern waiting', { [early]: { waitsFor: 'pictures' } }],
    ['with an early pattern a draft', { [early]: { approval: 'draft' } }],
    ['with the last pattern a draft', { [late]: { approval: 'draft' } }],
    ['with a story a draft', { [story]: { approval: 'draft' } }],
  ])('agree %s', (_, changes) => {
    const { site, report } = both(changes)
    expect(site).toEqual(report)
  })

  it('leaves out what is a draft and everything after a pattern that waits', () => {
    expect(both({ [early]: { waitsFor: 'pictures' } }).site.patterns).toEqual(allPatterns.slice(0, 20).map(({ id }) => id))
    expect(both({ [story]: { approval: 'draft' } }).site.stories).not.toContain(story)
  })
})

// The report says such a draft is left out, so it must be hidden by the code that uses it.
it.each(OPTIONAL)('asks whether %s is shown', (file) => {
  const code = readdirSync('src/content').filter((name) => name.endsWith('.ts') && !name.endsWith('.test.ts') && name !== 'optional.ts' && name !== 'ready.ts')
  const asks = new RegExp(`is(Shown|Live)\\('${file.replace('.', '\\.')}'\\)`)
  expect(code.some((name) => asks.test(readFileSync(`src/content/${name}`, 'utf8')))).toBe(true)
})

// The report passes over a file that does not say, so what is in it would go live unread.
it('has an approval in every file of content', () => {
  const written = readdirSync('content', { recursive: true, encoding: 'utf8' }).filter((name) => name.endsWith('.json')).map((name) => name.replaceAll('\\', '/'))
  const known = new Set(files.map(({ file }) => file))
  // Only spellings. What uses a word has an approval of its own.
  expect(written.filter((name) => !known.has(name))).toEqual(['words.json'])
})
