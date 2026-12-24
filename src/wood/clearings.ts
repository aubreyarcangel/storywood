import { CLEARINGS, type ClearingId, type Pattern } from '../content/types'

export const isClearing = (id: string): id is ClearingId => CLEARINGS.some((clearing) => clearing === id)

/** Each clearing that has patterns, with its patterns in the order they are taught. */
export function clearingsIn(patterns: readonly Pattern[]): ReadonlyMap<ClearingId, readonly Pattern[]> {
  const clearings = new Map<ClearingId, Pattern[]>()
  for (const pattern of patterns) clearings.set(pattern.clearing, [...(clearings.get(pattern.clearing) ?? []), pattern])
  return clearings
}
