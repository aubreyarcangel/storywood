import bookFile from '../../content/word-book-lines.json'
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

const apart = new Set(bookFile.apart.map((pair) => pair.join(' ')))
const goTogether = (first: string | undefined, second: string | undefined) => !apart.has(`${first} ${second}`)

/** The words in the order they were made, except that one that would read badly right after another goes in a little earlier. */
export function inKindOrder(texts: readonly string[]): string[] {
  const placed: string[] = []
  for (const text of texts) {
    let at = placed.length
    while (at > 0 && !(goTogether(placed[at - 1], text) && goTogether(text, placed[at]))) at--
    placed.splice(at === 0 && !goTogether(text, placed[0]) ? placed.length : at, 0, text)
  }
  return placed
}
