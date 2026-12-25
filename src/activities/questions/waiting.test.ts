import { expect, it } from 'vitest'
import { firstAsking, moveOn } from './waiting'

it('brings a missed question back once, after the others', () => {
  const start = firstAsking(['cat', 'hat'])
  const afterMiss = moveOn(start, true)
  expect(afterMiss).toEqual([
    { question: 'hat', again: false },
    { question: 'cat', again: true },
  ])
  expect(moveOn(moveOn(afterMiss, false), true)).toEqual([])
})
