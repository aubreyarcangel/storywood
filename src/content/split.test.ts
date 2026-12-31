import { describe, expect, it } from 'vitest'
import { allPatterns } from './patterns'
import { VOWEL_SOUNDS } from './sounds'
import { beatsOf, beatStarts, halvesOf, halvesToSpell, partsSaid, placesToTry } from './split'
import { spelled } from './spellings'
import { word } from './word'

const textOf = (written: string) => halvesOf(word(written)).map(({ from, to }) => word(written).text.slice(from, to))

it('takes a word apart between its two words, or between its two beats', () => {
  expect(textOf('c u p | c a_e k')).toEqual(['cup', 'cake'])
  expect(textOf('r a b / b i t')).toEqual(['rab', 'bit'])
  expect(textOf('s u n | f l ow / er')).toEqual(['sun', 'flower'])
  for (const none of ['c a t', 'b a:uh / n a / n a:uh']) expect(() => halvesOf(word(none))).toThrow('one place')
})

it('takes a word with three beats or more apart into every one of them', () => {
  const beats = (written: string) => beatsOf(word(written)).map(({ from, to }) => word(written).text.slice(from, to))
  expect(beats('b a:uh / n a n / a:uh')).toEqual(['ba', 'nan', 'a'])
  expect(beats('l a:ay / d y:ee | b u g')).toEqual(['la', 'dy', 'bug'])
  expect(beats('c a t / er / p i l / l ar:er')).toEqual(['cat', 'er', 'pil', 'lar'])
})

it('asks for every beat only in the lesson on them, and for two sides everywhere else', () => {
  for (const { id, splitting } of allPatterns) for (const { word, sides } of splitting?.words ?? []) {
    if (id === 'beats') expect(sides.length, word.text).toBeGreaterThan(2)
    else expect(sides, `${id}: ${word.text}`).toHaveLength(2)
  }
})

// A browser test measures ten on a small phone: the letters, and one more for each place. *Caterpillar*, with 13, was too narrow for a finger.
// *Sleeveless* and *brightness* have 11 and one place, and are older than this rule.
it('leaves room for a finger between the letters of every word that comes apart', () => {
  for (const { id, splitting } of allPatterns) for (const { word, sides } of splitting?.words ?? []) {
    expect(word.text.length + sides.length - 1, `${id}: ${word.text}`).toBeLessThanOrEqual(sides.length > 2 ? 10 : 11)
  }
})

// Merriam-Webster: yel-low, lol-li-pop. An ending keeps the word before it whole: tall-er.
it('comes apart between two letters alike in the lesson on three beats', () => {
  for (const { word, sides } of allPatterns.find(({ id }) => id === 'beats')!.splitting!.words)
    for (const side of sides.slice(0, -1)) expect(word.text.slice(side.from, side.to), word.text).not.toMatch(/(.)\1$/)
})

it('knows the letters that begin a new beat', () => {
  expect(beatStarts(word('r a b / b i t'))).toEqual([3])
  expect(beatStarts(word('c u p | c a_e k'))).toEqual([3])
  expect(beatStarts(word('s u n | f l ow / er'))).toEqual([3, 7])
  expect(beatStarts(word('c a t'))).toEqual([])
})

it('says a side as a word only when it sounds like that word', () => {
  expect(halvesOf(word('s u n | s e t')).map((half) => half.word?.text)).toEqual(['sun', 'set'])
  // The ten of *kitten* is said "tun".
  expect(halvesOf(word('k i t / t e:uh n')).map((half) => half.word?.text)).toEqual(['kit', undefined])
})

it('says a double letter once when a word is sounded out', () => {
  const said = (written: string) => partsSaid(word(written)).map((i) => word(written).parts[i]!.sound).join('')
  expect(said('r a b / b i t')).toBe('rabit')
  expect(said('n a p / k i n')).toBe('napkin')
})

it('can be tried between spellings, and never inside one', () => {
  expect(placesToTry(word('s t ar | f i sh'))).toEqual([1, 2, 4, 5, 6])
  expect(placesToTry(word('c u p | c a_e k'))).toEqual([1, 2, 3, 4])
})

it.each(allPatterns.flatMap(({ splitting }) => splitting?.words ?? []).map(({ word }) => [word.text, word] as const))('%s has one vowel sound in every beat', (_text, long) => {
  const starts = [0, long.secondWordAt ?? 0, ...(long.beatsAt ?? [])].sort((a, b) => a - b).filter((at, i, all) => at !== all[i - 1])
  for (const [i, from] of starts.entries()) {
    expect(long.parts.slice(from, starts[i + 1]).filter(({ sound }) => VOWEL_SOUNDS.has(sound))).toHaveLength(1)
  }
})

describe('spelling a long word one beat at a time', () => {
  const pattern = allPatterns.find(({ id }) => id === 'un')!
  const sides = (text: string, one = pattern) => halvesToSpell(spelled(text), one)?.map(({ from, to }) => text.slice(from, to))

  it('uses the two sides that the child takes the word apart into', () => {
    expect(sides('unlock')).toEqual(['un', 'lock'])
    expect(sides('dislike')).toEqual(['dis', 'like'])
    // Every word this lesson asks for.
    expect(pattern.spelling.filter(({ word }) => !halvesToSpell(word, pattern))).toEqual([])
  })

  it('leaves alone a word that the lesson does not take apart, and other lessons', () => {
    expect(sides('lock')).toBeUndefined()
    expect(sides('unlocked')).toBeUndefined()
    expect(sides('unlock', { ...pattern, spellsByBeats: undefined })).toBeUndefined()
    // Their second beat would show something unkind by itself on the way.
    for (const [id, text] of [['re', 'repaint'], ['joined', 'beehive']] as const) expect(sides(text, allPatterns.find((one) => one.id === id)), text).toBeUndefined()
    expect(sides('unlock', { ...pattern, splitting: undefined })).toBeUndefined()
  })
})
