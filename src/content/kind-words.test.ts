import { expect, it } from 'vitest'
import { badInTiles, chainTry, peopleIn, spellingTries, wrongStart, wrongWith, wrongWithLine, wrongWithTry } from '../../content/kind-words.mjs'

const real = (word: string) => word === 'as'

it('finds a negative word with any ending', () => {
  for (const word of ['sad', 'saddest', 'cries', 'hitting', 'scared', 'crying', 'killed', 'painful']) expect(wrongWith(word), word).toBeTruthy()
})

it('leaves kind words that look like negative ones', () => {
  for (const word of ['string', 'sing', 'dishes', 'means', 'class', 'shell', 'skill', 'button', 'hats', 'butter', 'prickly', 'shaggy']) expect(wrongWith(word), word).toBeUndefined()
})

it('finds royalty, in a line, by a wrong tile and in a tray', () => {
  for (const word of ['king', 'kings', 'queen', 'prince', 'princess', 'princesses', 'crown', 'crowns', 'castle', 'castles', 'sandcastles']) expect(wrongWith(word), word).toBe('royalty')
  for (const word of ['kingfisher', 'knight', 'ring', 'kicking', 'crow', 'brown']) expect(wrongWith(word), word).toBeUndefined()
  expect(wrongWithLine('The king has a crown.')).toHaveLength(2)
  expect(wrongWithTry('king', real)).toBe('royalty')
  expect(badInTiles('wing', 'k', ['w', 'k', 'i', 'n', 'g'])).toBe('king')
})

// The two that got through, so that nobody has to read a slur here to test for one.
it('finds words unkind to a group of people, in a word, a tray and a wrong tile', () => {
  const reason = 'unkind to a group of people'
  for (const word of ['tomboy', 'housewife', 'bossy']) expect(wrongWith(word), word).toBe(reason)
  for (const word of ['hike', 'chin', 'spoon', 'honk', 'snip', 'skin', 'hall', 'pig']) expect(wrongWith(word), word).toBeUndefined()
  expect(badInTiles('pig', 'e', ['g', 'i', 'p', 'e'])).toBeTruthy()
  expect(badInTiles('pig', 'e', ['i', 'g', 'e', 'p'])).toBeUndefined()
  expect(badInTiles('hall', 'g', ['l', 'g', 'h', 'a', 'l'])).toBeTruthy()
  expect(badInTiles('hall', 'r', ['l', 'r', 'h', 'a', 'l'])).toBeUndefined()
})

it('finds words for people, and leaves animals and their jobs', () => {
  expect(peopleIn('The boys and the lady wave at the clown.')).toEqual(['boys', 'lady', 'clown'])
  expect(peopleIn('The kid, the baker and the robot thank Goat and her daughter.')).toEqual([])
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
  expect(badInTiles('fat', 'r', ['f', 'a', 'r', 't'])).toBe('fart')
  expect(badInTiles('cat', 'm', ['t', 'm', 'c', 'a'])).toBeUndefined()
})

it('reads a tray from right to left too', () => {
  expect(badInTiles('flag', 'm', ['g', 'a', 'f', 'm', 'l'])).toBeTruthy()
  expect(badInTiles('pool', 'm', ['m', 'o', 'o', 'p', 'l'])).toBe('poo')
  expect(badInTiles('pool', 'm', ['o', 'p', 'l', 'm', 'o'])).toBeUndefined()
})

it('finds a bad word in the start of a kind one', () => {
  expect(wrongStart('made')).toBe('mad')
  expect(wrongStart('butter')).toBe('butt')
  expect(wrongStart('light')).toBeUndefined()
  expect(wrongStart('bad')).toBeUndefined()
})
