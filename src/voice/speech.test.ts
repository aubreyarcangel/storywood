import { expect, test } from 'vitest'
import { allPatterns, allSentences } from '../content/patterns'
import { scriptFor } from './script'
import { clipKey, sayLine, sayWord } from './speech'

test('a shortened word has a recording of its own, not the one of the word without its little mark', () => {
  expect(clipKey(sayWord({ text: "we'll" }))).not.toBe(clipKey(sayWord({ text: 'well' })))
  expect(clipKey(sayLine("Tap we're."))).not.toBe(clipKey(sayLine('Tap were.')))
})

test('no two things the voice says share a recording', () => {
  // *Dog's* and *dogs* sound the same, so they may share one.
  const plain = (text: string) => text.toLowerCase().replace(/['’]s\b/g, 's').replace(/[^a-z0-9'’]+/g, ' ').trim()
  const said = [...allPatterns.flatMap((pattern) => scriptFor(pattern, undefined)), ...allSentences.map(({ text }) => sayLine(text))]
  const first = new Map<string, string>()
  const mixed = said.flatMap((one) => {
    if (!('text' in one)) return []
    const [key, text] = [clipKey(one), plain(one.text)]
    if (!first.has(key)) first.set(key, text)
    return first.get(key) === text ? [] : [`${first.get(key)} / ${text}`]
  })
  expect(mixed).toEqual([])
})
