import { askPairs, type PairItem } from '../questions/pairs'
import type { Shuffle } from '../shuffle'
import { wordsToShow, type WordToShow } from '../../content/meanings'
import type { Misses, Place } from '../../record'
import { putsIn } from '../questions/twoMoves'
import type { Chain, OtherSound, Pattern, PatternId, RuleBreakers, Sentence, SoundAlike, SoundAlikePair, SoundAlikes, SpellingWord, SplitWord, TwoMoves, TwoMoveWord, Word } from '../../content/types'

export type Step =
  | { kind: 'warm-up' | 'pair'; items: readonly PairItem[] }
  /** `meets` has the first pairs of words that sound the same, in the pattern about those. */
  | { kind: 'lesson'; meets?: readonly SoundAlikePair[] }
  | { kind: 'meet'; pairs: readonly SoundAlikePair[] }
  /** A sentence with a gap for each word of these pairs. */
  | { kind: 'gaps'; asked: readonly GapItem[]; isFirst: boolean }
  | { kind: 'chain'; chain: Chain }
  /** Takes the place of the chains, in a pattern where a word changes before its ending. */
  | { kind: 'two-moves'; words: readonly TwoMoveWord[] }
  | { kind: 'read'; words: readonly Word[] }
  /** `first` is shown how, and the rest are asked. */
  | { kind: 'split'; first: SplitWord; words: readonly SplitWord[] }
  | { kind: 'spelling'; words: readonly SpellingWord[] }
  | { kind: 'tricky'; words: readonly WordToShow[] }
  | { kind: 'other-sound'; other: OtherSound }
  | { kind: 'rule-breakers'; breakers: RuleBreakers }
  /** `together` when it has a pattern the child has not met, so it is one to read with someone. */
  | { kind: 'sentence'; sentence: Sentence; together: boolean }

/** One word to choose from two that sound the same. */
export interface GapItem {
  pair: SoundAlikePair
  asked: SoundAlike
}

/** How much one sitting asks for. */
const WARM_UPS_EACH = 2
const CHAINS = 2
/** Of each kind: words that change, and words that do not. */
const TWO_MOVES_EACH = 2
const SPELLINGS = 4
const SPLITS = 3
/** Pairs of words that sound the same. They are met and asked about in two goes, so that a child never has more than three new ones in mind. */
const SOUND_ALIKES = 5
const SOUND_ALIKES_FIRST = 2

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
  /** Pairs of words that sound the same that the child has met, by the first word of each. A sitting has the others first. */
  alikesMet?: readonly string[] | undefined
  /** Where a sitting that goes on stopped, with the chains or the words made in two moves that it has. */
  place?: Place | undefined
  shuffle: Shuffle
}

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

/** The pattern's own example is taken apart first, and then a few others. */
function splitStep({ splitting, example }: Pattern, shuffle: Shuffle): Step[] {
  const words = splitting?.words ?? []
  const first = words.find(({ word }) => word.text === example.text) ?? words[0]
  return first ? [{ kind: 'split', first, words: shuffle(words.filter((one) => one !== first)).slice(0, SPLITS) }] : []
}

/** Words that change, new ones first, and words that do not, in an order that does not tell which is next. Where some lose a letter and some take one in, there is one of each. */
function chooseTwoMoves({ words }: TwoMoves, toMake: readonly string[], shuffle: Shuffle): TwoMoveWord[] {
  const isNew = ({ word }: TwoMoveWord) => Number(toMake.includes(word.text))
  const newFirst = (kind: readonly TwoMoveWord[]) => shuffle(kind).sort((a, b) => isNew(b) - isNew(a))
  const changing = newFirst(words.filter(({ changes }) => changes))
  const other = changing.find((one) => Boolean(putsIn(one)) !== Boolean(putsIn(changing[0]!)))
  const both = other ? [changing[0]!, other] : changing.slice(0, TWO_MOVES_EACH)
  return shuffle([...both, ...newFirst(words.filter(({ changes }) => !changes)).slice(0, TWO_MOVES_EACH)])
}

/** The first pairs the child has not met, in the order they are written, then those with a word still to be made, and then others to fill up. */
function choosePairs({ pairs }: SoundAlikes, met: readonly string[], toMake: readonly string[]): SoundAlikePair[] {
  const rank = (pair: SoundAlikePair) => (met.includes(pair[0].word.text) ? Number(pair.some(({ word }) => toMake.includes(word.text))) : 2)
  return [...pairs].sort((a, b) => rank(b) - rank(a)).slice(0, SOUND_ALIKES)
}

/** A place counts steps, so one saved while the pattern had chains does not fit once it has two moves, or the reverse. Then only the lesson is done. */
export function fittingPlace({ twoMoves }: Pattern, place: Place | undefined): Place | undefined {
  if (!place || place.stepsDone === 0) return place
  return Boolean(twoMoves) === Boolean(place.twoMoves) ? place : { stepsDone: 0 }
}

/** The pairs of words that sound the same that these steps have. */
export const alikesIn = (steps: readonly Step[]): SoundAlikePair[] =>
  steps.flatMap((step) => (step.kind === 'lesson' ? (step.meets ?? []) : step.kind === 'meet' ? step.pairs : []))

