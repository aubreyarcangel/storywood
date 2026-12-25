import { expect, it } from 'vitest'
import { writtenUses } from '../../content/uses.mjs'
import words from '../../content/words.json'
import { patternFiles } from './pattern-files'
import { partsSpelled, type Spellings } from './uses'
import { word } from './word'

// The content check and the app each work this out, and a lesson is only right when both do. See content/uses.mjs. Only spellings are
// compared: the app also looks at the sound, to tell the ow of *cow* from that of *snow*, which the content check does not.
it.each(patternFiles.map((pattern) => [pattern.id, pattern] as const))('the content check and the app find the same spellings for %s', (_id, pattern) => {
  const spellings = pattern as Spellings
  const differ = Object.entries(words).filter(([, written]) => writtenUses(spellings, written) !== partsSpelled(word(written), spellings).length > 0)
  expect(differ.map(([text]) => text)).toEqual([])
})

it('comes apart between two consonants in "whistle", as in "rabbit"', () => {
  const whistle = word('wh i st:s / le:ul')
  expect(partsSpelled(whistle, { graphemes: [], splitsWords: 'rabbit' })).toEqual([3])
  expect(partsSpelled(whistle, { graphemes: [], splitsWords: 'tiger' })).toEqual([])
})
