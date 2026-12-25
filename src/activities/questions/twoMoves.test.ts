import { describe, expect, it } from 'vitest'
import { allPatterns } from '../../content/patterns'
import { spelled } from '../../content/spellings'
import type { TwoMoveWord } from '../../content/types'
import { endingOf, letterOf, tryMove, twoMovesTo } from './twoMoves'

const hopping: TwoMoveWord = { from: spelled('hop'), between: 'hopp', word: spelled('hopping') }

it('changes the word first, and then puts its ending on', () => {
  expect([letterOf(hopping), endingOf(hopping)]).toEqual(['p', 'ing'])
  expect(tryMove(hopping, false, 'p')).toBe('changes')
  expect(tryMove(hopping, true, 'ing')).toBe('makes')
})

it('sends back an ending that comes before the change, the right one too', () => {
  expect(['ing', 'ed'].map((tile) => tryMove(hopping, false, tile))).toEqual(['early', 'early'])
  expect(tryMove(hopping, true, 'ed')).toBe('wrong')
})

it('takes the change from the content, so a y can turn to i the same way', () => {
  const puppies: TwoMoveWord = { from: spelled('puppy'), between: 'puppi', word: spelled('puppies') }
  expect([letterOf(puppies), endingOf(puppies)]).toEqual(['i', 'es'])
  expect(['es', 'i'].map((tile) => tryMove(puppies, false, tile))).toEqual(['early', 'changes'])
})

it('leaves a word to one move when it is made from another word, or is not on the list', () => {
  const pattern = allPatterns.find(({ id }) => id === 'dbl')!
  expect(twoMovesTo(pattern, spelled('hop'), spelled('hopping'))?.move.between).toBe('hopp')
  expect(twoMovesTo(pattern, spelled('mopping'), spelled('hopping'))).toBeUndefined()
  expect(twoMovesTo(pattern, undefined, spelled('hopping'))).toBeUndefined()
  expect(twoMovesTo({ twoMoves: undefined }, spelled('hop'), spelled('hopping'))).toBeUndefined()
})

const moves = allPatterns.flatMap(({ twoMoves }) => (twoMoves ? twoMoves.words.map((move) => [move.word.text, move, twoMoves.endings] as const) : []))
describe.each(moves)('%s', (_text, move, endings) => {
  it('can be made with the tiles on offer, in its two moves and no other way', () => {
    const tiles = [letterOf(move), ...endings]
    expect(tiles.filter((tile) => tryMove(move, false, tile) === 'changes')).toEqual([letterOf(move)])
    expect(tiles.filter((tile) => tryMove(move, true, tile) === 'makes')).toEqual([endingOf(move)])
  })
})
