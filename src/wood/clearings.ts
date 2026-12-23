import type { ClearingId, Pattern } from '../content/types'

/** For screen readers. A child sees pictures and tiles instead. */
export const CLEARING_NAMES: Record<ClearingId, string> = {
  'short-vowels': 'Short vowels',
  'two-letters-one-sound': 'Two letters, one sound',
  'magic-e': 'Magic e',
  'gliding-vowels': 'Gliding vowels',
}

export const isClearing = (id: string): id is ClearingId => Object.hasOwn(CLEARING_NAMES, id)

/** Each clearing that has patterns, with its patterns in the order they are taught. */
export function clearingsIn(patterns: readonly Pattern[]): ReadonlyMap<ClearingId, readonly Pattern[]> {
  const clearings = new Map<ClearingId, Pattern[]>()
  for (const pattern of patterns) clearings.set(pattern.clearing, [...(clearings.get(pattern.clearing) ?? []), pattern])
  return clearings
}
