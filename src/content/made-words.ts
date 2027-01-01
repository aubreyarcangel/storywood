import { isPairIn, WORDS_IN_A_ROW, type Pairs } from './apart'
import { notBeside, wordBookLines } from './lines'
import type { Pattern, PatternId, Word } from './types'

/**
 * Every word a pattern asks a child to make from letters: in the lesson, in the chains and in the spelling. Two patterns can ask for the
 * same word, and it is then in both, so that a pattern has the same words whatever other patterns there are. Words made in two moves take
 * the place of the chains. The ones that do not change count where they are
 * this pattern's own, as *taller* is. The others belong to an earlier pattern.
 */
export function wordsToMake({ teaching, twoMoves, squeezing, chains, spelling, words }: Pattern): Word[] {
  const own = new Set(words.map(({ text }) => text))
  const asked = [
    ...(squeezing?.lesson ?? teaching?.makes ?? []).map(({ word }) => word),
    ...(twoMoves ? twoMoves.words.filter(({ changes, word }) => changes || own.has(word.text)) : chains.flatMap(({ steps }) => steps)).map(({ word }) => word),
    ...spelling.map(({ word }) => word),
  ]
  return [...new Map(asked.map((word) => [word.text, word])).values()]
}

/** The words of every pattern. A word made in two moves that no pattern counts as its own, such as *trays*, belongs to the one that asks for it, or a child who made it would never find it. */
export function wordsByPattern(patterns: readonly Pattern[]): Map<PatternId, Word[]> {
  const lists = new Map(patterns.map((pattern) => [pattern.id, wordsToMake(pattern)]))
  const counted = new Set([...lists.values()].flat().map(({ text }) => text))
  for (const { id, twoMoves } of patterns) {
    for (const { word } of twoMoves?.words ?? []) {
      if (counted.has(word.text)) continue
      counted.add(word.text)
      lists.get(id)!.push(word)
    }
  }
  return lists
}

/** Pairs that read badly together, in either order. The reading sheets keep the first ones apart too. */
export const notNeighbors: Pairs = [...notBeside, ...wordBookLines.apart]

/**
 * The words in the order they were made, except that two change places while that keeps apart words that read badly together. A page
 * of very few words may have no order that does, and then this is the best there is.
 */
export function inKindOrder(texts: readonly string[]): string[] {
  // Every change of two words is tried, so each pair is looked up once, here, and not again for every try.
  const clash = texts.map((one) => texts.map((other) => one !== other && isPairIn(notNeighbors, one, other)))
  const start = texts.map((_, i) => i)
  let best = start
  // Now and then no change of two helps, and then the same words are tried from another start.
  for (let from = 0; from < texts.length && badness(best, clash) > 0; from++) {
    const order = changedAbout([...start.slice(from), ...start.slice(0, from)], clash)
    if (badness(order, clash) < badness(best, clash)) best = order
  }
  return best.map((i) => texts[i]!)
}

/** Which words, by their place in the list, read badly together. */
type Clash = readonly (readonly boolean[])[]

/** How badly an order reads on the page, where words meet side by side or one under the other. Side by side counts twice. */
function badness(order: readonly number[], clash: Clash): number {
  let bad = 0
  order.forEach((word, i) => {
    if (i >= 1 && clash[word]![order[i - 1]!]) bad += 2
    for (const far of WORDS_IN_A_ROW) if (i >= far && clash[word]![order[i - far]!]) bad++
  })
  return bad
}

/** Makes the change of two words that helps most, until none helps. */
function changedAbout(words: number[], clash: Clash): number[] {
  let best = { order: words, badness: badness(words, clash) }
  if (best.badness === 0) return words
  for (let one = 0; one < words.length; one++) {
    for (let other = one + 1; other < words.length; other++) {
      const order = [...words]
      ;[order[one], order[other]] = [words[other]!, words[one]!]
      const now = badness(order, clash)
      if (now < best.badness) best = { order, badness: now }
    }
  }
  return best.order === words ? words : changedAbout(best.order, clash)
}
