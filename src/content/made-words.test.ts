import { expect, it } from 'vitest'
import bookFile from '../../content/word-book-lines.json'
import { inKindOrder, wordsToMake } from './made-words'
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

it('keeps words in the order they were made, and moves only one that would read badly', () => {
  expect(inKindOrder(['cat', 'hat', 'map'])).toEqual(['cat', 'hat', 'map'])
  expect(inKindOrder(['ten', 'wet', 'bed', 'pen'])).toEqual(['ten', 'bed', 'wet', 'pen'])
  expect(inKindOrder(['wet', 'bed'])).toEqual(['bed', 'wet'])
})

// Each order puts every word beside another one, so between them they try every pair that is listed.
it('never puts a listed pair side by side', () => {
  const listed = bookFile.apart.map((pair) => pair.join(' '))
  const badly = (texts: string[]) => texts.slice(1).map((text, i) => `${texts[i]} ${text}`).filter((pair) => listed.includes(pair))
  for (const { id } of allPatterns) {
    const texts = textsIn(id)
    expect(badly(inKindOrder(texts)), id).toEqual([])
    for (const [first, second] of bookFile.apart as [string, string][]) {
      if (!texts.includes(first) || !texts.includes(second)) continue
      const rest = texts.filter((text) => text !== first && text !== second)
      for (const at of [0, 3, rest.length]) {
        const order = [...rest.slice(0, at), first, second, ...rest.slice(at)]
        expect(new Set(inKindOrder(order))).toEqual(new Set(texts))
        expect(badly(inKindOrder(order)), `${id}: ${first} ${second}`).toEqual([])
      }
    }
  }
})

it('lists only pairs that share a page', () => {
  for (const [first, second] of bookFile.apart as [string, string][]) {
    expect(allPatterns.some(({ id }) => textsIn(id).includes(first) && textsIn(id).includes(second)), `${first} ${second}`).toBe(true)
  }
})
