import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { allPatterns, allSentences } from '../content/patterns'
import { allTrickyWords } from '../content/spellings'
import { allStories } from '../content/stories'
import { resumed } from '../activities/story/session'
import { openSaving, placeIn, progressOf, suggest } from '../record'

vi.stubGlobal('window', { localStorage: { getItem: () => null, setItem: () => {} } })
vi.stubGlobal('addEventListener', () => {})
vi.stubGlobal('matchMedia', () => ({ matches: false }))
const { catalog } = await import('./saving')

/**
 * What an iPad has saved, written by the app that was live on the day in the file's name while a made-up child played: a beginner,
 * one midway who closed the app in a lesson and in a story, one who finished every lesson there was, and three who share an iPad.
 * Never change or remove one to make a test pass. Children have progress like this. Add new ones after a big update.
 */
const FOLDER = 'src/app/older-saves'
const saves = readdirSync(FOLDER).map((file) => [file, readFileSync(`${FOLDER}/${file}`, 'utf8')] as const)

/** The app opened on an iPad with this saved, or with nothing. */
function open(text: string | null, day = '2026-12-31') {
  const shelf = new Map<string, string>(text === null ? [] : [['storywood', text]])
  const saving = openSaving({
    catalog,
    shelf: () => ({ getItem: (key) => shelf.get(key) ?? null, setItem: (key, value) => void shelf.set(key, value) }),
    now: () => new Date(`${day}T12:00:00`),
  })
  return { saving, shelf }
}

describe.each(saves)('%s', (_file, text) => {
  const before = JSON.parse(text)

  it('opens with every child and all they have done', () => {
    const { saving, shelf } = open(text)
    const { children, current, problem } = saving.getState()
    expect(problem).toBeUndefined()
    expect(current?.id).toBe(before.current)
    expect(children).toEqual(before.children)
    expect([...shelf.keys()]).toEqual(['storywood'])
  })

  it('comes back whole from a backup, on an empty iPad and on the same one', () => {
    for (const device of [null, text]) {
      const { saving } = open(device)
      expect(saving.restoreBackup(text)).toEqual({ restored: before.children.length })
      expect(saving.getState().children).toEqual(before.children)
    }
  })

  it('has nothing in it that the app no longer knows', () => {
    const known = {
      patterns: allPatterns.map(({ id }) => id),
      sentences: allSentences.map(({ id }) => id),
      stories: allStories.map(({ id }) => id),
      trickyWords: allTrickyWords.map(({ word }) => word.text),
    }
    for (const { record } of open(text).saving.getState().children) {
      for (const [part, ids] of Object.entries(known)) expect(Object.keys(record[part as keyof typeof known]).filter((id) => !ids.includes(id as never)), part).toEqual([])
    }
  })

  it('calls known only what the child had shown they know', () => {
    for (const [i, { record }] of open(text).saving.getState().children.entries()) {
      const saved = Object.entries(before.children[i].record.patterns as Record<string, { knownOn?: string; wantsPractice: boolean }>)
      expect(new Set(progressOf(record, catalog).known)).toEqual(new Set(saved.filter(([, one]) => one.knownOn && !one.wantsPractice).map(([id]) => id)))
      expect(suggest(record, catalog, '2026-12-31')).toBeDefined()
    }
  })
})

it('goes on in the middle of a lesson and a story on the day they were left', () => {
  const [, text] = saves.find(([file]) => file.endsWith('midway.json'))!
  const { record } = open(text).saving.getState().children[0]!
  const [id, left] = Object.entries(record.patterns).find(([, { place }]) => place?.stepsDone === 2)!
  expect(placeIn(record, id as never, left.place!.on)).toEqual(left.place)
  const story = allStories.find((one) => one.id === 'the-cake')!
  expect(resumed(story, record.bookmarks[story.id])).toMatchObject({ stage: 'reading', page: 2, helped: ['cake'] })
})

it('shows a child who had finished every lesson the ones added since as new, after the rest', () => {
  const [, text] = saves.find(([file]) => file.endsWith('finished.json'))!
  const { record } = open(text).saving.getState().children[0]!
  const done = Object.keys(record.patterns).length
  expect(progressOf(record, catalog).notMet).toEqual(catalog.patterns.slice(done).map(({ id }) => id))
})
