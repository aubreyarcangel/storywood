import { expect, test } from 'vitest'
import { mergeRecords } from './merge'
import { answers, finished, jan, play, sentence } from './test-catalog'

test('joining keeps the order sentences were last read in, whichever copy comes first', () => {
  const here = play([[1, sentence('sh-1')], [1, sentence('sh-2')], [1, sentence('sh-3')]])
  const backup = play([[1, sentence('sh-3')], [2, sentence('sh-2')], [2, sentence('sh-1')]])
  for (const both of [mergeRecords(here, backup), mergeRecords(backup, here)]) {
    expect(Object.keys(both.sentences)).toEqual(['sh-3', 'sh-2', 'sh-1'])
  }
})

test('joining keeps what the later reading of a story brought back', () => {
  const taught = play([[1, finished('short-a')], [1, finished('short-vowels')]])
  const read = (day: number, right: number) => play([[day, { type: 'story finished', story: 'early', answers: answers(right, 3 - right) }]], taught)
  const [missed, understood] = [read(4, 0), read(2, 3)]
  for (const both of [mergeRecords(missed, understood), mergeRecords(understood, missed)]) {
    expect(both.stories.early).toEqual({ finishedOn: jan(2), lastReadOn: jan(4), broughtBack: ['short-vowels', 'short-a'] })
  }
})
