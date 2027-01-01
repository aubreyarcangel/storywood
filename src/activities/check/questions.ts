import type { Pattern, SoundAlikePair, TwoMoveWord, Word } from '../../content/types'
import type { Question } from '../questions/types'

/** Two of each kind, which is `CHECK_QUESTIONS` in all. */
const OF_EACH = 2

/**
 * The questions of one check, easiest first, all from the pattern's own content. `round` counts the checks: each round
 * starts further along the lists, so a child does not get the same words every time.
 */
export function checkQuestions(pattern: Pattern, round: number): Question[] {
  const { twoMoves, soundAlikes } = pattern
  const spellings = take(pattern.spelling, round).map((spelling) => ({ kind: 'spelling' as const, spelling }))
  if (soundAlikes) {
    // These take the place of the pairs and the chains.
    // As with the pairs, which word is asked and which side it is on each take turns.
    const gaps = take(soundAlikes.pairs, round, 2 * OF_EACH).map(([one, other], i) => {
      const [asked, unasked] = (i >> 1) % 2 === (round >> 1) % 2 ? [one, other] : [other, one]
      return { kind: 'gap' as const, pair: ((i + round) % 2 === 0 ? [asked, unasked] : [unasked, asked]) as SoundAlikePair, asked, hint: soundAlikes.hint }
    })
    return [...gaps, ...spellings]
  }
  const steps = pattern.chains
    .flatMap(({ start, steps }) => steps.map((step, i) => ({ from: i === 0 ? start : steps[i - 1]!.word, step })))
    // Taking a letter away has no wrong choice, so it shows nothing about what a child remembers.
    .filter(({ step }) => step.decoy !== null)
  return [
    ...take(pattern.pairs, round).map(({ word, other }, i) => {
      // Which word is asked, and which side it is on, each take turns, so neither gives the answer away.
      const asked = (i + (round >> 1)) % 2 === 0 ? word : other
      const unasked = asked === word ? other : word
      const shown: [Word, Word] = (i + round) % 2 === 0 ? [asked, unasked] : [unasked, asked]
      return { kind: 'pair' as const, shown, asked, why: pattern.teaching?.why[unasked.text] }
    }),
    ...(twoMoves
      ? oneOfEach(twoMoves.words, round).map((move) => ({ kind: 'two moves' as const, move, content: twoMoves }))
      : take(steps, round).map((one) => ({ kind: 'chain' as const, ...one }))),
    ...spellings,
  ]
}

/** A word that changes and one that does not, taking turns to come first. With only words that change, the letter would always be right. */
function oneOfEach(words: readonly TwoMoveWord[], round: number): TwoMoveWord[] {
  const next = (kind: readonly TwoMoveWord[]) => kind.slice(round % Math.max(kind.length, 1)).slice(0, 1)
  const both = [...next(words.filter(({ changes }) => changes)), ...next(words.filter(({ changes }) => !changes))]
  return round % 2 === 0 ? both : both.reverse()
}

function take<T>(list: readonly T[], round: number, count = OF_EACH): T[] {
  const start = (round * count) % Math.max(list.length, 1)
  return [...list.slice(start), ...list.slice(0, start)].slice(0, count)
}
