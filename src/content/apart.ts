/** Keeps words apart that read badly together, on a printed sheet and in the word book. */

export type Pairs = readonly (readonly string[])[]

/** How many words the book's page has in a row, on a narrow screen and on others. `word-book.css` sets the same. */
export const WORDS_IN_A_ROW = [2, 4] as const

/** Whether a list of pairs has these two, in either order. */
export const isPairIn = (pairs: Pairs, one: string, other: string): boolean => pairs.some((pair) => pair.includes(one) && pair.includes(other))

/**
 * The words in their own order, except that one which would meet a word it reads badly with waits for a later place. `meeting` says how far
 * apart in the list two words are that meet: 1 for side by side, and the number of words in a row for one under the other.
 */
export function keptApart(words: readonly string[], pairs: Pairs, meeting: readonly number[]): string[] | undefined {
  function goOn(placed: readonly string[], left: readonly string[]): string[] | undefined {
    if (left.length === 0) return [...placed]
    for (const word of left) {
      if (meeting.some((far) => placed.length >= far && isPairIn(pairs, word, placed.at(-far)!))) continue
      const order = goOn([...placed, word], left.filter((one) => one !== word))
      if (order) return order
    }
    return undefined
  }
  return goOn([], words)
}

/** The pairs that meet in this list. */
export const pairsMeeting = (words: readonly string[], pairs: Pairs, meeting: readonly number[]): string[] =>
  words.flatMap((word, i) => meeting.flatMap((far) => (i >= far && isPairIn(pairs, words[i - far]!, word) ? [`${words[i - far]} ${word}`] : [])))
