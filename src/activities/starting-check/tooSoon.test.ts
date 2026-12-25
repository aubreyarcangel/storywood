import { expect, it } from 'vitest'
import { wordsAreTooSoon } from './tooSoon'

const after = (answers: string) => wordsAreTooSoon([...answers].map((one) => ({ pattern: 'short-a', answer: one === 'r' ? 'right' : 'missed' })))

it('turns to letters after two misses in the first three words, and never later', () => {
  expect(['mm', 'mrm', 'rmm'].map(after)).toEqual([true, true, true])
  expect(['m', 'r', 'mr', 'rrm', 'mrr', 'rrmm', 'mrrm'].map(after)).toEqual(Array(7).fill(false))
})
