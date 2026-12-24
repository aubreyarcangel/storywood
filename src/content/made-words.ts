import type { Pattern, PatternId, Word } from './types'
import { partsTaught } from './uses'

/** Every word a pattern asks a child to make from letters: in the lesson, in the chains and in the spelling. */
const askedToMake = ({ teaching, chains, spelling }: Pattern): Word[] => [
  ...(teaching?.makes ?? []).map(({ word }) => word),
  ...chains.flatMap(({ steps }) => steps.map(({ word }) => word)),
  ...spelling.map(({ word }) => word),
]

/**
 * The words to collect in each pattern. A word is in one pattern only, so that it is not counted again: the first one that asks for it and
 * teaches a spelling in it, or else the first one that asks for it. So every pattern can be filled by playing it.
 *
 * A pattern that mixes others also has every word it asks for, or its parts, which come before it, would leave it none.
 */
export function wordsToCollect(patterns: readonly Pattern[]): ReadonlyMap<PatternId, readonly Word[]> {
  const homes = new Map<string, { word: Word; home: PatternId; teaches: boolean }>()
  for (const pattern of patterns) {
    for (const word of askedToMake(pattern)) {
      const teaches = partsTaught(word, pattern).length > 0
      const before = homes.get(word.text)
      if (!before || (teaches && !before.teaches)) homes.set(word.text, { word, home: pattern.id, teaches })
    }
  }
  const collect = new Map<PatternId, Word[]>(patterns.map(({ id }) => [id, []]))
  for (const { word, home } of homes.values()) collect.get(home)!.push(word)
  for (const mix of patterns.filter(({ id }) => patterns.some(({ partOf }) => partOf === id))) {
    collect.set(mix.id, [...new Map(askedToMake(mix).map((word) => [word.text, word])).values()])
  }
  return collect
}
