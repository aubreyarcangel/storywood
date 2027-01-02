import { expect, it } from 'vitest'
import { allPatterns } from '../../content/patterns'
import { clipKey } from '../../voice/speech'
import { makesIn, makeTurns } from './makeTurns'

const turns = (id: string) => {
  const pattern = allPatterns.find((one) => one.id === id)!
  return makeTurns(makesIn(pattern), pattern).map(({ does, says }) => [does, ...says.map((one) => ('text' in one ? one.text : clipKey(one).split('/')[1]))])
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

it('makes a word in two moves, with nothing to take off again', () => {
  expect(turns('dbl')).toEqual([
    ['change', 'hop', 'Double the p, then add i, n, g.'],
    ['listen', 'hopping', 'One short vowel, then one letter at the end? Double that letter before you add i, n, g or e, d: hop, hopping, hopped.'],
    ['change', 'sit', 'Double the t, then add i, n, g.'],
    ['listen', 'sitting'],
    // One that does not change, before the child is asked about any.
    ['put', 'jump', "Two letters after the short vowel, so don't double. Just add i, n, g."],
    ['listen', 'jumping'],
  ])
})

it('takes the e off in the first of two moves, and keeps the words for one move where the two are left out', () => {
  const dropping = allPatterns.find(({ id }) => id === 'drop_e')!
  expect(makeTurns(makesIn(dropping), dropping).map(({ does, make }) => `${does} ${make.word.text}`)).toEqual([
    'change riding', 'listen riding', 'change smiling', 'listen smiling', 'put jumping', 'listen jumping',
  ])
  const { twoMoves: _, ...inOneMove } = dropping
  expect(makeTurns(makesIn(inOneMove), inOneMove).map(({ does }) => does)).toEqual(['put', 'listen', 'put', 'listen'])
  expect(makesIn(inOneMove).map(({ put }) => put).join()).not.toMatch(/take/i)
})

it('makes the same word in one move where the two are left out, as on the live site before a yes', () => {
  const { twoMoves: _, ...pattern } = allPatterns.find(({ id }) => id === 'dbl')!
  expect(makeTurns(makesIn(pattern), pattern).map(({ does }) => does)).toEqual(['put', 'listen', 'take', 'put', 'listen', 'put', 'listen'])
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
  for (const { word, from, letters, at, put } of makes) {
    expect(word.text.slice(at, at + letters.length)).toBe(letters)
    if (from) expect(from.text).toBe(word.text.slice(0, at) + word.text.slice(at + letters.length))
    // That alone lets *ism* go into *match*. So they also go where the voice says, and are the letters it names.
    if (from && put.endsWith('to the start.')) expect([at, put.slice('Drag '.length, -' to the start.'.length).replace(/^the |, /g, '')], word.text).toEqual([0, letters])
    if (from && put.endsWith('to the end.')) expect(at, word.text).toBe(from.text.length)
  }
})
