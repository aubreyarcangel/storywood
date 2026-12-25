import type { Pattern, TwoMoves, TwoMoveWord, Word } from '../../content/types'
import { textMove } from './chainMove'

export interface TwoMovesFound {
  move: TwoMoveWord
  content: TwoMoves
}

/** The two moves that turn `from` into `word`, and what goes with them, or nothing where one move does it. */
export function twoMovesTo({ twoMoves }: Pick<Pattern, 'twoMoves'>, from: Word | undefined, word: Word): TwoMovesFound | undefined {
  const move = twoMoves?.words.find((one) => one.word.text === word.text && one.from.text === from?.text)
  return twoMoves && move && { move, content: twoMoves }
}

/** The tile that changes the word before its ending: the second p of *hopping*. */
export const letterOf = ({ from, between }: TwoMoveWord): string => textMove(from.text, between).letters

export const endingOf = ({ between, word }: TwoMoveWord): string => word.text.slice(between.length)

/** What a tile does: `early` is an ending before the change, and `wrong` is another ending after it. Neither ever lands. */
export function tryMove(move: TwoMoveWord, changed: boolean, tile: string): 'changes' | 'makes' | 'early' | 'wrong' {
  if (!changed) return tile === letterOf(move) ? 'changes' : 'early'
  return tile === endingOf(move) ? 'makes' : 'wrong'
}
