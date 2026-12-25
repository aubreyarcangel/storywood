import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { liveSite, readFile, type Written } from '../../scripts/drafts'
import { OPTIONAL, type OptionalFile } from './ready'

const folder = join(import.meta.dirname, '../../content')
const content = new Map(
  readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.json'))
    .map((file) => [file.replaceAll('\\', '/'), JSON.parse(readFileSync(join(folder, file), 'utf8')) as Written]),
)
const inside = (part: string) => [...content].filter(([file]) => file.startsWith(part) && file !== 'stories/lines.json')
const patternFiles = inside('patterns/').sort(([, a], [, b]) => a.order! - b.order!)
const letterFiles = inside('letters/').sort(([, a], [, b]) => a.order! - b.order!)
const storyFiles = inside('stories/')

type Changes = Readonly<Record<string, Partial<Written>>>

afterEach(() => {
  vi.unstubAllGlobals()
  vi.resetModules()
})

/** The app's own content modules, as the live site or a preview has them, with some files changed. */
async function open(changes: Changes, showDrafts = false) {
  vi.resetModules()
  vi.stubGlobal('__SHOW_DRAFTS__', showDrafts)
  for (const [file, change] of Object.entries(changes)) vi.doMock(join(folder, file), () => ({ default: { ...content.get(file), ...change } }))
  const [index, { stories }, lines, building, meanings, practice, letters, letterStart, garden] = await Promise.all([
    import('./index'), import('./stories'), import('./lines'), import('./building'), import('./meanings'), import('./tricky-word-practice'), import('./letters'), import('./letter-start'), import('./garden'),
  ])
  for (const file of Object.keys(changes)) vi.doUnmock(join(folder, file))
  // Whether the patterns shown still have this part, where any of them was written with it.
  const keeps = (part: 'teaching' | 'splitting') => index.patterns.some((one) => one[part]) || !index.patterns.some(({ id }) => content.get(`patterns/${id}.json`)?.[part])
  const shows: Record<OptionalFile, boolean> = {
    'pieces.json': index.pieces.who.length + index.pieces.places.length > 0,
    'cheers.json': lines.cheers.length > 0,
    'build-sentences.json': building.canBuild,
    'tricky-word-practice.json': practice.allTrickyWordPractice.some(({ tricky }) => practice.practiceFor(tricky.word.text)),
    'lesson-lines.json': keeps('teaching'),
    'splitting-lines.json': keeps('splitting'),
    'mix-lines.json': lines.mixLines !== undefined,
    'reading-sheets.json': lines.showSheets,
    'word-book-lines.json': lines.showsWordBook,
    'word-meanings.json': meanings.explained.length > 0,
    'letter-lines.json': letters.showsLetterLines,
    'letter-start-lines.json': letterStart.showsLetterStartLines,
    'garden-lines.json': garden.showsGardenLines,
  }
  return { index, stories, shows, letterLessons: letters.letterLessons }
}

/** What a child cannot find on the live site, by the names the report uses. */
async function hidden(changes: Changes): Promise<string[]> {
  const { index, stories, shows, letterLessons } = await open(changes)
  const missing = (file: string, written: Written): string[] => {
    const { id, closeWords, teaching, splitting, sentences = [] } = { ...written, ...changes[file] } as Written & { id: string; closeWords?: { sets: unknown[] } }
    const pattern = index.patterns.find((one) => one.id === id)
    if (!pattern) return [file]
    const parts = sentences.map((sentence) => sentence.id).filter((sentence) => !index.sentences.some((one) => one.id === sentence))
    if (closeWords?.sets.length && pattern.closeWords.sets.length === 0) parts.push('close words')
    if (teaching && !pattern.teaching && shows['lesson-lines.json']) parts.push('teaching')
    if (splitting && !pattern.splitting && shows['splitting-lines.json']) parts.push('splitting')
    return parts.map((part) => `${file} (${part})`)
  }
  return [
    ...OPTIONAL.filter((file) => !shows[file]),
    ...patternFiles.flatMap(([file, written]) => missing(file, written)),
    ...letterFiles.map(([file]) => file).filter((file) => !letterLessons.some(({ id }) => file === `letters/${id}.json`)),
    ...storyFiles.map(([file]) => file).filter((file) => !stories.some(({ id }) => file === `stories/${id}.json`)),
  ].sort()
}

/** What the report says is left out, without its reasons, and without the parts of a pattern that is left out itself. */
function reported(changes: Changes): string[] {
  const { leftOut } = liveSite([...content].flatMap(([file, written]) => readFile(file, { ...written, ...changes[file] })))
  const names = leftOut.map((line) => line.replace(/ \(waits for .*\)$/, ''))
  return names.filter((name) => !names.some((other) => name.startsWith(`${other} (`))).sort()
}

const has = (part: 'teaching' | 'splitting') => patternFiles.find(([, written]) => written[part])!
const [early] = patternFiles[20]!
const [last] = patternFiles.at(-1)!
const [first, firstPattern] = patternFiles[0]!
const [taught, { teaching }] = has('teaching')
const [split, { splitting }] = has('splitting')
const [story] = storyFiles.find(([, { approval, waitsFor }]) => approval === 'approved' && !waitsFor)!
const draft = { approval: 'draft' }

/** The first letter lesson. The live site has none while it is a draft. */
const [FIRST_LETTERS] = letterFiles[0]!
/** Every letter lesson approved, to change one of. */
const letterYes: Changes = Object.fromEntries(letterFiles.map(([file]) => [file, { approval: 'approved' }]))