/** Which chains, words made in two moves or pairs that sound the same these steps have, to save with the place. */
export function chosenIn({ chains, twoMoves, soundAlikes }: Pattern, steps: readonly Step[]): Pick<Place, 'chains' | 'twoMoves' | 'soundAlikes'> {
  if (soundAlikes) return { soundAlikes: alikesIn(steps).map((pair) => soundAlikes.pairs.indexOf(pair)) }
  if (twoMoves) return { twoMoves: steps.flatMap((step) => (step.kind === 'two-moves' ? step.words.map((word) => twoMoves.words.indexOf(word)) : [])) }
  return { chains: steps.flatMap((step) => (step.kind === 'chain' ? chains.indexOf(step.chain) : [])) }
}

/** Works out one sitting of the pattern activity. */
export function planSteps({ pattern, warmUpFrom, sentence, together = false, isTaught, toMake = [], alikesMet = [], place, shuffle }: Input): Step[] {
  const warmUps = warmUpFrom.flatMap((one) => askPairs(one, shuffle, WARM_UPS_EACH))
  const newTricky = (sentence ? wordsToShow(sentence) : []).filter(({ word }) => !isTaught(word.text))

  // As in Spell Book: the chains with the most new words, then new words to spell. Those already made come after, in any order.
  const makesOf = ({ steps }: Chain) => steps.map(({ word }) => word.text)
  const newIn = (chain: Chain) => new Set(makesOf(chain).filter((text) => toMake.includes(text))).size
  const { twoMoves } = pattern
  const changing = twoMoves && (place?.twoMoves?.flatMap((at) => twoMoves.words[at] ?? []) ?? chooseTwoMoves(twoMoves, toMake, shuffle))
  const chains = twoMoves ? [] : place?.chains?.flatMap((at) => pattern.chains[at] ?? []) ?? shuffle(pattern.chains).sort((a, b) => newIn(b) - newIn(a)).slice(0, CHAINS)
  const inChains = new Set([...chains.flatMap(makesOf), ...(changing ?? []).map(({ word }) => word.text)])
  const isNew = ({ word }: SpellingWord) => Number(toMake.includes(word.text) && !inChains.has(word.text))
  const { soundAlikes } = pattern
  const alikes = soundAlikes && (place?.soundAlikes?.flatMap((at) => (soundAlikes.pairs[at] ? [soundAlikes.pairs[at]] : [])) ?? choosePairs(soundAlikes, alikesMet, toMake))
  // Words that sound the same are spelled only once the child has met them.
  const toSpell = alikes ? pattern.spelling.filter(({ word }) => alikes.flat().some((one) => one.word.text === word.text)) : pattern.spelling
  const spelling = shuffle(toSpell).sort((a, b) => isNew(b) - isNew(a)).slice(0, alikes ? SOUND_ALIKES : SPELLINGS)

  return [
    ...(warmUps.length > 0 ? [{ kind: 'warm-up', items: warmUps } as const] : []),
    ...(alikes ? soundAlikeSteps(alikes, shuffle) : [{ kind: 'lesson' } as const]),
    ...(pattern.pairs.length > 0 ? [{ kind: 'pair', items: askPairs(pattern, shuffle) } as const] : []),
    ...(changing ? [{ kind: 'two-moves', words: changing } as const, { kind: 'read', words: changing.map(({ word }) => word) } as const] : []),
    ...chains.flatMap((chain): Step[] => [
      { kind: 'chain', chain },
      { kind: 'read', words: [chain.start, ...chain.steps.map((step) => step.word)] },
    ]),
    ...splitStep(pattern, shuffle),
    { kind: 'spelling', words: spelling },
    ...(pattern.otherSound ? [{ kind: 'other-sound', other: pattern.otherSound } as const] : []),
    ...(pattern.teaching?.breakers ? [{ kind: 'rule-breakers', breakers: pattern.teaching.breakers } as const] : []),
    ...(newTricky.length > 0 ? [{ kind: 'tricky', words: newTricky } as const] : []),
    ...(sentence ? [{ kind: 'sentence', sentence, together } as const] : []),
  ]
}

function soundAlikeSteps(pairs: readonly SoundAlikePair[], shuffle: Shuffle): Step[] {
  const ask = (some: readonly SoundAlikePair[]) => shuffle(some.flatMap((pair) => pair.map((asked) => ({ pair: shuffle(pair) as [SoundAlike, SoundAlike], asked }))))
  const [first, then] = [pairs.slice(0, SOUND_ALIKES_FIRST), pairs.slice(SOUND_ALIKES_FIRST)]
  return [{ kind: 'lesson', meets: first }, { kind: 'gaps', asked: ask(first), isFirst: true }, { kind: 'meet', pairs: then }, { kind: 'gaps', asked: ask(then), isFirst: false }]
}

/** How many misses a part of the lesson may have and still have gone well. Spell Book's rule. */
const MISSES_ALLOWED = 1

/** The step after `at`. Rule breakers are only for a child who found the lesson easy enough: one miss at most in the pairs, and one in the chains. */
export function stepAfter(steps: readonly Step[], at: number, { pair, chain }: Misses): number {
  const wentWell = pair <= MISSES_ALLOWED && chain <= MISSES_ALLOWED
  return steps[at + 1]?.kind === 'rule-breakers' && !wentWell ? at + 2 : at + 1
}
