import type { PatternId } from '../content/types'
import type { ReadingRecord } from '../record/types'

/** An egg until the pattern is met, a young creature until it is known, then a grown one. */
export type Stage = 'egg' | 'young' | 'grown'

export function stageOf(record: ReadingRecord, pattern: PatternId): Stage {
  if (!Object.hasOwn(record.patterns, pattern)) return 'egg'
  return record.patterns[pattern]?.knownOn ? 'grown' : 'young'
}
