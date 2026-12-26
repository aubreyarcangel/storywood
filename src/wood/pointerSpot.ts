import type { ClearingId, Pattern, PatternId } from '../content/types'
import type { Catalog, Suggestion } from '../record'

/** What the pointer points at: a nest, a clearing's pond, the treehouse, the tiles of the mix, or the arch to the letter garden. */
export type PointerSpot =
  | { in: ClearingId; by: PatternId }
  /** `pattern` is the one the suggested sentence belongs to. */
  | { in: ClearingId; by: 'pond'; pattern: PatternId }
  | { in: 'treehouse' }
  | { in: 'mix' }
  /** The arch, for a child whose next lesson is in the letter garden, or who has something easier to do there. */
  | { in: 'letter-garden' }

/** One name for each target, so that the arrow can tell a new one from the same one. */
export const nameOfSpot = (spot: PointerSpot): string => ('by' in spot ? `${spot.in}/${spot.by}` : spot.in)

export function pointerSpot(
  suggestion: Suggestion | undefined,
  catalog: Catalog,
  patterns: readonly Pick<Pattern, 'id' | 'clearing'>[],
): PointerSpot | undefined {
  if (!suggestion) return undefined
  if (suggestion.activity === 'story') return { in: 'treehouse' }
  if (suggestion.activity === 'mix') return { in: 'mix' }
  if (suggestion.activity === 'letters') return { in: 'letter-garden' }
  const id =
    suggestion.activity === 'pattern'
      ? suggestion.pattern
      : catalog.sentences.find((sentence) => sentence.id === suggestion.sentence)?.home
  const clearing = patterns.find((pattern) => pattern.id === id)?.clearing
  if (!id || !clearing) return undefined
  return suggestion.activity === 'pattern' ? { in: clearing, by: id } : { in: clearing, by: 'pond', pattern: id }
}
