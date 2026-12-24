import { existsSync } from 'node:fs'
import { expect, test } from 'vitest'
import clips from './clips.json'

// The fake voice in e2e/ loads no recordings, so nothing else would notice a missing one.
test('every recording in the list is there', () => {
  expect(Object.values(clips).filter((path) => !existsSync(`public/voice/${path}`))).toEqual([])
})
