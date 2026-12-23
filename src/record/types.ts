import type { PatternId } from '../content/types'

/** What a child was asked to do. More kinds can be added as activities need them. */
export type Skill = 'warm-up' | 'pair' | 'chain' | 'spelling' | 'sentence' | 'story'

/**
 * The first answer to one question. Later tries at the same question are never reported, and neither is a question
 * the child could not hear.
 */
export interface Answer {
  skill: Skill
  pattern: PatternId
  /** The word or sentence asked about. */
  about: string
  correct: boolean
}

/** What the app knows about one child's learning of one pattern. Days are local dates, such as 2026-12-23. */
export interface PatternRecord {
  metOn: string
  lastPracticedOn: string
  knownOn: string | null
}

export interface ReadingRecord {
  patterns: Readonly<Record<PatternId, PatternRecord>>
}
