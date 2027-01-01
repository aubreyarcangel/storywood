import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { liveSite, readFile, type Written } from '../../scripts/drafts'
import { LETTER_LINES, OPTIONAL, type OptionalFile } from './ready'

const folder = join(import.meta.dirname, '../../content')
const content = new Map(
  readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith('.json'))
    .map((file) => [file.replaceAll('\\', '/'), JSON.parse(readFileSync(join(folder, file), 'utf8')) as Written]),
)
const readToLessons = (content.get('read-to-someone.json') as { lessons: object }).lessons
const byBeats = (content.get('spelling-by-beats.json') as { lessons: string[] }).lessons
const inside = (part: string) => [...content].filter(([file]) => file.startsWith(part) && !file.endsWith('/lines.json'))
const patternFiles = inside('patterns/').sort(([, a], [, b]) => a.order! - b.order!)
const letterFiles = inside('letters/')
const storyFiles = inside('stories/')
const bookFiles = inside('chapter-books/')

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
  const [index, { stories }, lines, building, meanings, practice, optional, letters, readTo, { helping }, aloud, { homepage }, { showsWriting }, { chapterBooks }, { readToMeChecks }] = await Promise.all([
    import('./index'), import('./stories'), import('./lines'), import('./building'), import('./meanings'), import('./tricky-word-practice'), import('./optional'), import('./letters'), import('./read-to-someone'), import('./helping'), import('./letter-aloud'), import('./homepage'), import('./writing'), import('./chapter-books'), import('./read-to-me'),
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
    // While none of its lessons is live, nothing on the live site can tell.
    'spelling-by-beats.json': index.patterns.some(({ id }) => byBeats.includes(id)) ? index.patterns.some((one) => one.spellsByBeats) : optional.isShown('spelling-by-beats.json'),
    'mix-lines.json': lines.mixLines !== undefined,
    'skip-lines.json': lines.skipLines !== undefined,
    'reading-sheets.json': lines.showSheets,
    'mixed-sheets.json': lines.mixedSheetFile.sheets.length > 0,
    'word-book-lines.json': lines.showsWordBook,
    'word-meanings.json': meanings.explained.length > 0,
    'letter-lines.json': letters.showsLetters,
    'letter-start-lines.json': letters.showsLetters,
    'garden-lines.json': letters.showsLetters,
    'read-to-someone.json': index.patterns.some(({ id }) => id in readToLessons) ? index.patterns.some(({ id }) => readTo.wordsToReadTo(id).length > 0) : optional.isShown('read-to-someone.json'),
    'helping.json': helping !== undefined,
    'letter-aloud.json': [...aloud.allAloud.keys()].some((id) => aloud.aloudIn(id)),
    'homepage.json': homepage !== undefined,
    'writing.json': showsWriting,
    'read-to-me.json': readToMeChecks.length > 0,
  }
  return { index, stories, chapterBooks, shows, letterLessons: letters.letterLessons, mixed: lines.mixedSheetFile.sheets.map(({ id }) => id) }
}

/** What a child cannot find on the live site, by the names the report uses. */
async function hidden(changes: Changes): Promise<string[]> {
  const { index, stories, chapterBooks, shows, letterLessons, mixed } = await open(changes)
  const missing = (file: string, written: Written): string[] => {
    const { id, closeWords, teaching, splitting, twoMoves, squeezing, sentences = [] } = { ...written, ...changes[file] } as Written & { id: string; closeWords?: { sets: unknown[] } }
    const pattern = index.patterns.find((one) => one.id === id)
    if (!pattern) return [file]
    const parts = sentences.map((sentence) => sentence.id).filter((sentence) => !index.sentences.some((one) => one.id === sentence))
    if (closeWords?.sets.length && pattern.closeWords.sets.length === 0) parts.push('close words')
    // Lines still waiting for the owner are named even while the file they need is missing too.
    if (teaching && !pattern.teaching && (shows['lesson-lines.json'] || teaching.approval !== 'approved')) parts.push('teaching')
    if (splitting && !pattern.splitting && (shows['splitting-lines.json'] || splitting.approval !== 'approved')) parts.push('splitting')
    if (twoMoves && !pattern.twoMoves) parts.push('two moves')
    // It goes with the lesson lines it needs, and the report then names only those, unless it is a draft itself.
    if (squeezing && !pattern.squeezing && (shows['lesson-lines.json'] || squeezing.approval === 'draft')) parts.push('squeezing')
    return parts.map((part) => `${file} (${part})`)
  }
  return [
    ...OPTIONAL.filter((file) => !shows[file]),
    ...(shows['mixed-sheets.json'] ? content.get('mixed-sheets.json')!.sheets! : []).flatMap(({ id }) => (mixed.includes(id) ? [] : [`mixed-sheets.json (${id})`])),
    ...patternFiles.flatMap(([file, written]) => missing(file, written)),
    ...letterFiles.map(([file]) => file).filter((file) => !letterLessons.some(({ id }) => file === `letters/${id}.json`)),
    ...storyFiles.map(([file]) => file).filter((file) => !stories.some(({ id }) => file === `stories/${id}.json`)),
    ...bookFiles.map(([file]) => file).filter((file) => !chapterBooks.some(({ id }) => file === `chapter-books/${id}.json`)),
  ].sort()
}

