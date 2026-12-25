import { expect, test } from 'vitest'
import { mergeRecords } from './merge'
import { play, sentence } from './test-catalog'

test('joining keeps the order sentences were last read in, whichever copy comes first', () => {
  const here = play([[1, sentence('sh-1')], [1, sentence('sh-2')], [1, sentence('sh-3')]])
  const backup = play([[1, sentence('sh-3')], [2, sentence('sh-2')], [2, sentence('sh-1')]])
  for (const both of [mergeRecords(here, backup), mergeRecords(backup, here)]) {
    expect(Object.keys(both.sentences)).toEqual(['sh-3', 'sh-2', 'sh-1'])
  }
})
