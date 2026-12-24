import { expect, it, vi } from 'vitest'
import { emptyRecord } from '../record'

vi.mock('./saving', () => ({ saving: {} }))
const { isNewer, nothingToLose } = await import('./updates')

const page = (script: string) => `<!doctype html><script type="module" crossorigin src="${script}"></script>`

it('knows a new version by the name of its script', () => {
  expect(isNewer(page('/assets/index-new_1.js'), '/assets/index-old-1.js')).toBe(true)
  expect(isNewer(page('/assets/index-old-1.js'), '/assets/index-old-1.js')).toBe(false)
})

it('does not take a sign-in or error page for a new version', () => {
  expect(isNewer('<h1>Sign in to the Wi-Fi</h1>', '/assets/index-old-1.js')).toBe(false)
})

it('loads the page again only when nothing would be lost', () => {
  const ada = { id: '1', name: 'Ada', addedOn: '2026-01-01', record: emptyRecord() } as const
  const playing = { children: [ada], current: ada }
  expect(nothingToLose(playing)).toBe(true)
  expect(nothingToLose({ ...playing, problem: 'not saving' })).toBe(false)
  expect(nothingToLose({ ...playing, problem: 'from a newer app' })).toBe(false)
  expect(nothingToLose({ children: [], problem: 'from a newer app' })).toBe(true)
  // A name may be half typed.
  expect(nothingToLose({ children: [] })).toBe(false)
  expect(nothingToLose({ children: [ada] })).toBe(false)
})
