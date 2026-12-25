import { existsSync, statSync } from 'node:fs'
import { expect, test } from 'vitest'
import { allPatterns, allSentences } from '../content/patterns'
import { allStories } from '../content/stories'
import clips from './clips.json'
import { fullScript } from './script'
import starts from './smooth.json'
import { clipKey } from './speech'
import { soundAt } from './voice'

// The fake voice in e2e/ loads no recordings, so nothing else would notice a missing one.
test('every recording in the list is there', () => {
  expect(Object.values(clips).filter((path) => !existsSync(`public/voice/${path}`))).toEqual([])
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
  const patterns = allPatterns.map((pattern) => ({ ...pattern, waitsFor: undefined }))
  const stories = allStories.map((story) => ({ ...story, waitsFor: undefined }))
  const approved = { patterns, sentences: allSentences, stories }
  expect([...fullScript(approved).mayWait]).toEqual([])

  const last = patterns.at(-1)!
  const { mayWait: waiting } = fullScript({ ...approved, patterns: patterns.map((one) => (one === last ? { ...one, approval: 'draft' } : one)) })
  expect(waiting).toContain(clipKey({ kind: 'line', text: last.spokenName }))
  expect(waiting).toContain(clipKey({ kind: 'line', text: allSentences.find(({ pattern }) => pattern === last.id)!.text }))
  // Words and sounds that a live lesson says too.
  for (const key of ['word/cat', 'smooth/k-a-t', 'sound/a']) expect(waiting).not.toContain(key)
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
