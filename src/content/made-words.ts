import { pairsMeeting, WORDS_IN_A_ROW, type Pairs } from './apart'
import { notBeside, wordBookLines } from './lines'
import type { Pattern, Word } from './types'

/**
 * Every word a pattern asks a child to make from letters: in the lesson, in the chains and in the spelling. Two patterns can ask for the
 * same word, and it is then in both, so that a pattern has the same words whatever other patterns there are. Words made in two moves take
 * the place of the chains. The ones that do not change belong to an earlier pattern.
 */
export function wordsToMake({ teaching, twoMoves, squeezing, chains, spelling }: Pattern): Word[] {
  const asked = [
    ...(squeezing?.lesson ?? teaching?.makes ?? []).map(({ word }) => word),
    ...(twoMoves ? twoMoves.words.filter(({ spare }) => !spare) : chains.flatMap(({ steps }) => steps)).map(({ word }) => word),
    ...spelling.map(({ word }) => word),
  ]
  return [...new Map(asked.map((word) => [word.text, word])).values()]
}

/** Pairs that read badly together, in either order. The reading sheets keep the first ones apart too. */
export const notNeighbors: Pairs = [...notBeside, ...wordBookLines.apart]

/** How badly a list reads on the page, where words meet side by side or one under the other. Side by side counts twice. */
const badness = (words: readonly string[], pairs: Pairs): number =>
  pairsMeeting(words, pairs, [1]).length + pairsMeeting(words, pairs, [1, ...WORDS_IN_A_ROW]).length

/**
 * The words in the order they were made, except that two change places while that keeps apart words that read badly together. A page
 * of very few words may have no order that does, and then this is the best there is.
 */
export function inKindOrder(texts: readonly string[]): string[] {
  const pairs = notNeighbors.filter((pair) => pair.every((text) => texts.includes(text)))
  let best = [...texts]
  // Now and then no change of two helps, and then the same words are tried from another start.
  for (let start = 0; start < texts.length && badness(best, pairs) > 0; start++) {
    const order = changedAbout([...texts.slice(start), ...texts.slice(0, start)], pairs)
    if (badness(order, pairs) < badness(best, pairs)) best = order
  }
  return best
}

/** Makes the change of two words that helps most, until none helps. */
function changedAbout(words: string[], pairs: Pairs): string[] {
  let best = { order: words, badness: badness(words, pairs) }
  for (let one = 0; one < words.length; one++) {
    for (let other = one + 1; other < words.length; other++) {
      const order = [...words]
      ;[order[one], order[other]] = [words[other]!, words[one]!]
      const now = badness(order, pairs)
      if (now < best.badness) best = { order, badness: now }
    }
  }
  return best.order === words ? words : changedAbout(best.order, pairs)
}
