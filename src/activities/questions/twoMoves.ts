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

/** The letter that goes in to change the word: the second p of *hopping*, or the i of *puppies*. There is none where the change is a letter taken off. */
export const putsIn = ({ from, between }: TwoMoveWord): string | undefined => textMove(from.text, between).letters || undefined

/** The tile beside the endings: the letter that goes in, or one that *jumping* does not need. There is none in a lesson where letters only come off. */
export const letterOf = (move: TwoMoveWord): string | undefined => move.spare ?? putsIn(move)

/** Where the letter stands that another takes the place of: the y of *puppy*. */
export function swapsAt({ from, between }: TwoMoveWord): number | undefined {
  const { at, out, letters } = textMove(from.text, between)
  return out && letters ? at : undefined
}

/** Whether the lesson's words only get longer, as *hop* does, and never lose a letter or swap one. */
export const onlyDoubles = ({ words }: TwoMoves): boolean => words.every(({ from, between }) => between.startsWith(from.text))

export const endingOf = ({ between, word }: TwoMoveWord): string => word.text.slice(between.length)

/** Where the letter stands that has to come off: the e of *hope*. */
export function comesOffAt({ from, between }: TwoMoveWord): number | undefined {
  const { at, letters } = textMove(from.text, between)
  return from.text === between || letters ? undefined : at
}

/** Why a move does not count: an ending before the change, a letter for a word that does not change, another letter than the one the change is about, or another ending. */
export type Miss = 'early' | 'extra' | 'stays on' | 'wrong'

/** What a tile does. A miss never lands. */
export function tryMove(move: TwoMoveWord, changed: boolean, tile: string): 'changes' | 'makes' | Miss {
  if (!changed && tile === putsIn(move)) return 'changes'
  if (!move.changes && tile === move.spare) return 'extra'
  if (!changed) return tile === move.spare ? 'stays on' : 'early'
  return tile === endingOf(move) ? 'makes' : 'wrong'
}

/** What taking off the letter at `place` does. One that has to stay goes back. */
export function tryTaking(move: TwoMoveWord, place: number): 'changes' | Miss {
  if (!move.changes) return 'extra'
  return place === comesOffAt(move) ? 'changes' : 'stays on'
}
