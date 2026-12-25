import { existsSync, statSync } from 'node:fs'
import { expect, test } from 'vitest'
import clips from './clips.json'
import starts from './smooth.json'
import { soundAt } from './voice'

// The fake voice in e2e/ loads no recordings, so nothing else would notice a missing one.
test('every recording in the list is there', () => {
  expect(Object.values(clips).filter((path) => !existsSync(`public/voice/${path}`))).toEqual([])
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
