import type { Catalog } from './catalog'
import { addToRecord, emptyRecord, type Answer, type ReadingRecord, type RecordEvent } from './record'

/** Made-up content for the tests. No child sees it. */
export const catalog: Catalog = {
  patterns: ['short-a', 'short-vowels', 'sh', 'a_e'].map((id) => ({ id })),
  sentences: ['short-a', 'short-vowels', 'sh', 'a_e'].flatMap((id) =>
    [1, 2, 3, 4].map((n) => ({ id: `${id}-${n}`, home: id, patterns: [id], asks: [id], trickyWords: ['the'] })),
  ),
  stories: [
    { id: 'early', patterns: ['short-a', 'short-vowels'], trickyWords: ['the', 'said'] },
    { id: 'late', patterns: ['short-a', 'sh', 'a_e'], trickyWords: ['the'] },
  ],
}

export const answers = (right: number, missed = 0, unheard = 0): Answer[] => [
  ...Array<Answer>(right).fill('right'),
  ...Array<Answer>(missed).fill('missed'),
  ...Array<Answer>(unheard).fill('unheard'),
]

/** Plays events in order, each written as [day of January 2027, event]. */
export function play(days: readonly [number, RecordEvent][], from: ReadingRecord = emptyRecord()): ReadingRecord {
  return days.reduce((record, [n, event]) => addToRecord(record, event, catalog, jan(n)), from)
}

export const jan = (n: number) => `2027-01-${String(n).padStart(2, '0')}`

export const taught = (pattern: string): RecordEvent => ({ type: 'pattern taught', pattern })
export const finished = (pattern: string): RecordEvent => ({ type: 'pattern finished', pattern })
export const check = (pattern: string, right = 6, missed = 0, unheard = 0): RecordEvent => ({
  type: 'check finished',
  pattern,
  answers: answers(right, missed, unheard),
})
/** A mix with a word to find and a word to spell from each pattern. */
export const mixed = (...patterns: string[]): RecordEvent => ({
  type: 'mix finished',
  answers: [...patterns, ...patterns].map((pattern) => ({ pattern, answer: 'right' })),
})
export const sentence = (id: string, answer: Answer = 'right'): RecordEvent => ({
  type: 'sentence answered',
  sentence: id,
  answer,
  ...(answer === 'missed' && { misread: [id.replace(/-\d$/, '')] }),
})
export const found = (...ids: string[]): RecordEvent => ({ type: 'starting check finished', found: ids })
