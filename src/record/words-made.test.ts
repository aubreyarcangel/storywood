import { expect, it } from 'vitest'
import { mergeRecords } from './merge'
import { wordsMade } from './record'
import { readFile, settleDays, writeFile } from './saved-file'
import { finished, jan, play } from './test-catalog'
import type { RecordEvent } from './record'

const made = (word: string): RecordEvent => ({ type: 'word made', word })

it('keeps each word once, from the first day it was made', () => {
  const once = play([[1, made('ship')], [2, made('cat')]])
  expect(play([[3, made('ship')]], once)).toBe(once)
  expect(once.wordsMade).toEqual({ ship: jan(1), cat: jan(2) })
  expect(wordsMade(once)).toEqual(['ship', 'cat'])
  expect(wordsMade(play([]))).toEqual([])
})

it('changes nothing else that is saved', () => {
  const before = play([[1, finished('sh')]])
  const { wordsMade: _words, ...rest } = play([[2, made('ship')]], before)
  expect(rest).toEqual(before)
})

it('reads a file saved before words were kept, and one saved after', () => {
  for (const record of [play([[1, finished('sh')]]), play([[1, finished('sh')], [1, made('ship')]])]) {
    const file = { children: [{ id: 'x', name: 'One', addedOn: jan(1), record }] }
    expect(readFile(writeFile(file))).toEqual({ file })
  }
})

it('joins two copies without losing a word', () => {
  const a = play([[1, made('ship')], [4, made('cat')]])
  const b = play([[2, made('cat')], [3, made('fish')]])
  expect(wordsMade(mergeRecords(a, b))).toEqual(['ship', 'cat', 'fish'])
  expect(mergeRecords(b, a).wordsMade).toEqual(mergeRecords(a, b).wordsMade)
  expect(mergeRecords(play([]), play([]))).not.toHaveProperty('wordsMade')
})

it('brings a day after today back to today', () => {
  expect(settleDays(play([[9, made('ship')]]), jan(2)).wordsMade).toEqual({ ship: jan(2) })
})

it('keeps which chains a sitting has, and reads a place saved before it did', () => {
  const paused = play([[1, finished('sh')], [1, { type: 'pattern paused', pattern: 'sh', stepsDone: 2, chains: [1, 0] }], [1, finished('a_e')], [1, { type: 'pattern paused', pattern: 'a_e', stepsDone: 1 }]])
  expect(paused.patterns['sh']!.place).toEqual({ on: jan(1), stepsDone: 2, chains: [1, 0] })
  const file = { children: [{ id: 'x', name: 'One', addedOn: jan(1), record: paused }] }
  expect(readFile(writeFile(file))).toEqual({ file })

  const two = play([[1, finished('dbl')], [1, { type: 'pattern paused', pattern: 'dbl', stepsDone: 2, twoMoves: [3, 0] }]])
  expect(two.patterns['dbl']!.place).toEqual({ on: jan(1), stepsDone: 2, twoMoves: [3, 0] })
  const other = { children: [{ id: 'x', name: 'One', addedOn: jan(1), record: two }] }
  expect(readFile(writeFile(other))).toEqual({ file: other })
})
