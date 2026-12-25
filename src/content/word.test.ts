import { describe, expect, it } from 'vitest'
import { patternsIn } from './spellings'
import { partsSpelled } from './uses'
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

  it('knows where the second word begins in two words joined', () => {
    expect(word('s u n | s e t')).toMatchObject({ text: 'sunset', secondWordAt: 3 })
    expect(word('c u p | c a_e k').text).toBe('cupcake')
    for (const bad of ['| s u n', 's u n |', 'a | b | c', 'c a_e | k']) expect(() => word(bad)).toThrow()
  })

  it('knows where each beat of a long word begins', () => {
    expect(word('r a b / b i t')).toMatchObject({ text: 'rabbit', beatsAt: [3] })
    expect(word('b a:uh / n a / n a:uh').beatsAt).toEqual([2, 4])
    expect(word('s u n | f l ow / er')).toMatchObject({ secondWordAt: 3, beatsAt: [6] })
    for (const bad of ['/ r a b', 'r a b /', 'r a / / b', 'r a | / b', 'c a_e / k']) expect(() => word(bad)).toThrow()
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

  it('counts a run only when every letter in it makes the sound that is taught', () => {
    expect(patternsIn('kind')).toContain('old')
    expect(patternsIn('wind')).not.toContain('old')
  })

  it('does not take *under* or *dish* for a word with un- or dis- added', () => {
    expect(patternsIn('unlock')).toContain('un')
    expect(patternsIn('dislike')).toContain('un')
    for (const word of ['under', 'dish', 'dishes', 'disk']) expect(patternsIn(word)).not.toContain('un')
  })
})

describe('partsSpelled in a word of two beats', () => {
  const rabbit = { graphemes: [], splitsWords: 'rabbit' } as const
  const tiger = { graphemes: [], splitsWords: 'tiger' } as const

  it('tells rabbit words from tiger and camel words, and gives the last beat', () => {
    expect(partsSpelled(word('n a p / k i n'), rabbit)).toEqual([3, 4, 5])
    for (const written of ['t i:igh / g er', 'c a m / e:uh l', 'o:oh / p e:uh n']) {
      expect(partsSpelled(word(written), rabbit)).toEqual([])
      expect(partsSpelled(word(written), tiger).length).toBeGreaterThan(0)
    }
  })

  it('leaves out a soft first beat, and a word with no slash', () => {
    for (const written of ['a:uh / w ay', 's u n | s e t', 'c a t']) for (const kind of [rabbit, tiger]) expect(partsSpelled(word(written), kind)).toEqual([])
  })
})

describe('partsSpelled in two words joined', () => {
  it('gives the joining pattern the second word', () => {
    expect(partsSpelled(word('s u n | s e t'), { graphemes: [], joinsWords: true })).toEqual([3, 4, 5])
    expect(partsSpelled(word('s u n'), { graphemes: [], joinsWords: true })).toEqual([])
  })

  it('reads each half as a word of its own', () => {
    expect(partsSpelled(word('s a n d | b o x'), { graphemes: ['n d'], where: 'end' })).toEqual([2, 3])
    expect(partsSpelled(word('t r ee | t o p'), { graphemes: ['t'], where: 'start' })).toEqual([0, 3])
    expect(partsSpelled(word('s u n | s e t'), { graphemes: ['n s'] })).toEqual([])
  })
})
