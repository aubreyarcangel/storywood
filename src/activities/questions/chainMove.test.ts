import { expect, it } from 'vitest'
import { spelled } from '../../content/spellings'
import { chainMove, comeOff, takesAway } from './chainMove'

it('puts a whole ending on in one move', () => {
  expect(chainMove(spelled('box'), spelled('boxes'))).toEqual({ at: 3, out: 0, letters: 'es' })
})

it('changes one letter between two magic e words', () => {
  expect(chainMove(spelled('whale'), spelled('while'))).toEqual({ at: 2, out: 1, letters: 'i' })
})

it('lets either of two same letters be taken away', () => {
  const places = (from: string, to: string) => comeOff(spelled(from), spelled(to)).map(({ place }) => place).filter((place) => takesAway(spelled(from), spelled(to), place))
  expect(places('meet', 'met')).toEqual([1, 2])
  expect(places('foxes', 'fox')).toEqual([3])
  expect(places('wing', 'win')).toEqual([3])
})

it('keeps an ending that comes off in one move together', () => {
  const letters = (from: string, to: string) => comeOff(spelled(from), spelled(to)).map((one) => one.letters)
  expect(letters('picking', 'pick')).toEqual(['p', 'i', 'c', 'k', 'ing'])
  expect(letters('meet', 'met')).toEqual(['m', 'e', 'e', 't'])
})

it('puts a part on in front whole, and takes it off whole, where both start with the same letter', () => {
  expect(chainMove(spelled('match'), spelled('mismatch'))).toEqual({ at: 0, out: 0, letters: 'mis' })
  expect(chainMove(spelled('mismatch'), spelled('match'))).toEqual({ at: 0, out: 3, letters: '' })
})
