import type { PatternId, Sentence, WrongPicture } from '../../content/types'
import { isHeavy, isLiving, notBuiltWith, rightOrders } from '../../content/building'
import { shuffle } from '../shuffle'
import type { SentenceAnswered } from './round'

/** With the extra one this makes eight tiles, as many as a phone shows at once. */
const MOST_WORDS = 7

/** The word that does not belong, and the word it could be taken for. */
export type ExtraWord = Pick<WrongPicture, 'from' | 'to'>

/** A sentence being built from its own words and one extra. */
export interface Build {
  sentence: Sentence
  extra: ExtraWord
  /** Every word on offer, in the order shown. */
  tiles: readonly string[]
  /** For each place in the sentence, which tile is there. */
  board: readonly (number | undefined)[]
  /** `wrong` is a full board that is not a right order, for the moment before its tiles go back. */
  phase: 'building' | 'wrong' | 'done'
  misses: number
  /** The first full board. */
  firstAnswer?: { right: boolean; misread: boolean }
}

export type BuildAction = { type: 'place'; tile: number } | { type: 'take'; place: number } | { type: 'put back' }

const wordsOf = ({ text }: Sentence) => text.replace(/[^A-Za-z' ]/g, '').split(' ')
/** "the" for "The" is still the right word. */
const same = (a: string | undefined, b: string | undefined) => a?.toLowerCase() === b?.toLowerCase()

/** *The duck is sleeping in the nest* could also be *The duck in the nest is sleeping*. After *is*, the place can only come last. */
const placeCouldMove = (words: readonly string[]) => words.some((word, i) => /^(in|on|up|down|under)$/.test(word) && !/(^is|^are|'s|'re)$/.test(words[i - 1] ?? ''))

/**
 * The extra words that may be offered with this sentence, or none when it cannot be built. Every order that fits the
 * picture has to be known (`rightOrders`), and no order may be unkind, so there is never more than one animal among the tiles, nor anything
 * heavy to put on top of them.
 */
export function extraWords(sentence: Sentence): ExtraWord[] {
  const words = wordsOf(sentence).map((word) => word.toLowerCase())
  if (words.length > MOST_WORDS || words.some((word) => notBuiltWith.has(word)) || words.filter(isLiving).length > 1 || placeCouldMove(words)) return []
  const couldSquash = (word: string) => isHeavy(word) && words.includes('on') && words.some(isLiving)
  if (words.some(couldSquash)) return []
  // In *The pig is in the truck*, "on" would let the truck go on the pig.
  const letsSquash = (word: string) => word === 'on' && words.some(isHeavy) && words.some(isLiving)
  // *The ball is smaller than the box* and *The box is bigger than the ball* are both right.
  const turnsItAround = (word: string) => words[words.indexOf('than') - 1] === word
  return sentence.wrong.filter(({ from, to }) => !isLiving(to) && !couldSquash(to) && !letsSquash(to) && !turnsItAround(from) && !notBuiltWith.has(to) && !words.includes(to)).map(({ from, to }) => ({ from, to }))
}

export function startBuild(sentence: Sentence, extra: ExtraWord, random: () => number): Build {
  const words = wordsOf(sentence)
  // Beside the capital of "He", a small "she" would give itself away.
  const shown = same(words[0], extra.from) ? extra.to[0]!.toUpperCase() + extra.to.slice(1) : extra.to
  let tiles = shuffle([...words, shown], random)
  // Never handed over already in order.
  const inOrder = tiles.filter((tile) => tile !== shown)
  if (rightOrders(sentence).some((order) => wordsOf(order).every((word, i) => same(word, inOrder[i])))) tiles = tiles.reverse()
  return { sentence, extra, tiles, board: words.map(() => undefined), phase: 'building', misses: 0 }
}

function rightIn(order: Sentence, { tiles, board }: Build): number {
  const wrongAt = wordsOf(order).findIndex((word, i) => !same(word, tiles[board[i] ?? -1]))
  return wrongAt < 0 ? board.length : wrongAt
}

/** The right order that the child is making: the one that most of the board fits from the start, or else the sentence as it is written. */
export const orderMade = (build: Build): Sentence =>
  rightOrders(build.sentence).reduce((best, order) => (rightIn(order, build) > rightIn(best, build) ? order : best))

/** How many words from the start are right. */
export const rightSoFar = (build: Build): number => rightIn(orderMade(build), build)

/** Taps that make no sense right now change nothing. */
export function playBuild(build: Build, action: BuildAction): Build {
  const { tiles, board, phase, extra } = build
  switch (action.type) {
    case 'place': {
      const place = board.indexOf(undefined)
      if (phase !== 'building' || place < 0 || !(action.tile in tiles) || board.includes(action.tile)) return build
      const after = { ...build, board: board.map((tile, i) => (i === place ? action.tile : tile)) }
      if (after.board.includes(undefined)) return after
      const right = rightSoFar(after) === board.length
      const tookItsPlace = wordsOf(orderMade(after)).some((word, i) => same(word, extra.from) && same(tiles[after.board[i] ?? -1], extra.to))
      const firstAnswer = build.firstAnswer ?? { right, misread: tookItsPlace }
      return right ? { ...after, firstAnswer, phase: 'done' } : { ...after, firstAnswer, phase: 'wrong', misses: build.misses + 1 }
    }
    case 'take':
      if (phase !== 'building' || board[action.place] === undefined) return build
      return { ...build, board: board.map((tile, place) => (place === action.place ? undefined : tile)) }
    case 'put back': {
      if (phase !== 'wrong') return build
      const kept = rightSoFar(build)
      return { ...build, phase: 'building', board: board.map((tile, place) => (place < kept ? tile : undefined)) }
    }
  }
}

/** After two misses, the tile to use next. None while something on the board is wrong. */
export function shownTile(build: Build): number | undefined {
  const place = build.board.indexOf(undefined)
  if (build.phase !== 'building' || build.misses < 2 || rightSoFar(build) !== place) return undefined
  const word = wordsOf(orderMade(build))[place]
  const free = build.tiles.flatMap((tile, i) => (same(tile, word) && !build.board.includes(i) ? [i] : []))
  return free.find((i) => build.tiles[i] === word) ?? free[0]
}

/** What the reading record is told, from the first full board on. */
export function answerOfBuild({ sentence, extra, firstAnswer }: Build, patternsIn: (word: string) => PatternId[]): SentenceAnswered | undefined {
  if (!firstAnswer) return undefined
  return {
    type: 'sentence answered',
    sentence: sentence.id,
    // As with choosing a picture, everything needed to answer is on the screen.
    answer: firstAnswer.right ? 'right' : 'missed',
    // Words in the wrong order say nothing against a pattern.
    misread: firstAnswer.misread ? patternsIn(extra.from) : [],
  }
}

/** Every sentence that can be built, for the owner to read before a child does. */
export function everyBuiltSentence(sentences: readonly Sentence[]): string {
  const rows = sentences.flatMap((sentence) => {
    const extras = extraWords(sentence)
    return extras.length > 0 ? [`| ${sentence.text} | ${extras.map(({ to }) => to).join(', ')} | ${rightOrders(sentence).slice(1).map(({ text }) => text).join(' ')} |`] : []
  })
  return `# Every sentence a child can build

The tests write this file. A child sees the picture and the sentence's own words mixed up, with one extra word that does not belong.
Each extra word is one that the sentence's wrong pictures already use. Sentences that are not here are only for reading.
A child who makes one of the other right orders is told it is right, and sees and hears the order they made.

| Sentence | Extra word, one of | Also right |
|---|---|---|
${rows.join('\n')}
`
}
