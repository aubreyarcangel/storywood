/** What the live site shows. `scripts/drafts.ts` uses the same rules to say what is left out, so keep this free of anything Vite adds. */
interface Written {
  approval: string
  waitsFor?: string
}

export const canGoLive = ({ approval, waitsFor }: Written) => approval === 'approved' && !waitsFor

/** Every pattern before the first one that is not ready, so that a child never skips a pattern that later ones build on. */
export function withoutGaps<T extends Written>(inOrder: readonly T[]): readonly T[] {
  const gap = inOrder.findIndex((one) => !canGoLive(one))
  return gap < 0 ? inOrder : inOrder.slice(0, gap)
}

/** The patterns a child is taught, in order. */
export const patternsShown = <T extends Written>(inOrder: readonly T[], showDrafts: boolean): readonly T[] => (showDrafts ? inOrder : withoutGaps(inOrder))
