import { execFileSync } from 'node:child_process'
import { expect, it } from 'vitest'

it('has no half-finished merge in any file, docs included', () => {
  // `git grep` ends with 1 when it finds nothing. `-I` passes over pictures and recordings, which took it seconds to read.
  const found = (() => {
    try {
      return execFileSync('git', ['grep', '-IlE', '^(<{7}|>{7}) ', '--', '.'], { encoding: 'utf8' })
    } catch (error) {
      if ((error as { status?: number }).status === 1) return ''
      throw error
    }
  })()
  expect(found).toBe('')
})
