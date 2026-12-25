import type { ClearingId, Pattern, PatternId } from '../content/types'
import type { Catalog, Suggestion } from '../record'

/** What the pointer points at: a nest, a clearing's pond, the treehouse, or the tiles of the mix. */
export type PointerSpot =
  | { in: ClearingId; by: PatternId }
  /** `pattern` is the one the suggested sentence belongs to. */
  | { in: ClearingId; by: 'pond'; pattern: PatternId }
  | { in: 'treehouse' }
  | { in: 'mix' }
  /** By the arch, for a child whose next lesson is in the letter garden. */
  | { in: 'letter-garden' }

export function pointerSpot(
  suggestion: Suggestion | undefined,
  catalog: Catalog,
  patterns: readonly Pick<Pattern, 'id' | 'clearing'>[],
): PointerSpot | undefined {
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
