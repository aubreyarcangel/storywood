import type { Pattern } from '../../content/types'
import { hasMade, type ReadingRecord } from '../../record'

/**
 * A pattern as this child has met it, for the questions of a later day. A lesson on words that sound the same has more pairs than one sitting
 * shows, and nobody can choose between *write* and *right* before hearing what they mean. A pair has been met once its word has been spelled.
 */
export function asMet(pattern: Pattern, record: Pick<ReadingRecord, 'wordsMade'>): Pattern {
  const { soundAlikes, spelling } = pattern
  if (!soundAlikes) return pattern
  const pairs = soundAlikes.pairs.filter((pair) => pair.some(({ word }) => hasMade(record, word.text)))
  if (pairs.length === 0) return pattern
  const met = new Set(pairs.flat().map(({ word }) => word.text))
  return { ...pattern, soundAlikes: { ...soundAlikes, pairs }, spelling: spelling.filter(({ word }) => met.has(word.text)) }
}
