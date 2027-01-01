import { expect, it } from 'vitest'
import { allPatterns } from '../../content/patterns'
import { pictureOfWord } from './soundAlikePictures'

it('has a picture of what each word means, for words that sound the same', () => {
  const words = allPatterns.flatMap(({ soundAlikes }) => soundAlikes?.pairs.flat().map(({ word }) => word.text) ?? [])
  expect(words.length).toBeGreaterThan(0)
  expect(words.filter((word) => !pictureOfWord(word))).toEqual([])
})
