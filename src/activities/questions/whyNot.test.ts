import { expect, it } from 'vitest'
import { allPatterns } from '../../content/patterns'
import { spelled } from '../../content/spellings'
import { canSay } from '../../voice/voice'
import { clipKey } from '../../voice/speech'
import { chainMove } from './chainMove'
import { isSpelled, nextTile, startSpelling, tryTile } from './spelling'
import { whyNot } from './whyNot'

const pattern = (id: string) => allPatterns.find((one) => one.id === id)!
const said = (id: string, word: string, at: number, tried: string, first = true, comesLater = false) =>
  whyNot({ pattern: pattern(id), word: spelled(word), at, tried, first, comesLater }).map((one) => ('text' in one ? one.text : `/${clipKey(one).split('/')[1]}/`))

it('says the sound of a letter that is not in the word', () => {
  expect(said('o_e', 'rope', 0, 'l')).toEqual(['That one says', '/l/'])
})

it('says that a letter comes later', () => {
  expect(said('sh', 'fish', 0, 'h', true, true)).toEqual(['That one comes later in the word.'])
})

it("adds the rule once when the pattern's own letter was wanted", () => {
  expect(said('o_e', 'hope', 3, 'a')).toEqual(['That one says', '/a/', 'Magic e makes the o say its name.'])
  expect(said('o_e', 'hope', 3, 'a', false)).toEqual(['That one says', '/a/'])
})

it('says the sound and the rule in a chain, where the letter does not come back', () => {
  expect(said('es_end', 'boxes', 3, 's')).toEqual(['That one says', '/s/', 'After s, x, z, sh and ch, add e and s for more than one.'])
})

it('gives only the rule when both letters make the same sound', () => {
  expect(said('c_or_k', 'cat', 0, 'k')).toEqual(['Write c before a, o and u. Write k before e and i.'])
})

it('has nothing to say for a pattern without approved teaching', () => {
  expect(whyNot({ pattern: { ...pattern('sh'), teaching: undefined }, word: spelled('ship'), at: 0, tried: 'c', first: true })).toEqual([])
})

it.each(allPatterns.filter(({ teaching }) => teaching).map((one) => [one.id, one] as const))('has a reason for every wrong letter in %s', (_, one) => {
  const reasons: [string, ReturnType<typeof whyNot>][] = []
  for (const { start, steps } of one.chains) {
    let from = start
    for (const { word, decoy } of steps) {
      if (decoy) reasons.push([`${decoy} for ${word.text}`, whyNot({ pattern: one, word, at: chainMove(from, word).at, tried: decoy, first: true })])
      from = word
    }
  }
  for (const { word, tiles } of one.spelling) {
    let spelling = startSpelling(word.text, tiles)
    while (!isSpelled(spelling)) {
      const at = spelling.landed.length
      for (const [i, tried] of tiles.entries()) {
        if (tried !== word.text[at] && !spelling.landed.includes(i)) reasons.push([`${tried} for letter ${at} of ${word.text}`, whyNot({ pattern: one, word, at, tried, comesLater: word.text.includes(tried, at + 1), first: true })])
      }
      spelling = tryTile(spelling, nextTile(spelling))
    }
  }
  expect(reasons.filter(([, reason]) => reason.length === 0).map(([what]) => what)).toEqual([])
  expect(reasons.flatMap(([, reason]) => reason).every(canSay)).toBe(true)
})
