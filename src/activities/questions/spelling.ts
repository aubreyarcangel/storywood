/** Spelling a word from tiles. Only the next right letter ever lands, so the bar only ever shows the start of the word. */
export interface Spelling {
  word: string
  tiles: readonly string[]
  /** Which tiles have landed, in order. */
  landed: readonly number[]
  /** Wrong tiles tried for the word so far. */
  misses: number
  /** The letters' places where a new beat begins. */
  newBeats: readonly number[]
  /** Wrong tiles tried since the beat being spelled began. */
  missesInBeat: number
}

export const startSpelling = (word: string, tiles: readonly string[], newBeats: readonly number[] = []): Spelling =>
  ({ word, tiles, landed: [], misses: 0, newBeats, missesInBeat: 0 })

export const isSpelled = ({ word, landed }: Spelling): boolean => landed.length === word.length

export function tryTile(spelling: Spelling, tile: number): Spelling {
  if (isSpelled(spelling) || spelling.landed.includes(tile)) return spelling
  const wanted = spelling.word[spelling.landed.length]
  if (spelling.tiles[tile] !== wanted) return { ...spelling, misses: spelling.misses + 1, missesInBeat: spelling.missesInBeat + 1 }
  const landed = [...spelling.landed, tile]
  return { ...spelling, landed, missesInBeat: spelling.newBeats.includes(landed.length) ? 0 : spelling.missesInBeat }
}

/** The tile to light after two misses. Help in one beat of a long word does not go on into the next. */
export const litTile = (spelling: Spelling): number | undefined => (spelling.missesInBeat > 1 ? nextTile(spelling) : undefined)

/** The tile that would land next. */
export const nextTile = ({ word, tiles, landed }: Spelling): number =>
  tiles.findIndex((letter, i) => letter === word[landed.length] && !landed.includes(i))
