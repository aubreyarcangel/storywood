import { expect, it } from 'vitest'
import { allPatterns } from '../../content/patterns'
import { clipKey } from '../../voice/speech'
import { makeTurns } from './makeTurns'

const turns = (id: string) => {
  const pattern = allPatterns.find((one) => one.id === id)!
  return makeTurns(pattern.teaching!.makes, pattern).map(({ does, says }) => [does, ...says.map((one) => ('text' in one ? one.text : clipKey(one).split('/')[1]))])
}

it('makes the word, says the rule, takes the letters off and puts them back', () => {
  expect(turns('o_e')).toEqual([
    ['put', 'hop', 'Drag the e to the end.'],
    ['listen', 'hope', 'Magic e! The e makes the o say its name: hop, hope.'],
    ['take', 'Take the e away.'],
    ['put', 'hop', 'Put it back.'],
    ['listen', 'hope'],
  ])
})

it('fills a gap, and says the rule once when there are two words', () => {
  expect(turns('ou')).toEqual([
    ['put', 'Make cloud.', 'Drag the o and u into the gap.'],
    ['listen', 'cloud', 'o and u say ow, as in cloud. o and w can say ow too, as in cow.'],
    ['put', 'Make cow.', 'Drag the o and w into the gap.'],
    ['listen', 'cow'],
  ])
})

it.each(allPatterns.flatMap(({ id, teaching }) => (teaching ? [[id, teaching.makes] as const] : [])))('puts the right letters in the right place in %s', (_, makes) => {
  for (const { word, from, letters, at } of makes) {
    expect(word.text.slice(at, at + letters.length)).toBe(letters)
    if (from) expect(from.text).toBe(word.text.slice(0, at) + word.text.slice(at + letters.length))
  }
})
