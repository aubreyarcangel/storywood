import { afterEach, beforeEach, expect, it, vi } from 'vitest'

const answers = new Map<string, () => void>()
const stopped: string[] = []

beforeEach(() => {
  answers.clear()
  stopped.length = 0
  vi.resetModules()
  vi.stubGlobal('fetch', (url: string, { signal }: { signal: AbortSignal }) =>
    new Promise((resolve, reject) => {
      answers.set(url, () => resolve(new Response(new Blob([url]), { headers: { 'content-type': 'audio/mpeg' } })))
      signal.addEventListener('abort', () => (stopped.push(url), reject(new Error('stopped'))))
    }),
  )
})
afterEach(() => void vi.unstubAllGlobals())

const asked = () => [...answers.keys()]
const settle = () => new Promise((done) => setTimeout(done, 5))

it('fetches a few at a time, and gives the copy once it is here', async () => {
  const { fetchAhead, readiest } = await import('./ready')
  fetchAhead(['a', 'b', 'c', 'd'])
  expect(asked()).toEqual(['a', 'b', 'c'])
  expect(readiest('a')).toBe('a')
  answers.get('a')!()
  await settle()
  expect(readiest('a')).toMatch(/^blob:/)
  expect(asked()).toContain('d')
})

it('stops for what is being said now, and then goes on with what it had stopped', async () => {
  const { fetchAhead, letThisLoadFirst, readiest } = await import('./ready')
  fetchAhead(['a', 'b'])
  const loaded = letThisLoadFirst()
  expect(stopped).toEqual(['a', 'b'])
  answers.clear()
  fetchAhead(['c'])
  await settle()
  expect(asked()).toEqual([])
  loaded()
  loaded()
  expect(asked().sort()).toEqual(['a', 'b', 'c'])
  answers.get('b')!()
  await settle()
  expect(readiest('b')).toMatch(/^blob:/)
})

it('waits until everything being said is here', async () => {
  const { fetchAhead, letThisLoadFirst } = await import('./ready')
  const first = letThisLoadFirst()
  const second = letThisLoadFirst()
  fetchAhead(['a'])
  first()
  expect(asked()).toEqual([])
  second()
  expect(asked()).toEqual(['a'])
})
