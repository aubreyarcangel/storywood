import { expect, it } from 'vitest'
import { pairsMeeting, WORDS_IN_A_ROW } from './apart'
import { inKindOrder, notNeighbors, wordsToMake } from './made-words'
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

it('keeps words in the order they were made, and moves one only when it would read badly', () => {
  expect(inKindOrder(['cat', 'hat', 'map'])).toEqual(['cat', 'hat', 'map'])
  expect(inKindOrder(['ten', 'wet', 'bed', 'pen'])).toEqual(['wet', 'ten', 'pen', 'bed'])
  expect(inKindOrder(['wet', 'bed', 'pen'])).toEqual(['wet', 'pen', 'bed'])
})

// Each order puts every word beside another one, so between them they try every pair that is listed.
it('never lets a listed pair meet, side by side or one under the other', () => {
  for (const { id } of allPatterns) {
    const texts = textsIn(id)
    expect(pairsMeeting(inKindOrder(texts), notNeighbors, [1, ...WORDS_IN_A_ROW]), id).toEqual([])
    for (const [first, second] of notNeighbors as [string, string][]) {
      if (!texts.includes(first) || !texts.includes(second)) continue
      const rest = texts.filter((text) => text !== first && text !== second)
      for (const at of [0, 3, rest.length]) {
        const order = [...rest.slice(0, at), first, second, ...rest.slice(at)]
        expect(new Set(inKindOrder(order))).toEqual(new Set(texts))
        expect(pairsMeeting(inKindOrder(order), notNeighbors, [1, ...WORDS_IN_A_ROW]), `${id}: ${first} ${second}`).toEqual([])
      }
    }
  }
})

it('finds a pair that meets', () => {
  expect(pairsMeeting(['wet', 'bed'], notNeighbors, [1])).toEqual(['wet bed'])
  expect(pairsMeeting(['wet', 'pen', 'bed'], notNeighbors, [1])).toEqual([])
  expect(pairsMeeting(['wet', 'pen', 'bed'], notNeighbors, [1, 2])).toEqual(['wet bed'])
})
