import type { TrickyWord } from '../../content/spellings'
import type { Misses } from '../../record'
import type { Chain, OtherSound, Pattern, PatternId, RuleBreakers, Sentence, SpellingWord, Word } from '../../content/types'

/** Two words on screen. The voice asks for one of them. */
export interface PairItem {
  shown: readonly [Word, Word]
  asked: Word
  /** What the letters of the other word do, for a child who taps it. */
  why?: string | undefined
}

export type Step =
  | { kind: 'warm-up' | 'pair'; items: readonly PairItem[] }
  | { kind: 'lesson' }
  | { kind: 'chain'; chain: Chain }
  | { kind: 'read'; words: readonly Word[] }
  | { kind: 'spelling'; words: readonly SpellingWord[] }
  | { kind: 'tricky'; words: readonly TrickyWord[] }
  | { kind: 'other-sound'; other: OtherSound }
  | { kind: 'rule-breakers'; breakers: RuleBreakers }
  /** `together` when it has a pattern the child has not met, so it is one to read with someone. */
  | { kind: 'sentence'; sentence: Sentence; together: boolean }

/** How much one sitting asks for. */
const WARM_UPS_EACH = 2
const CHAINS = 2
const SPELLINGS = 4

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
  /** Words of this pattern the child has not made yet. A sitting asks for these first. */
  toMake?: readonly string[]
  /** The chains of a sitting that goes on, by their place in the pattern's list. */
  chosen?: readonly number[] | undefined
  shuffle: Shuffle
}

/** Asks for either word of each pair, so the pattern's own word is not always the answer. */
export const askPairs = ({ pairs, teaching }: Pick<Pattern, 'pairs' | 'teaching'>, shuffle: Shuffle, count = pairs.length): PairItem[] =>
  shuffle(pairs)
    .slice(0, count)
    .map(({ word, other }) => {
      const [first, second] = shuffle([word, other]) as [Word, Word]
      const [asked, unasked] = shuffle([word, other]) as [Word, Word]
      return { shown: [first, second], asked, why: teaching?.why[unasked.text] }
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
export function planSteps({ pattern, warmUpFrom, sentence, together = false, isTaught, toMake = [], chosen, shuffle }: Input): Step[] {
  const warmUps = warmUpFrom.flatMap((one) => askPairs(one, shuffle, WARM_UPS_EACH))
  const newTricky = sentence?.trickyWords.filter(({ word }) => !isTaught(word.text)) ?? []

  // As in Spell Book: the chains with the most new words, then new words to spell. Those already made come after, in any order.
  const makesOf = ({ steps }: Chain) => steps.map(({ word }) => word.text)
  const newIn = (chain: Chain) => new Set(makesOf(chain).filter((text) => toMake.includes(text))).size
  const chains = chosen?.flatMap((at) => pattern.chains[at] ?? []) ?? shuffle(pattern.chains).sort((a, b) => newIn(b) - newIn(a)).slice(0, CHAINS)
  const inChains = new Set(chains.flatMap(makesOf))
  const isNew = ({ word }: SpellingWord) => Number(toMake.includes(word.text) && !inChains.has(word.text))
  const spelling = shuffle(pattern.spelling).sort((a, b) => isNew(b) - isNew(a)).slice(0, SPELLINGS)

  return [
    ...(warmUps.length > 0 ? [{ kind: 'warm-up', items: warmUps } as const] : []),
    { kind: 'lesson' },
    { kind: 'pair', items: askPairs(pattern, shuffle) },
    ...chains.flatMap((chain): Step[] => [
      { kind: 'chain', chain },
      { kind: 'read', words: [chain.start, ...chain.steps.map((step) => step.word)] },
    ]),
    { kind: 'spelling', words: spelling },
    ...(pattern.otherSound ? [{ kind: 'other-sound', other: pattern.otherSound } as const] : []),
    ...(pattern.teaching?.breakers ? [{ kind: 'rule-breakers', breakers: pattern.teaching.breakers } as const] : []),
    ...(newTricky.length > 0 ? [{ kind: 'tricky', words: newTricky } as const] : []),
    ...(sentence ? [{ kind: 'sentence', sentence, together } as const] : []),
  ]
}

/** How many misses a part of the lesson may have and still have gone well. Spell Book's rule. */
const MISSES_ALLOWED = 1

/** The step after `at`. Rule breakers are only for a child who found the lesson easy enough: one miss at most in the pairs, and one in the chains. */
export function stepAfter(steps: readonly Step[], at: number, { pair, chain }: Misses): number {
  const wentWell = pair <= MISSES_ALLOWED && chain <= MISSES_ALLOWED
  return steps[at + 1]?.kind === 'rule-breakers' && !wentWell ? at + 2 : at + 1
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
