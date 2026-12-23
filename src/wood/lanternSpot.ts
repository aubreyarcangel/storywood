import type { ClearingId, Pattern, PatternId } from '../content/types'
import type { Catalog, ReadingRecord, Suggestion } from '../record'

/** Where the lantern stands: by a nest, by a clearing's pond, or by the treehouse. */
export type LanternSpot = { in: ClearingId; by: PatternId | 'pond' } | { in: 'treehouse' }

export function lanternSpot(
  suggestion: Suggestion | undefined,
  catalog: Catalog,
  patterns: readonly Pick<Pattern, 'id' | 'clearing'>[],
): LanternSpot | undefined {
  if (!suggestion) return undefined
  if (suggestion.activity === 'story') return { in: 'treehouse' }
  const id =
    suggestion.activity === 'pattern'
      ? suggestion.pattern
      : catalog.sentences.find((sentence) => sentence.id === suggestion.sentence)?.home
  const clearing = patterns.find((pattern) => pattern.id === id)?.clearing
  if (!id || !clearing) return undefined
  return { in: clearing, by: suggestion.activity === 'pattern' ? id : 'pond' }
}

/** The pond has a water lily once the child has read one of its clearing's sentences right. */
export const hasLily = (record: ReadingRecord, catalog: Catalog, inside: readonly Pick<Pattern, 'id'>[]): boolean =>
  catalog.sentences.some(({ id, home }) => inside.some((pattern) => pattern.id === home) && Object.hasOwn(record.sentences, id) && !!record.sentences[id]?.rightOn)
