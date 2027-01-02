import { expect, test } from 'vitest'
import { allPatterns } from './patterns'
import { patternsIn } from './spellings'

// Its first a was once lit up while the voice spoke of the last one.
test('the end of garage is what lights up, and not its first a', () => {
  const garage = allPatterns.find(({ id }) => id === 'age')?.teaching?.breakers?.words.find(({ text }) => text === 'garage')
  expect(garage?.oddAt).toEqual([3, 4, 5])
})

test('counts no lesson for what only looks like an ending', () => {
  expect(patternsIn('shipment')).not.toContain('en')
  expect(patternsIn('wooden')).toContain('en')
  expect(patternsIn('famous')).not.toContain('s_end')
  expect(patternsIn('beds')).toContain('s_end')
})
