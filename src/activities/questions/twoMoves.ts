import type { Pattern, TwoMoves, TwoMoveWord, Word } from '../../content/types'
import { textMove } from './chainMove'

export interface TwoMovesFound {
  move: TwoMoveWord
  content: TwoMoves
}

/** The two moves that turn `from` into `word`, and what goes with them, or nothing where one move does it. */
export function twoMovesTo({ twoMoves }: Pick<Pattern, 'twoMoves'>, from: Word | undefined, word: Word): TwoMovesFound | undefined {
  const move = twoMoves?.words.find((one) => one.changes && one.word.text === word.text && one.from.text === from?.text)
  return twoMoves && move && { move, content: twoMoves }
}

/** The tile beside the endings: the second p of *hopping*, or one that *jumping* does not need. There is none where the change is a letter taken off. */
export function letterOf({ from, between, spare }: TwoMoveWord): string | undefined {
  return spare ?? (textMove(from.text, between).letters || undefined)
}

export const endingOf = ({ between, word }: TwoMoveWord): string => word.text.slice(between.length)

/** Where the letter stands that has to come off: the e of *hope*. */
export function comesOffAt({ from, between }: TwoMoveWord): number | undefined {
  const { at, letters } = textMove(from.text, between)
  return from.text === between || letters ? undefined : at
}

/** Why a move does not count: an ending before the change, a letter for a word that does not change, another letter than the one that comes off, or another ending. */
export type Miss = 'early' | 'extra' | 'stays on' | 'wrong'

/** What a tile does. A miss never lands. */
export function tryMove(move: TwoMoveWord, changed: boolean, tile: string): 'changes' | 'makes' | Miss {
  if (tile === letterOf(move)) return move.changes ? 'changes' : 'extra'
  if (!changed) return 'early'
  return tile === endingOf(move) ? 'makes' : 'wrong'
}

/** What taking off the letter at `place` does. One that has to stay goes back. */
export function tryTaking(move: TwoMoveWord, place: number): 'changes' | Miss {
  if (!move.changes) return 'extra'
  return place === comesOffAt(move) ? 'changes' : 'stays on'
}
