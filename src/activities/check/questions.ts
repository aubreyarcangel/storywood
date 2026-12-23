import type { ChainStep, Pair, Pattern, SpellingWord, Word } from '../../content/types'

export type CheckQuestion =
  | { kind: 'pair'; pair: Pair }
  | { kind: 'chain'; from: Word; step: ChainStep }
  | { kind: 'spelling'; spelling: SpellingWord }

/** Two of each kind, which is `CHECK_QUESTIONS` in all. */
const OF_EACH = 2

/**
 * The questions of one check, easiest first, all from the pattern's own content. `round` counts the checks: each round
 * starts further along the lists, so a child does not get the same words every time.
 */
export function checkQuestions(pattern: Pattern, round: number): CheckQuestion[] {
  const steps = pattern.chains.flatMap(({ start, steps }) =>
    steps.map((step, i) => ({ from: i === 0 ? start : steps[i - 1]!.word, step })),
  )
  return [
    ...take(pattern.pairs, round).map((pair) => ({ kind: 'pair' as const, pair })),
    ...take(steps, round).map((one) => ({ kind: 'chain' as const, ...one })),
    ...take(pattern.spelling, round).map((spelling) => ({ kind: 'spelling' as const, spelling })),
  ]
}

function take<T>(list: readonly T[], round: number): T[] {
  const start = (round * OF_EACH) % Math.max(list.length, 1)
  return [...list.slice(start), ...list.slice(0, start)].slice(0, OF_EACH)
}
