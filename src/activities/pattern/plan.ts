import type { Chain, Pattern, PatternId, Sentence, SpellingWord, TrickyWord, Word } from '../../content/types'
import type { Skill } from '../../record/types'

/** Two words on screen. The voice asks for one of them. */
export interface PairQuestion {
  pattern: Pattern
  skill: Extract<Skill, 'warm-up' | 'pair'>
  shown: readonly [Word, Word]
  asked: Word
}

export type Step =
  | { kind: 'warm-up' | 'pair'; questions: readonly PairQuestion[] }
  | { kind: 'lesson' }
  | { kind: 'chain'; chain: Chain }
  | { kind: 'read'; words: readonly Word[] }
  | { kind: 'spelling'; words: readonly SpellingWord[] }
  | { kind: 'tricky'; words: readonly TrickyWord[] }
  | { kind: 'sentence'; sentence: Sentence }

/** How much one sitting asks for. */
const WARM_UPS = 3
const CHAINS = 2
const SPELLINGS = 4

interface Input {
  pattern: Pattern
  /** The patterns the child has met. */
  met: readonly PatternId[]
  patterns: readonly Pattern[]
  /** The sentence that ends the activity, if the child may see it. */
  sentence: Sentence | undefined
  /** Puts things in a new order. Tests pass one that changes nothing. */
  shuffle: <T>(items: readonly T[]) => T[]
}

/** Works out one sitting of the pattern activity. */
export function planSteps({ pattern, met, patterns, sentence, shuffle }: Input): Step[] {
  const ask = (from: Pattern, skill: PairQuestion['skill']): PairQuestion[] =>
    from.pairs.map((pair) => {
      const both = [pair.word, pair.other]
      const [first, second] = shuffle(both) as [Word, Word]
      return { pattern: from, skill, shown: [first, second], asked: shuffle(both)[0]! }
    })

  const earlier = patterns.filter(({ id }) => id !== pattern.id && met.includes(id))
  const warmUps = shuffle(earlier.flatMap((one) => ask(one, 'warm-up'))).slice(0, WARM_UPS)

  return [
    ...(warmUps.length > 0 ? [{ kind: 'warm-up', questions: warmUps } as const] : []),
    { kind: 'lesson' },
    { kind: 'pair', questions: shuffle(ask(pattern, 'pair')) },
    ...shuffle(pattern.chains)
      .slice(0, CHAINS)
      .flatMap((chain): Step[] => [
        { kind: 'chain', chain },
        { kind: 'read', words: [chain.start, ...chain.steps.map((step) => step.word)] },
      ]),
    { kind: 'spelling', words: shuffle(pattern.spelling).slice(0, SPELLINGS) },
    ...(sentence
      ? ([
          ...(sentence.trickyWords.length > 0 ? [{ kind: 'tricky', words: sentence.trickyWords } as const] : []),
          { kind: 'sentence', sentence },
        ] as const)
      : []),
  ]
}

/** A question waiting to be asked. One that comes back after a miss is practice, so its answer is not reported. */
export interface Waiting<Q> {
  question: Q
  again: boolean
}

export const firstAsking = <Q>(questions: readonly Q[]): Waiting<Q>[] =>
  questions.map((question) => ({ question, again: false }))

/** Moves past the question in front. A miss comes back once, after the others. */
export function moveOn<Q>([now, ...rest]: readonly Waiting<Q>[], missed: boolean): Waiting<Q>[] {
  return now && missed && !now.again ? [...rest, { question: now.question, again: true }] : rest
}
