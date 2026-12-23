/** Spelling a word from tiles. Only the next right letter ever lands, so the bar only ever shows the start of the word. */
export interface Spelling {
  word: string
  tiles: readonly string[]
  /** Which tiles have landed, in order. */
  landed: readonly number[]
  /** Wrong tiles tried for the word so far. */
  misses: number
}

export const startSpelling = (word: string, tiles: readonly string[]): Spelling => ({ word, tiles, landed: [], misses: 0 })

export const isSpelled = ({ word, landed }: Spelling): boolean => landed.length === word.length

export function tryTile(spelling: Spelling, tile: number): Spelling {
  if (isSpelled(spelling) || spelling.landed.includes(tile)) return spelling
  const wanted = spelling.word[spelling.landed.length]
  return spelling.tiles[tile] === wanted
    ? { ...spelling, landed: [...spelling.landed, tile] }
    : { ...spelling, misses: spelling.misses + 1 }
}

/** The tile that would land next. */
export const nextTile = ({ word, tiles, landed }: Spelling): number =>
  tiles.findIndex((letter, i) => letter === word[landed.length] && !landed.includes(i))
