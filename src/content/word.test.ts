import { describe, expect, it } from 'vitest'
import { patternsIn } from './spellings'
import { lettersOf, word } from './word'

describe('word', () => {
  it('gives each letter its usual sound', () => {
    expect(word('c a t')).toEqual({
      text: 'cat',
      parts: [
        { sound: 'k', at: [0] },
        { sound: 'a', at: [1] },
        { sound: 't', at: [2] },
      ],
    })
  })

  it('keeps a two-letter spelling as one part', () => {
    const ship = word('sh i p')
    expect(ship.text).toBe('ship')
    expect(ship.parts.map((part) => lettersOf(ship, part))).toEqual(['sh', 'i', 'p'])
  })

  it('puts the quiet e after the next spelling', () => {
    const hope = word('h o_e p')
    expect(hope.text).toBe('hope')
    expect(hope.parts[1]).toEqual({ sound: 'oh', at: [1, 3] })
  })

  it('takes a named sound over the usual one', () => {
    expect(word('s n ow:oh').parts[2]?.sound).toBe('oh')
  })

  it('refuses a spelling with no sound, and a quiet e with nowhere to land', () => {
    expect(() => word('c ae t')).toThrow('No sound for "ae"')
    expect(() => word('h o_e')).toThrow('quiet letter')
  })
})

describe('patternsIn', () => {
  it('names the patterns in a plain word, and none in a word that is always tricky', () => {
    expect(patternsIn('shade')).toEqual(['sh', 'a_e'])
    expect(patternsIn('in')).toEqual(['short-vowels'])
    expect(patternsIn('said')).toEqual([])
  })

  it('counts a short vowel for its own lesson only in that lesson and the ones beside it', () => {
    expect(patternsIn('pig')).toEqual(['short-vowels'])
    expect(patternsIn('pig', 'sh')).toEqual(['short-vowels'])
    expect(patternsIn('pig', 'short-i')).toEqual(['short-i'])
    expect(patternsIn('pig', 'short-o')).toEqual(['short-i'])
  })
})
