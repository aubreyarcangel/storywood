import { expect, it, vi } from 'vitest'
import { patterns, sentences } from '../content'
import { patternsIn } from '../content/spellings'
import { emptyRecord, suggest } from '../record'
import { catalogShowing } from '../wood/grades'

vi.mock('../content/spellings', async (original) => {
  const real = await original<typeof import('../content/spellings')>()
  return { ...real, patternsIn: vi.fn(real.patternsIn) }
})
vi.stubGlobal('window', { localStorage: { getItem: () => null, setItem: () => {} } })
vi.stubGlobal('addEventListener', () => {})
vi.stubGlobal('matchMedia', () => ({ matches: false }))
const { catalog } = await import('./saving')
suggest(emptyRecord(), catalogShowing(catalog, patterns), '2026-01-01')
// Counted here, because the count starts again with each test.
const timesWhileOpening = vi.mocked(patternsIn).mock.calls.length

it('opens the wood without working out what every sentence asks, and works it out when a sentence is answered', () => {
  // It was most of the work of opening the app, and grew with every lesson.
  expect(timesWhileOpening).toBe(0)

  const { id, pattern, wrong } = sentences[0]!
  const asked = new Set(wrong.flatMap(({ from }) => patternsIn(from, pattern)))
  expect(asked.size).toBeGreaterThan(0)
  expect(catalog.sentences.find((sentence) => sentence.id === id)!.asks).toEqual([...asked])
})