/** What the report says is left out, without its reasons, and without the parts of a pattern that is left out itself. */
function reported(changes: Changes): string[] {
  const { leftOut } = liveSite([...content].flatMap(([file, written]) => readFile(file, { ...written, ...changes[file] })))
  const names = leftOut.map((line) => line.replace(/ \(waits for .*\)$/, ''))
  return names.filter((name) => !names.some((other) => name.startsWith(`${other} (`))).sort()
}

const has = (part: 'teaching' | 'splitting' | 'twoMoves' | 'squeezing') => patternFiles.find(([, written]) => written[part])!
const [early] = patternFiles[20]!
const [last] = patternFiles.at(-1)!
const [first, firstPattern] = patternFiles[0]!
const [taught, { teaching }] = has('teaching')
const [split, { splitting }] = has('splitting')
const [doubled, { twoMoves }] = has('twoMoves')
const [squeezed, { squeezing }] = has('squeezing')
const [story] = storyFiles.find(([, { approval, waitsFor }]) => approval === 'approved' && !waitsFor)!
const draft = { approval: 'draft' }

/** Every letter lesson approved, to change one of. */
const linesYes: Changes = Object.fromEntries(LETTER_LINES.map((file) => [file, { approval: 'approved' }]))
const letterYes: Changes = Object.fromEntries(letterFiles.map(([file]) => [file, { approval: 'approved' }]))

describe('the live site and the report on drafts', () => {
  it.each<[string, Changes, string[]]>([
    ['as the content is now', {}, []],
    ['with an early pattern waiting', { [early]: { waitsFor: 'pictures' } }, patternFiles.slice(20).map(([file]) => file)],
    ['with an early pattern a draft', { [early]: draft }, patternFiles.slice(20).map(([file]) => file)],
    ['with the last pattern a draft', { [last]: draft }, [last]],
    ['with a letter lesson a draft', { ...letterYes, ...linesYes, [letterFiles[4]![0]]: draft }, letterFiles.map(([file]) => file)],
    ['with a story a draft', { [story]: draft }, [story]],
    ['with a book in chapters a draft', { [bookFiles[0]![0]]: draft }, [bookFiles[0]![0]]],
    ['with a book in chapters waiting', { [bookFiles[0]![0]]: { waitsFor: 'pictures' } }, [bookFiles[0]![0]]],
    ['with a story waiting', { [story]: { waitsFor: 'pictures' } }, [story]],
    ['with a sentence a draft', { [first]: { sentences: firstPattern.sentences!.map((one, i) => (i === 1 ? { ...one, ...draft } : one)) } }, [`${first} (${firstPattern.sentences![1]!.id})`]],
    ['with close words a draft', { [first]: { closeWords: { ...firstPattern.closeWords, ...draft } } }, [`${first} (close words)`]],
    ['with teaching a draft', { [taught]: { teaching: { ...teaching, ...draft } } }, [`${taught} (teaching)`]],
    ['with splitting a draft', { [split]: { splitting: { ...splitting, ...draft } } }, [`${split} (splitting)`]],
    ['with two moves a draft', { [doubled]: { twoMoves: { ...twoMoves, ...draft } } }, [`${doubled} (two moves)`]],
    ['with squeezing a draft', { [squeezed]: { squeezing: { ...squeezing, ...draft } } }, [`${squeezed} (squeezing)`]],
    ['with everything for learning letters approved', { ...letterYes, ...linesYes }, []],
    ...OPTIONAL.map((file): [string, Changes, string[]] => [`with ${file} a draft`, { [file]: draft }, [file]]),
    ...OPTIONAL.map((file): [string, Changes, string[]] => [`with ${file} waiting`, { [file]: { waitsFor: 'pictures' } }, [file]]),
  ])('agree %s', async (_, changes, leftOut) => {
    const site = await hidden(changes)
    expect(site).toEqual(expect.arrayContaining(leftOut))
    expect(site).toEqual(reported(changes))
  })
})

it.each(['draft', 'approved'])('spells a long word by its beats on the live site only once that is approved (%s)', async (approval) => {
  const ready = Object.fromEntries(patternFiles.map(([file]) => [file, { approval: 'approved', waitsFor: undefined }]))
  const { index } = await open({ ...ready, 'spelling-by-beats.json': { approval } })
  expect(index.patterns.filter(({ spellsByBeats }) => spellsByBeats).map(({ id }) => id)).toEqual(approval === 'approved' ? byBeats : [])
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

it('has everything for learning letters on the live site, or none of it', async () => {
  const all = ['letter-start-lines.json', 'garden-lines.json', 'letter-lines.json', ...letterFiles.map(([file]) => file)]
  const has = async (missing?: string) => {
    vi.resetModules()
    vi.stubGlobal('__SHOW_DRAFTS__', false)
    for (const file of all) vi.doMock(join(folder, file), () => ({ default: { ...content.get(file), approval: file === missing ? 'draft' : 'approved' } }))
    const { findLetterLesson, letterLessons, lettersLive, showsLetters } = await import('./letters')
    for (const file of all) vi.doUnmock(join(folder, file))
    expect([lettersLive, findLetterLesson('s-t') !== undefined], missing).toEqual([showsLetters, showsLetters])
    return letterLessons.length
  }
  expect(await has()).toBe(12)
  for (const file of all) expect(await has(file), file).toBe(0)
})
