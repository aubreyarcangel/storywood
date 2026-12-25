import { execFileSync } from 'node:child_process'
import { expect, it } from 'vitest'
import { allTrays, isRead, leftOver, toRead } from '../content/trays.mjs'

const tray = (word: string, spare: string) => ({ word, spare, letters: [...word, spare].toSorted() })

it('collects the trays of lessons and tricky words, each once', () => {
  const lesson = { spelling: [{ word: 'map', tiles: ['p', 'i', 'a', 'm'] }, { word: "can't", tiles: ['t', 'n', "'", 'r', 'a', 'c'] }] }
  expect(allTrays([lesson, lesson], [{ word: 'the', tiles: ['h', 'p', 'e', 't'] }, { word: 'two' }])).toEqual([
    { word: 'map', spare: 'i', letters: ['p', 'i', 'a', 'm'] },
    { word: "can't", spare: 'r', letters: ['t', 'n', 'r', 'a', 'c'] },
    { word: 'the', spare: 'p', letters: ['h', 'p', 'e', 't'] },
  ])
})

it('knows a tray that was read from one that is new or has another spare letter', () => {
  const read = { cat: 'om' }
  expect(isRead(read, tray('cat', 'm'))).toBe(true)
  expect(isRead(read, tray('cat', 'p'))).toBe(false)
  expect(isRead(read, tray('hat', 'm'))).toBe(false)
})

it('builds a word in any order, with no letter used twice', () => {
  expect(leftOver('tack', ['c', 'k', 'a', 't'])).toBe(0)
  expect(leftOver('act', ['c', 'k', 'a', 't'])).toBe(1)
  expect(leftOver('attack', ['c', 'k', 'a', 't'])).toBeUndefined()
})

it('lists what a tray can build, the easiest to find first, and leaves out what was read before', () => {
  const dictionary = ['act', 'cat', 'oat', 'coat', 'taco', 'dog']
  expect(toRead([tray('cat', 'o')], [], dictionary)[0]!.words).toEqual(['coat', 'taco', 'act', 'oat'])
  // *Oat* was as easy to find in *goat*, one tile left over. *Act* was harder to find in *carts*.
  expect(toRead([tray('cat', 'o')], [{ word: 'goat', spare: '', letters: [...'goat'] }, tray('cart', 's')], dictionary)[0]!.words).toEqual(['coat', 'taco', 'act'])
})

it('prints every word for a tray that is asked for, and stops at one that does not exist', () => {
  const print = (...asked: string[]) => execFileSync('node', ['scripts/tray-words.mjs', ...asked], { encoding: 'utf8', stdio: 'pipe' })
  expect(print('map')).toMatch(/^map \+ \w: .*\bamp\b/)
  expect(() => print('no-such-word')).toThrow()
  expect(() => print('--raed')).toThrow()
})
