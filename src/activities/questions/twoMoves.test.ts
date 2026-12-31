import { expect, it } from 'vitest'
import { allPatterns } from '../../content/patterns'
import { spelled } from '../../content/spellings'
import type { TwoMoveWord } from '../../content/types'
import { comesOffAt, endingOf, letterOf, tryMove, tryTaking, twoMovesTo } from './twoMoves'

const hopping: TwoMoveWord = { from: spelled('hop'), changes: true, between: 'hopp', word: spelled('hopping') }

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
  const puppies: TwoMoveWord = { from: spelled('puppy'), changes: true, between: 'puppi', word: spelled('puppies') }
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

it('has a letter for a word that does not change too, which always goes back', () => {
  const jumping: TwoMoveWord = { from: spelled('jump'), changes: false, between: 'jump', spare: 'p', word: spelled('jumping') }
  expect([letterOf(jumping), endingOf(jumping)]).toEqual(['p', 'ing'])
  expect(['p', 'ed', 'ing'].map((tile) => tryMove(jumping, true, tile))).toEqual(['extra', 'wrong', 'makes'])
})

it('takes the e off hope, and sends every other letter back', () => {
  const hoping: TwoMoveWord = { from: spelled('hope'), changes: true, between: 'hop', word: spelled('hoping') }
  expect([letterOf(hoping), endingOf(hoping), comesOffAt(hoping)]).toEqual([undefined, 'ing', 3])
  expect([0, 1, 2, 3].map((place) => tryTaking(hoping, place))).toEqual(['stays on', 'stays on', 'stays on', 'changes'])
  expect([tryMove(hoping, false, 'ing'), tryMove(hoping, true, 'ing')]).toEqual(['early', 'makes'])
})

it('takes nothing off a word that does not change, its e included', () => {
  const helping: TwoMoveWord = { from: spelled('help'), changes: false, between: 'help', word: spelled('helping') }
  expect([letterOf(helping), comesOffAt(helping)]).toEqual([undefined, undefined])
  expect([0, 1, 2, 3].map((place) => tryTaking(helping, place))).toEqual(['extra', 'extra', 'extra', 'extra'])
  expect(tryMove(helping, true, 'ing')).toBe('makes')
})

const moves = allPatterns.flatMap(({ twoMoves }) => (twoMoves ? twoMoves.words.map((move) => [move.word.text, move, twoMoves.endings] as const) : []))
it.each(moves)('%s can be made with the tiles on offer, and in no other way', (_text, move, endings) => {
  const letter = letterOf(move)
  const tiles = [...(letter ? [letter] : []), ...endings]
  const changing = [...tiles.filter((tile) => tryMove(move, false, tile) === 'changes'), ...[...move.from.text].filter((_, place) => tryTaking(move, place) === 'changes')]
  expect(changing).toEqual(move.changes ? [letter ?? 'e'] : [])
  expect(tiles.filter((tile) => tryMove(move, true, tile) === 'makes')).toEqual([endingOf(move)])
})
