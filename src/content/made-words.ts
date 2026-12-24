import { notBeside, wordBookLines } from './lines'
import type { Pattern, Word } from './types'

/**
 * Every word a pattern asks a child to make from letters: in the lesson, in the chains and in the spelling. Two patterns can ask for the
 * same word, and it is then in both, so that a pattern has the same words whatever other patterns there are.
 */
export function wordsToMake({ teaching, chains, spelling }: Pattern): Word[] {
  const asked = [
    ...(teaching?.makes ?? []).map(({ word }) => word),
    ...chains.flatMap(({ steps }) => steps.map(({ word }) => word)),
    ...spelling.map(({ word }) => word),
  ]
  return [...new Map(asked.map((word) => [word.text, word])).values()]
}

/** Pairs that read badly side by side, in either order. The reading sheets keep the first ones apart too. */
export const notNeighbors: readonly (readonly string[])[] = [...notBeside, ...wordBookLines.apart]
const readWell = (one: string | undefined, other: string | undefined) => !notNeighbors.some((pair) => pair.includes(one!) && pair.includes(other!))

/** The words in the order they were made, except that one that would read badly beside the word before it goes in earlier, or waits for more words. */
export function inKindOrder(texts: readonly string[]): string[] {
  const placed: string[] = []
  let waiting: string[] = []
  for (const text of texts) {
    waiting = [...waiting, text].filter((word) => !putIn(placed, word))
  }
  return [...placed, ...waiting]
}

/** Puts it in the last place where it reads well. False when there is none. */
function putIn(placed: string[], word: string): boolean {
  for (let at = placed.length; at >= 0; at--) {
    if (!readWell(placed[at - 1], word) || !readWell(word, placed[at])) continue
    placed.splice(at, 0, word)
    return true
  }
  return false
}
