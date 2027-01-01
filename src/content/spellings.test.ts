import { expect, test } from 'vitest'
import { allPatterns } from './patterns'

// Its first a was once lit up while the voice spoke of the last one.
test('the end of garage is what lights up, and not its first a', () => {
  const garage = allPatterns.find(({ id }) => id === 'age')?.teaching?.breakers?.words.find(({ text }) => text === 'garage')
  expect(garage?.oddAt).toEqual([3, 4, 5])
})
