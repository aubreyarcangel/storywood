import type { Pattern } from '../../content/types'
import type { ReadingRecord } from '../../record'

/**
 * A pattern as this child has met it, for the questions of a later day. A lesson on words that sound the same has more pairs than one sitting
 * shows, and nobody can choose between *write* and *right* before hearing what they mean. So the record keeps the pairs of each
 * finished lesson. Words made in other lessons say nothing: a child makes *right* long before hearing what sets it apart from *write*.
 */
export function asMet(pattern: Pattern, record: Pick<ReadingRecord, 'patterns'>): Pattern {
  const { soundAlikes, spelling } = pattern
  if (!soundAlikes) return pattern
  const heard = record.patterns[pattern.id]?.alikesMet ?? []
  const pairs = soundAlikes.pairs.filter(([first]) => heard.includes(first.word.text))
  if (pairs.length === 0) return pattern
  const met = new Set(pairs.flat().map(({ word }) => word.text))
  return { ...pattern, soundAlikes: { ...soundAlikes, pairs }, spelling: spelling.filter(({ word }) => met.has(word.text)) }
}
