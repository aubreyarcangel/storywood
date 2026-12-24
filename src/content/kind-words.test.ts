import { expect, it } from 'vitest'
import { chainTry, rudeInTiles, spellingTries, wrongStart, wrongWith, wrongWithLine, wrongWithTry } from '../../content/kind-words.mjs'

const real = (word: string) => word === 'as'

it('finds a negative word with any ending', () => {
  for (const word of ['sad', 'saddest', 'cries', 'hitting', 'scared', 'crying', 'killed', 'painful']) expect(wrongWith(word), word).toBeTruthy()
})

it('leaves kind words that look like negative ones', () => {
  for (const word of ['string', 'sing', 'dishes', 'means', 'class', 'shell', 'skill', 'button', 'hats', 'butter', 'prickly', 'shaggy']) expect(wrongWith(word), word).toBeUndefined()
})

it('finds words that are negative only together', () => {
  expect(wrongWithLine('"Go away!" said Fox.')).toHaveLength(1)
  expect(wrongWithLine('The hen is stuck in the mud.')).not.toEqual([])
  expect(wrongWithLine("the fox's 'bad' hat")).toHaveLength(1)
  expect(wrongWithLine('We go down the slide.')).toEqual([])
})

it('finds what a wrong tile makes, by eye and by ear', () => {
  expect(chainTry('map', 'mat', 'd')).toBe('mad')
  expect(chainTry('cash', 'dash', 'b')).toBe('bash')
  expect(spellingTries('sock', 'i')).toContain('sick')
  expect(wrongWithTry('kil', real)).toBeTruthy()
  expect(wrongWithTry('as', real)).toBeUndefined()
})

it('reads a tray as a child might, side by side', () => {
  expect(rudeInTiles('fat', 'r', ['f', 'a', 'r', 't'])).toBe('fart')
  expect(rudeInTiles('cat', 'm', ['t', 'm', 'c', 'a'])).toBeUndefined()
})

it('finds a bad word in the start of a kind one', () => {
  expect(wrongStart('made')).toBe('mad')
  expect(wrongStart('butter')).toBe('butt')
  expect(wrongStart('light')).toBeUndefined()
  expect(wrongStart('bad')).toBeUndefined()
})
