/** What the live site shows. `scripts/drafts.ts` uses the same rules to say what is left out, so keep this free of anything Vite adds. */
interface Written {
  approval: string
  waitsFor?: string
}

export const canGoLive = ({ approval, waitsFor }: Written) => approval === 'approved' && !waitsFor

/** The files that the live site can do without while the owner has not approved them. `optional.ts` says whether each is shown. */
export const OPTIONAL = [
  'pieces.json', 'cheers.json', 'build-sentences.json', 'tricky-word-practice.json', 'lesson-lines.json', 'splitting-lines.json',
  'spelling-by-beats.json', 'mix-lines.json', 'reading-sheets.json', 'mixed-sheets.json', 'word-book-lines.json', 'word-meanings.json',
  'letter-lines.json', 'letter-start-lines.json', 'garden-lines.json', 'read-to-someone.json', 'helping.json', 'letter-aloud.json', 'homepage.json',
  'writing.json', 'read-to-me.json', 'skip-lines.json',
] as const
/**
 * Everything for a child who does not read yet: the letter lessons, the lines they all say, the garden and the question for a grown-up. The live
 * site has all of it or none, or a child who finished the few lessons there are would be sent on to words without the other letters.
 */
export const LETTER_LINES = ['letter-lines.json', 'letter-start-lines.json', 'garden-lines.json'] as const
export const isForLetters = (file: string): boolean => file.startsWith('letters/') || LETTER_LINES.some((one) => one === file)

export type OptionalFile = (typeof OPTIONAL)[number]

/** Every pattern before the first one that is not ready, so that a child never skips a pattern that later ones build on. */
export function withoutGaps<T extends Written>(inOrder: readonly T[]): readonly T[] {
  const gap = inOrder.findIndex((one) => !canGoLive(one))
  return gap < 0 ? inOrder : inOrder.slice(0, gap)
}

/** The patterns a child is taught, in order. */
export const patternsShown = <T extends Written>(inOrder: readonly T[], showDrafts: boolean): readonly T[] => (showDrafts ? inOrder : withoutGaps(inOrder))
