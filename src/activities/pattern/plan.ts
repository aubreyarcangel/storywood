import type { TrickyWord } from '../../content/spellings'
import type { Chain, OtherSound, Pair, Pattern, PatternId, Sentence, SpellingWord, Word } from '../../content/types'

/** Two words on screen. The voice asks for one of them. */
export interface PairItem {
  shown: readonly [Word, Word]
  asked: Word
}

export type Step =
  | { kind: 'warm-up' | 'pair'; items: readonly PairItem[] }
  | { kind: 'lesson' }
  | { kind: 'chain'; chain: Chain }
  | { kind: 'read'; words: readonly Word[] }
  | { kind: 'spelling'; words: readonly SpellingWord[] }
  | { kind: 'tricky'; words: readonly TrickyWord[] }
  | { kind: 'other-sound'; other: OtherSound }
  /** `together` when it has a pattern the child has not met, so it is one to read with someone. */
  | { kind: 'sentence'; sentence: Sentence; together: boolean }

/** How much one sitting asks for. */
const WARM_UPS_EACH = 2
const CHAINS = 99
const SPELLINGS = 99

export type Shuffle = <T>(items: readonly T[]) => T[]

interface Input {
  pattern: Pattern
  /** Patterns the child has met, for the warm-up. */
  warmUpFrom: readonly Pattern[]
  /** The sentence that ends the activity, if the child may see it. */
  sentence: Sentence | undefined
  together?: boolean
  /** Tricky words the child has been taught already. */
  isTaught: (trickyWord: string) => boolean
  shuffle: Shuffle
}

/** Asks for either word of each pair, so the pattern's own word is not always the answer. */
export const askPairs = (pairs: readonly Pair[], shuffle: Shuffle): PairItem[] =>
  pairs.map(({ word, other }) => {
    const [first, second] = shuffle([word, other]) as [Word, Word]
    return { shown: [first, second], asked: shuffle([word, other])[0]! }
  })

/** The sentence that ends a pattern: its own if the child has met everything in it, or else another one they can read. */
export function lastSentence(
  pattern: Pattern,
  sentences: readonly Sentence[],
  hasMet: (id: PatternId) => boolean,
): { sentence: Sentence | undefined; together: boolean } {
  const canRead = ({ needs }: Sentence) => needs.every((id) => id === pattern.id || hasMet(id))
  const own = sentences.find(({ id }) => id === pattern.sentence)
  if (own && canRead(own)) return { sentence: own, together: false }
  const other = sentences.find((one) => one.pattern === pattern.id && canRead(one))
  return other ? { sentence: other, together: false } : { sentence: own, together: true }
}

/** Works out one sitting of the pattern activity. */
export function planSteps({ pattern, warmUpFrom, sentence, together = false, isTaught, shuffle }: Input): Step[] {
  const warmUps = warmUpFrom.flatMap((one) => askPairs(shuffle(one.pairs).slice(0, WARM_UPS_EACH), shuffle))
  const newTricky = sentence?.trickyWords.filter(({ word }) => !isTaught(word.text)) ?? []

  return [
    ...(warmUps.length > 0 ? [{ kind: 'warm-up', items: warmUps } as const] : []),
    { kind: 'lesson' },
    { kind: 'pair', items: askPairs(shuffle(pattern.pairs), shuffle) },
    ...shuffle(pattern.chains)
      .slice(0, CHAINS)
      .flatMap((chain): Step[] => [
        { kind: 'chain', chain },
        { kind: 'read', words: [chain.start, ...chain.steps.map((step) => step.word)] },
      ]),
    { kind: 'spelling', words: shuffle(pattern.spelling).slice(0, SPELLINGS) },
    ...(pattern.otherSound ? [{ kind: 'other-sound', other: pattern.otherSound } as const] : []),
    ...(newTricky.length > 0 ? [{ kind: 'tricky', words: newTricky } as const] : []),
    ...(sentence ? [{ kind: 'sentence', sentence, together } as const] : []),
  ]
}

/** A question waiting to be asked. `again` marks one that has come back after a miss. */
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
