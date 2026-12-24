import { expect, it } from 'vitest'
import { spelled } from '../../content/spellings'
import { chainMove, takesAway } from './chainMove'

it('puts a whole ending on in one move', () => {
  expect(chainMove(spelled('box'), spelled('boxes'))).toEqual({ at: 3, out: 0, letters: 'es' })
})

it('changes one letter between two magic e words', () => {
  expect(chainMove(spelled('whale'), spelled('while'))).toEqual({ at: 2, out: 1, letters: 'i' })
})

it('lets either of two same letters be taken away', () => {
  const places = (from: string, to: string) => [...from].map((_, place) => place).filter((place) => takesAway(spelled(from), spelled(to), place))
  expect(places('meet', 'met')).toEqual([1, 2])
  expect(places('foxes', 'fox')).toEqual([3, 4])
  expect(places('wing', 'win')).toEqual([3])
})
