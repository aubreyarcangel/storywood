import { existsSync, readFileSync, statSync } from 'node:fs'
import { expect, test } from 'vitest'
import type { Content } from '../content/live'
import { isLive } from '../content/optional'
import { allPatterns, allSentences } from '../content/patterns'
import { allPieces } from '../content/pieces'
import { SOUNDS } from '../content/sounds'
import { allStories } from '../content/stories'
import type { Word } from '../content/types'
import clips from './clips.json'
import { fullScript } from './script'
import starts from './smooth.json'
import { clipKey, sayLine } from './speech'
import { soundAt } from './voice'

// The fake voice in e2e/ loads no recordings, so nothing else would notice a missing one.
test('every recording in the list is there', () => {
  expect(Object.values(clips).filter((path) => !existsSync(`public/voice/${path}`))).toEqual([])
})

// Otherwise the device asks the site again each time a word is said. It may keep one only because a changed recording gets a new name.
test('a device may keep the recordings it has played, and a changed one has a new name', () => {
  const { headers } = JSON.parse(readFileSync('vercel.json', 'utf8')) as { headers: { source: string; headers: { key: string; value: string }[] }[] }
  const rule = headers.find(({ source }) => source === '/voice/(.*)')
  expect(rule?.headers).toEqual([{ key: 'Cache-Control', value: expect.stringMatching(/^public, max-age=[1-9]\d{5,}$/) }])
  expect(Object.values(clips).filter((path) => !/\.[0-9a-f]{6}\.mp3$/.test(path))).toEqual([])
})

const { all, mayWait } = fullScript()

// Without this a missing line is read by the device's own voice, and a missing letter sound is silent, and nothing says so.
test('everything the live site says has a recording', () => {
  const missing = all.map(clipKey).filter((key) => !(key in clips) && !mayWait.has(key))
  expect(missing, 'run voice:list and record.py, as in tools/voice/README.md').toEqual([])
})

test('every recording is still said by something', () => {
  const said = new Set(all.map(clipKey))
  expect(Object.keys(clips).filter((key) => !said.has(key))).toEqual([])
})

test('a recording may wait only while the live site leaves out everything that needs it', () => {
  const approved = { approval: 'approved', waitsFor: undefined } as const
  const patterns = allPatterns.map((pattern) => ({ ...pattern, ...approved }))
  const sentences = allSentences.map((sentence) => ({ ...sentence, ...approved }))
  const last = patterns.at(-1)!
  const story = { ...allStories[0]!, ...approved, title: 'Only here' }
  // A piece of a live silly sentence says its word when it is tapped, so a draft that has the word too must not let it wait.
  const zat: Word = { text: 'zat', parts: [{ sound: 'z', at: [0] }, { sound: 'a', at: [1] }, { sound: 't', at: [2] }] }
  const piece = { ...allPieces.who[0]!, pattern: patterns[0]!.id, silly: true, word: zat }
  const said = [last.spokenName, sentences.find(({ pattern }) => pattern === last.id)!.text, story.title].map((text) => clipKey(sayLine(text)))
  const waiting = (change: Partial<Content>) => fullScript({ patterns, sentences, stories: [story], pieces: { ...allPieces, who: [...allPieces.who, piece] }, ...change }).mayWait

  const none = waiting({})
  expect(said.filter((key) => none.has(key))).toEqual([])

  const draft = { approval: 'draft' } as const
  const some = waiting({ patterns: patterns.map((one) => (one === last ? { ...one, ...draft, words: [...one.words, zat] } : one)), stories: [{ ...story, ...draft }] })
  expect(said.filter((key) => !some.has(key))).toEqual([])
  // What live content says too, and every letter sound.
  for (const key of ['word/cat', 'smooth/k-a-t', ...(isLive('pieces.json') ? ['word/zat', 'smooth/z-a-t'] : []), 'word/the', ...Object.keys(SOUNDS).map((sound) => `sound/${sound}`)]) expect(some, key).not.toContain(key)
})

test('every word sounded out says when each of its sounds starts, in order', () => {
  expect(Object.keys(starts)).toEqual(Object.keys(clips).filter((key) => key.startsWith('smooth/')))
  const wrong = Object.entries(starts).filter(
    ([key, times]) => times.length !== key.split('/')[1]!.split('-').length || times.some((time, i) => time < 0 || (i > 0 && time <= times[i - 1]!)),
  )
  expect(wrong).toEqual([])
})

// "enjoy" once stopped after "en", and its last letters lit in silence.
test('every word sounded out is still being said when its last sound starts', () => {
  // 48,000 bits a second, and 150 ms of silence at the end.
  const lasts = (path: string) => (statSync(`public/voice/${path}`).size * 8) / 48 - 150
  const cutShort = Object.entries(starts).filter(([key, times]) => times.at(-1)! > lasts(clips[key as keyof typeof clips]))
  expect(cutShort).toEqual([])
})

test('the sound being said is the last one that has started', () => {
  expect([0, 119, 120, 600, 9000].map((time) => soundAt([20, 120, 600], time))).toEqual([0, 0, 1, 2, 2])
})
