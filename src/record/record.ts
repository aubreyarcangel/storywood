/**
 * The rules of the reading record. Plain functions: no screen, no clock and no saving.
 *
 * PLACEHOLDER. The names and the shape are for activities to build on. The real rules for checks, known patterns and the
 * suggestion are being written separately.
 */
import type { PatternId } from '../content/types'
import type { Answer, ReadingRecord } from './types'

export const emptyRecord: ReadingRecord = { patterns: {} }

export const hasMet = (record: ReadingRecord, pattern: PatternId): boolean => Object.hasOwn(record.patterns, pattern)

/** Adds one answer. */
export function addAnswer(record: ReadingRecord, _answer: Answer, _today: string): ReadingRecord {
  return record
}

/** Marks a pattern's activity as finished. */
export function finishPattern(record: ReadingRecord, pattern: PatternId, today: string): ReadingRecord {
  const before = record.patterns[pattern]
  return {
    ...record,
    patterns: {
      ...record.patterns,
      [pattern]: { metOn: before?.metOn ?? today, lastPracticedOn: today, knownOn: before?.knownOn ?? null },
    },
  }
}
