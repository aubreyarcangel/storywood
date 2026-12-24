import type { ClearingId, Pattern, PatternId } from '../content/types'
import type { Catalog, ReadingRecord, Suggestion } from '../record'

/** Where the lantern stands: by a nest, by a clearing's pond, by the treehouse, or by the tiles of the mix. */
export type LanternSpot =
  | { in: ClearingId; by: PatternId }
  /** `pattern` is the one the suggested sentence belongs to. */
  | { in: ClearingId; by: 'pond'; pattern: PatternId }
  | { in: 'treehouse' }
  | { in: 'mix' }

export function lanternSpot(
  suggestion: Suggestion | undefined,
  catalog: Catalog,
  patterns: readonly Pick<Pattern, 'id' | 'clearing'>[],
): LanternSpot | undefined {
  if (!suggestion) return undefined
  if (suggestion.activity === 'story') return { in: 'treehouse' }
  if (suggestion.activity === 'mix') return { in: 'mix' }
  const id =
    suggestion.activity === 'pattern'
      ? suggestion.pattern
      : catalog.sentences.find((sentence) => sentence.id === suggestion.sentence)?.home
  const clearing = patterns.find((pattern) => pattern.id === id)?.clearing
  if (!id || !clearing) return undefined
  return suggestion.activity === 'pattern' ? { in: clearing, by: id } : { in: clearing, by: 'pond', pattern: id }
}

/** The pond has a water lily once the child has read one of its clearing's sentences right. */
export const hasLily = (record: ReadingRecord, catalog: Catalog, inside: readonly Pick<Pattern, 'id'>[]): boolean =>
  catalog.sentences.some(({ id, home }) => inside.some((pattern) => pattern.id === home) && Object.hasOwn(record.sentences, id) && !!record.sentences[id]?.rightOn)
