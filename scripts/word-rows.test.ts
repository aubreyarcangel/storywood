import { execFileSync } from 'node:child_process'
import { expect, it } from 'vitest'
import { allRows, isRowRead, markRowsRead, rowsOf, unreadRows } from '../content/rows.mjs'

const lesson = {
  id: 'sh',
  words: ['ship', 'fish', 'shell'],
  lesson: { words: ['fish', { word: 'ship' }] },
  teaching: { makes: [{ word: 'ship' }], breakers: { words: { sugar: 'It has no h.', sure: 'It has no h.' } } },
  otherSound: null,
  chains: [{ start: 'hop', steps: [{ word: 'shop' }, { word: 'ship' }] }],
  pairs: [{ word: 'ship', other: 'sip' }, { word: 'shell', other: 'sell' }],
  closeWords: { sets: [{ word: 'ship', others: ['shop', 'chip'] }] },
}
const content = {
  letterLessons: [{ id: 'a-m', firsts: [{ word: 'map' }], makes: [{ word: 'am' }], read: [{ word: 'am', pictures: ['moon', 'ant'] }] }],
  patterns: [lesson],
  readToSomeone: { sh: ['wish', 'shop', 'shell'] },
  practice: [{ word: 'the', others: ['tan', 'tap', 'hat'] }],
  sheetOrder: { sh: 'shell fish ship' },
  mixedSheets: [{ id: 'mixed', words: 'ship wing' }],
}

it('collects every row of words, and says whether its order can change', () => {
  // A single word is no row.
  expect(rowsOf(lesson)).toEqual([
    { where: 'shown in the lesson', words: ['fish', 'ship'], inOrder: true },
    { where: 'rule breakers', words: ['sugar', 'sure'], inOrder: true },
    { where: 'chain', words: ['hop', 'shop', 'ship'], inOrder: true },
    { where: 'pair', words: ['ship', 'sip'], inOrder: false },
    { where: 'pair', words: ['shell', 'sell'], inOrder: false },
    { where: 'close words', words: ['ship', 'shop', 'chip'], inOrder: false },
    { where: 'starting check', words: ['shell', 'sell', 'ship', 'sip'], inOrder: false },
  ])
  expect(allRows(content)[0]).toEqual({ id: 'a-m', row: 'heard in the lesson: map am am moon ant' })
  expect(allRows(content).slice(8)).toEqual([
    { id: 'sh', row: 'all its words: ship fish shell' },
    { id: 'sh', row: 'read to someone: wish shop shell' },
    { id: 'tricky words', row: 'found beside: the tan tap hat' },
    { id: 'sh', row: 'printed: shell fish ship' },
    { id: 'mixed sheet mixed', row: 'printed: ship wing' },
  ])
})

it('asks for a new row to be read, one with a new order too, and one that comes back', () => {
  const [first, second] = [{ id: 'sh', row: 'chain: hop shop' }, { id: 'sh', row: 'pair: ship sip' }]
  expect(isRowRead({ sh: ['chain: shop hop'] }, first)).toBe(false)
  expect(isRowRead({ ch: ['chain: hop shop'] }, first)).toBe(false)
  expect(unreadRows([first, second], { sh: ['pair: ship sip'] })).toEqual([first])
  // Only what was read is marked, and a row that is gone is forgotten.
  const now = markRowsRead([first, second], { sh: ['pair: ship sip', 'pair: gone went'], ch: ['pair: chip ship'] }, [first])
  expect(now).toEqual({ sh: ['chain: hop shop', 'pair: ship sip'] })
  expect(markRowsRead([first, second], {}, [second])).toEqual({ sh: ['pair: ship sip'] })
})

it('prints every row of a lesson that is asked for, and stops at one that does not exist', () => {
  const print = (...asked: string[]) => execFileSync('node', ['scripts/word-rows.mjs', ...asked], { encoding: 'utf8', stdio: 'pipe' })
  expect(print('sh')).toContain('  shown in the lesson: fish ship shop')
  expect(() => print('no-such-lesson')).toThrow()
  expect(() => print('--raed')).toThrow()
  expect(() => print('--all', 'sh')).toThrow()
})
