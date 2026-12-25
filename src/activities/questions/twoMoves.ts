import type { Pattern, TwoMoves, TwoMoveWord, Word } from '../../content/types'
import { textMove } from './chainMove'

export interface TwoMovesFound {
  move: TwoMoveWord
  content: TwoMoves
}

/** The two moves that turn `from` into `word`, and what goes with them, or nothing where one move does it. */
export function twoMovesTo({ twoMoves }: Pick<Pattern, 'twoMoves'>, from: Word | undefined, word: Word): TwoMovesFound | undefined {
  const move = twoMoves?.words.find((one) => !one.spare && one.word.text === word.text && one.from.text === from?.text)
  return twoMoves && move && { move, content: twoMoves }
}

/** The tile beside the endings: the second p of *hopping*, or one that *jumping* does not need. */
export const letterOf = ({ from, between, spare }: TwoMoveWord): string => spare ?? textMove(from.text, between).letters

export const endingOf = ({ between, word }: TwoMoveWord): string => word.text.slice(between.length)

/** Why a tile goes back: an ending before the change, a letter for a word that does not change, or another ending. */
export type Miss = 'early' | 'extra' | 'wrong'

/** What a tile does. A miss never lands. */
export function tryMove(move: TwoMoveWord, changed: boolean, tile: string): 'changes' | 'makes' | Miss {
  if (tile === letterOf(move)) return move.spare ? 'extra' : 'changes'
  if (!changed) return 'early'
  return tile === endingOf(move) ? 'makes' : 'wrong'
}