describe('the live site and the report on drafts', () => {
  it.each<[string, Changes, string[]]>([
    ['as the content is now', {}, []],
    ['with an early pattern waiting', { [early]: { waitsFor: 'pictures' } }, patternFiles.slice(20).map(([file]) => file)],
    ['with an early pattern a draft', { [early]: draft }, patternFiles.slice(20).map(([file]) => file)],
    ['with the last pattern a draft', { [last]: draft }, [last]],
    ['with a letter lesson a draft', { ...letterYes, 'letter-lines.json': { approval: 'approved' }, [letterFiles[4]![0]]: draft }, letterFiles.slice(4).map(([file]) => file)],
    ['with a story a draft', { [story]: draft }, [story]],
    ['with a story waiting', { [story]: { waitsFor: 'pictures' } }, [story]],
    ['with a sentence a draft', { [first]: { sentences: firstPattern.sentences!.map((one, i) => (i === 1 ? { ...one, ...draft } : one)) } }, [`${first} (${firstPattern.sentences![1]!.id})`]],
    ['with close words a draft', { [first]: { closeWords: { ...firstPattern.closeWords, ...draft } } }, [`${first} (close words)`]],
    ['with teaching a draft', { [taught]: { teaching: { ...teaching, ...draft } } }, [`${taught} (teaching)`]],
    ['with splitting a draft', { [split]: { splitting: { ...splitting, ...draft } } }, [`${split} (splitting)`]],
    ...OPTIONAL.map((file): [string, Changes, string[]] => [`with ${file} a draft`, { [file]: draft }, [file]]),
    ...OPTIONAL.map((file): [string, Changes, string[]] => [`with ${file} waiting`, { [file]: { waitsFor: 'pictures' } }, [file]]),
  ])('agree %s', async (_, changes, leftOut) => {
    const site = await hidden(changes)
    expect(site).toEqual(expect.arrayContaining(leftOut))
    expect(site).toEqual(reported(changes))
  })
})

it('shows every draft away from the live site', async () => {
  const { index, stories, shows } = await open({ [early]: draft, [story]: draft, ...Object.fromEntries(OPTIONAL.map((file) => [file, draft])) }, true)
  expect(index.patterns).toHaveLength(patternFiles.length)
  expect(index.sentences).toHaveLength(patternFiles.flatMap(([, { sentences = [] }]) => sentences).length)
  expect(stories).toHaveLength(storyFiles.length)
  expect(OPTIONAL.filter((file) => !shows[file])).toEqual([])
})

// The report passes over a file that does not say, so what is in it would go live unread.
it('has an approval in every file of content', () => {
  // Only spellings. What uses a word has an approval of its own.
  expect([...content].filter(([file, written]) => readFile(file, written).length === 0).map(([file]) => file)).toEqual(['words.json'])
})

it('has no letter garden on the live site while any of what it needs is a draft', async () => {
  const files = ['garden-lines.json', 'letter-lines.json', FIRST_LETTERS]
  const shows = async (drafts: readonly string[]) => {
    vi.resetModules()
    vi.stubGlobal('__SHOW_DRAFTS__', false)
    for (const file of files) vi.doMock(join(folder, file), () => ({ default: { ...content.get(file), ...(drafts.includes(file) ? draft : { approval: 'approved' }) } }))
    const { showsGarden } = await import('./garden')
    for (const file of files) vi.doUnmock(join(folder, file))
    return showsGarden
  }
  expect(await shows([])).toBe(true)
  for (const file of files) expect(await shows([file]), file).toBe(false)
})

it('has the letter lessons before the first draft on the live site, and none while the lines of all of them are a draft', async () => {
  const has = async (changes: Changes) => {
    vi.resetModules()
    vi.stubGlobal('__SHOW_DRAFTS__', false)
    for (const [file, change] of Object.entries(changes)) vi.doMock(join(folder, file), () => ({ default: { ...content.get(file), ...change } }))
    const { findLetterLesson, letterLessons } = await import('./letters')
    for (const file of Object.keys(changes)) vi.doUnmock(join(folder, file))
    return letterLessons.filter(({ id }) => findLetterLesson(id)).map(({ id }) => id)
  }
  const yes = { approval: 'approved' }
  expect(await has({ ...letterYes, 'letter-lines.json': yes })).toHaveLength(12)
  expect(await has({ ...letterYes, 'letter-lines.json': draft })).toEqual([])
  expect(await has({ ...letterYes, 'letter-lines.json': yes, 'letters/p-i.json': draft })).toEqual(['a-m', 's-t'])
  expect(await has({ ...letterYes, 'letter-lines.json': yes, [FIRST_LETTERS]: draft })).toEqual([])
})

it('asks no grown-up about reading on the live site until everything the answer leads to is approved', async () => {
  const asks = async (changes: Changes) => {
    vi.resetModules()
    vi.stubGlobal('__SHOW_DRAFTS__', false)
    for (const [file, change] of Object.entries(changes)) vi.doMock(join(folder, file), () => ({ default: { ...content.get(file), ...change } }))
    const { showsLetterStart } = await import('./letter-start')
    for (const file of Object.keys(changes)) vi.doUnmock(join(folder, file))
    return showsLetterStart
  }
  const all = ['letter-start-lines.json', 'garden-lines.json', 'letter-lines.json', FIRST_LETTERS]
  const but = (one?: string) => Object.fromEntries(all.map((file) => [file, { approval: file === one ? 'draft' : 'approved' }]))
  expect(await asks(but())).toBe(true)
  for (const file of all) expect(await asks(but(file)), file).toBe(false)
})
