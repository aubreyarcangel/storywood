import { expect, it } from 'vitest'
import { pairsMeeting, WORDS_IN_A_ROW } from './apart'
import { inKindOrder, notNeighbors, wordsByPattern, wordsToMake } from './made-words'
import { allPatterns } from './patterns'

const textsIn = (id: string) => wordsToMake(allPatterns.find((pattern) => pattern.id === id)!).map(({ text }) => text)

it('collects every word a pattern asks for once, also one that another pattern asks for', () => {
  expect(textsIn('short-a')).toContain('cat')
  expect(textsIn('c_or_k')).toContain('cat')
  for (const { id } of allPatterns) {
    expect(new Set(textsIn(id)).size).toBe(textsIn(id).length)
    expect(textsIn(id).length, id).toBeGreaterThanOrEqual(5)
  }
})

it('has a place for every word a child makes in two moves, and leaves the other lists as they are', () => {
  const lists = wordsByPattern(allPatterns)
  const everywhere = new Set([...lists.values()].flat().map(({ text }) => text))
  for (const { id, twoMoves } of allPatterns) for (const { word } of twoMoves?.words ?? []) expect(everywhere, `${id}: ${word.text}`).toContain(word.text)
  expect(lists.get('y_to_i')!.map(({ text }) => text)).toContain('trays')
  expect(lists.get('dbl')!.map(({ text }) => text)).toEqual(textsIn('dbl'))
})

it('keeps the words of the chains that the two moves take the place of', () => {
  // *Flapping* left the book with an earlier update. *Sweetest* has no letter to double, but no line says why, and its letters are poor ones to spell with.
  const lists = wordsByPattern(allPatterns)
  const gone = allPatterns.flatMap((pattern) => (pattern.twoMoves ? pattern.chains.flatMap(({ steps }) => steps).map(({ word }) => word.text).filter((text) => !lists.get(pattern.id)!.some((word) => word.text === text)) : []))
  expect(gone).toEqual(['flapping', 'sweetest'])
})

it('keeps words in the order they were made, and moves one only when it would read badly', () => {
  expect(inKindOrder(['cat', 'hat', 'map'])).toEqual(['cat', 'hat', 'map'])
  expect(inKindOrder(['ten', 'wet', 'bed', 'pen'])).toEqual(['wet', 'ten', 'pen', 'bed'])
  expect(inKindOrder(['wet', 'bed', 'pen'])).toEqual(['wet', 'pen', 'bed'])
})

// Each order puts every word beside another one, so between them they try every pair that is listed.
it('never lets a listed pair meet, side by side or one under the other', () => {
  for (const [id, words] of wordsByPattern(allPatterns)) {
    const texts = words.map(({ text }) => text)
    expect(pairsMeeting(inKindOrder(texts), notNeighbors, [1, ...WORDS_IN_A_ROW]), id).toEqual([])
    for (const [first, second] of notNeighbors as [string, string][]) {
      if (!texts.includes(first) || !texts.includes(second)) continue
      const rest = texts.filter((text) => text !== first && text !== second)
      for (const at of [0, 3, rest.length]) {
        const order = inKindOrder([...rest.slice(0, at), first, second, ...rest.slice(at)])
        expect(new Set(order)).toEqual(new Set(texts))
        expect(pairsMeeting(order, notNeighbors, [1, ...WORDS_IN_A_ROW]), `${id}: ${first} ${second}`).toEqual([])
      }
    }
  }
})

it('finds a pair that meets', () => {
  expect(pairsMeeting(['wet', 'bed'], notNeighbors, [1])).toEqual(['wet bed'])
  expect(pairsMeeting(['wet', 'pen', 'bed'], notNeighbors, [1])).toEqual([])
  expect(pairsMeeting(['wet', 'pen', 'bed'], notNeighbors, [1, 2])).toEqual(['wet bed'])
})
