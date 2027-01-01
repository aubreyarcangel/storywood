import { describe, expect, it } from 'vitest'
import { allPatterns, allSentences } from '../../content/patterns'
import type { Word } from '../../content/types'
import { wordsToMake } from '../../content/made-words'
import { shuffle, type Shuffle } from '../shuffle'
import { makesIn } from './makeTurns'
import { alikesIn, chosenIn, fittingPlace, lastSentence, planSteps, stepAfter } from './plan'
import { isSpelled, litTile, nextTile, startSpelling, tryTile } from '../questions/spelling'

const [shortA, shortVowels] = allPatterns as [(typeof allPatterns)[0], (typeof allPatterns)[0]]
const sentence = allSentences.find(({ id }) => id === shortA.sentence)!
const inOrder: Shuffle = (items) => [...items]
const kinds = (input: Partial<Parameters<typeof planSteps>[0]> = {}) =>
  planSteps({ pattern: shortA, warmUpFrom: [], sentence, isTaught: () => false, shuffle: inOrder, ...input }).map(
    (step) => step.kind,
  )

describe('the sentence at the end', () => {
  const pick = (id: string, ...met: string[]) =>
    lastSentence(allPatterns.find((pattern) => pattern.id === id)!, allSentences, (one) => met.includes(one))

  it("is the pattern's own when the child has met everything in it", () => {
    expect(pick('short-a')).toEqual({ sentence, together: false })
  })

  it('is another one the child can read when its own is too hard', () => {
    const { sentence: found, together } = pick('ou')
    expect(together).toBe(false)
    expect(found!.pattern).toBe('ou')
    expect(found!.needs).toEqual(['ou'])
  })

  it('is one to read with someone when there is no other', () => {
    expect(pick('sh')).toMatchObject({ sentence: { pattern: 'sh' }, together: true })
    expect(pick('sh', 'short-a', 'short-vowels').together).toBe(false)
  })
})

describe('one sitting', () => {
  it('goes lesson, pairs, chains with reading, spelling, then a sentence', () => {
    expect(kinds()).toEqual(['lesson', 'pair', 'chain', 'read', 'chain', 'read', 'spelling', 'tricky', 'sentence'])
  })

  it('tries the other sound only in a pattern that has one', () => {
    const cloud = allPatterns.find(({ id }) => id === 'ou')!
    const step = planSteps({ pattern: cloud, warmUpFrom: [], sentence: undefined, isTaught: () => true, shuffle: inOrder }).find(({ kind }) => kind === 'other-sound')
    const snow = step?.kind === 'other-sound' ? step.other.words.find(({ word }) => word.text === 'snow') : undefined
    expect(snow?.firstTry).toEqual(['s', 'n', 'ow'])
    expect(snow?.word.parts.map(({ sound }) => sound)).toEqual(['s', 'n', 'oh'])
  })

  it('shows the words that break the rule, after the spelling', () => {
    const magicO = allPatterns.find(({ id }) => id === 'o_e')!
    expect(kinds({ pattern: magicO }).slice(-5)).toEqual(['spelling', 'other-sound', 'rule-breakers', 'tricky', 'sentence'])
    expect(kinds({ pattern: { ...magicO, teaching: undefined } })).not.toContain('rule-breakers')
  })

  it('takes the example apart first, then three other long words, before the spelling', () => {
    const joined = allPatterns.find(({ id }) => id === 'joined')!
    const steps = planSteps({ pattern: joined, warmUpFrom: [], sentence, isTaught: () => true, shuffle: inOrder })
    const at = steps.findIndex(({ kind }) => kind === 'split')
    const step = steps[at]
    expect(steps[at + 1]?.kind).toBe('spelling')
    expect(step?.kind === 'split' && [step.first, ...step.words].map(({ word }) => word.text)).toEqual(['sunset', 'cupcake', 'pancake', 'popcorn'])
    expect(kinds({ pattern: { ...joined, splitting: undefined } })).not.toContain('split')
  })

  describe('about words that sound the same', () => {
    const same = allPatterns.find(({ soundAlikes }) => soundAlikes)!
    const pairs = same.soundAlikes!.pairs
    const plan = (input: Partial<Parameters<typeof planSteps>[0]> = {}) => planSteps({ pattern: same, warmUpFrom: [], sentence: undefined, isTaught: () => true, shuffle: inOrder, ...input })
    const met = (steps: ReturnType<typeof plan>) => steps.flatMap((step) => (step.kind === 'lesson' ? step.meets! : step.kind === 'meet' ? step.pairs : []))

    it('meets two pairs, then three, and asks for each word in a sentence before spelling', () => {
      const steps = plan()
      expect(steps.map(({ kind }) => kind)).toEqual(['lesson', 'gaps', 'meet', 'gaps', 'spelling'])
      expect(met(steps)).toEqual(pairs.slice(0, 5))
      expect(steps.flatMap((step) => (step.kind === 'gaps' ? [step.asked.length] : []))).toEqual([4, 6])
      const spelled = steps.flatMap((step) => (step.kind === 'spelling' ? step.words.map(({ word }) => word.text) : []))
      for (const word of spelled) expect(met(steps).flat().map((one) => one.word.text)).toContain(word)
    })

    it('has the other pairs the next time, and keeps its pairs when it goes on', () => {
      // Every word may have been made in another lesson. Only the meanings heard count.
      const next = plan({ toMake: [], alikesMet: pairs.slice(0, 5).map(([first]) => first.word.text) })
      expect(met(next)).toEqual(pairs.slice(5, 10))
      const place = { stepsDone: 2, ...chosenIn(same, next) }
      expect(met(plan({ place }))).toEqual(pairs.slice(5, 10))
    })
  })

  it('has no pairs in a pattern without any', () => {
    expect(kinds({ pattern: { ...shortA, pairs: [] } })).not.toContain('pair')
  })

  it('passes over the rule breakers after more than one miss in the pairs or in the chains', () => {
    const steps = planSteps({ pattern: allPatterns.find(({ id }) => id === 'o_e')!, warmUpFrom: [], sentence, isTaught: () => true, shuffle: inOrder })
    const before = steps.findIndex(({ kind }) => kind === 'rule-breakers') - 1
    const next = (pair: number, chain: number, at = before) => steps[stepAfter(steps, at, { pair, chain })]?.kind
    expect(next(1, 1)).toBe('rule-breakers')
    expect(next(2, 0)).toBe('sentence')
    expect(next(0, 2)).toBe('sentence')
    expect(steps[before]!.kind).toBe('other-sound')
    expect(next(5, 5, before - 1)).toBe('other-sound')
  })

  it('knows why the other word of a pair was not the one asked for', () => {
    const step = planSteps({ pattern: shortA, warmUpFrom: [], sentence, isTaught: () => true, shuffle: inOrder }).find(({ kind }) => kind === 'pair')
    expect(step?.kind === 'pair' && step.items[0]).toMatchObject({ asked: { text: 'hat' }, why: 'It has o in the middle, and o says ah.' })
  })

  it('asks first for the words that have not been made', () => {
    const last = shortA.chains.at(-1)!
    const inChains = shortA.chains.flatMap(({ steps }) => steps.map(({ word }) => word.text))
    const spelledOnly = shortA.spelling.map(({ word }) => word.text).find((text) => !inChains.includes(text))!
    const fresh = [...last.steps.map(({ word }) => word.text), spelledOnly]
    const steps = planSteps({ pattern: shortA, warmUpFrom: [], sentence, isTaught: () => true, toMake: fresh, shuffle: inOrder })
    expect(steps.flatMap((step) => (step.kind === 'chain' ? [step.chain] : []))[0]).toBe(last)
    expect(steps.flatMap((step) => (step.kind === 'spelling' ? step.words : [])).map(({ word }) => word.text)).toContain(fresh.at(-1))
  })

  it('goes on with the chains it began with, though their words are made by then', () => {
    const chains = (made: Partial<Parameters<typeof planSteps>[0]>) =>
      planSteps({ pattern: shortA, warmUpFrom: [], sentence, isTaught: () => true, shuffle: inOrder, ...made }).flatMap((step) => (step.kind === 'chain' ? [step.chain] : []))
    expect(chains({ place: { stepsDone: 1, chains: [2, 0] }, toMake: wordsToMake(shortA).map(({ text }) => text) })).toEqual([shortA.chains[2], shortA.chains[0]])
  })

  it.each(allPatterns.map((pattern) => [pattern.id, pattern] as const))('has asked for every word of %s after a few sittings', (_id, pattern) => {
    let left = wordsToMake(pattern).map(({ text }) => text)
    let sittings = 0
    let alikesMet: string[] = []
    for (; left.length > 0 && sittings < 10; sittings++) {
      const steps = planSteps({ pattern, warmUpFrom: [], sentence: undefined, isTaught: () => true, toMake: left, alikesMet, shuffle })
      alikesMet = [...alikesMet, ...alikesIn(steps).map(([first]) => first.word.text)]
      const asked = steps.flatMap((step): readonly { word: Word }[] => {
        if (step.kind === 'lesson') return pattern.squeezing?.lesson ?? makesIn(pattern)
        if (step.kind === 'chain') return step.chain.steps
        if (step.kind === 'two-moves') return step.words
        return step.kind === 'spelling' ? step.words : []
      })
      left = left.filter((text) => !asked.some(({ word }) => word.text === text))
    }
    expect(left).toEqual([])
  })

  it('asks for two words that change and two that do not, new ones first, in place of the chains', () => {
    const doubling = allPatterns.find(({ id }) => id === 'dbl')!
    const plan = (made: Partial<Parameters<typeof planSteps>[0]>) => planSteps({ pattern: doubling, warmUpFrom: [], sentence, isTaught: () => true, shuffle, ...made })
    const texts = (steps: ReturnType<typeof plan>) => steps.flatMap((step) => (step.kind === 'two-moves' ? step.words.map(({ word }) => word.text) : []))
    const steps = plan({ toMake: ['clapping', 'hugging'] })
    const stay = doubling.twoMoves!.words.filter(({ changes }) => !changes).map(({ word }) => word.text)
    expect(texts(steps)).toEqual(expect.arrayContaining(['clapping', 'hugging']))
    expect(texts(steps).filter((text) => stay.includes(text))).toHaveLength(2)
    expect(texts(steps)).toHaveLength(4)
    expect(steps.map(({ kind }) => kind)).toEqual(['lesson', 'pair', 'two-moves', 'read', 'spelling', 'rule-breakers', 'sentence'])
    // A child who comes back the same day goes on with the same words, though they are made by then.
    expect(texts(plan({ place: { stepsDone: 1, twoMoves: [2, 1, 0, 3] }, toMake: ['clapping'] }))).toEqual(['running', 'jumping', 'hopping', 'helping'])
  })

  it('starts again after the lesson when a place was saved with chains and there are two moves now, or the reverse', () => {
    const doubling = allPatterns.find(({ id }) => id === 'dbl')!
    const { twoMoves: _, ...inOneMove } = doubling
    const saved = (pattern: typeof doubling) => ({ stepsDone: 3, misses: { pair: 1, chain: 0 }, ...chosenIn(pattern, planSteps({ pattern, warmUpFrom: [], sentence, isTaught: () => true, shuffle })) })
    for (const pattern of [doubling, inOneMove]) {
      const place = saved(pattern)
      expect(fittingPlace(pattern, place)).toBe(place)
    }
    expect(fittingPlace(doubling, saved(inOneMove))).toEqual({ stepsDone: 0 })
    expect(fittingPlace(inOneMove, saved(doubling))).toEqual({ stepsDone: 0 })
    // Saved before chains were kept: still good where there are chains.
    expect(fittingPlace(inOneMove, { stepsDone: 3 })).toEqual({ stepsDone: 3 })
    expect(fittingPlace(doubling, undefined)).toBeUndefined()
  })

  it('keeps the chains of a pattern whose two moves are left out', () => {
    const { twoMoves: _, ...doubling } = allPatterns.find(({ id }) => id === 'dbl')!
    expect(kinds({ pattern: doubling })).toEqual(expect.arrayContaining(['chain']))
    expect(wordsToMake(doubling).map(({ text }) => text)).toContain('flapping')
  })

  it('starts with a warm-up once another pattern is met', () => {
    expect(kinds({ warmUpFrom: [shortVowels] })[0]).toBe('warm-up')
  })

  it('teaches only the tricky words that are new, and only when a sentence needs them', () => {
    const steps = planSteps({
      pattern: shortA,
      warmUpFrom: [],
      sentence,
      isTaught: (text) => text === 'the',
      shuffle: inOrder,
    })
    const tricky = steps.find((step) => step.kind === 'tricky')
    expect(tricky?.words.map(({ word }) => word.text)).toEqual(sentence.trickyWords.map(({ word }) => word.text).filter((t) => t !== 'the'))
    expect(kinds({ isTaught: () => true })).not.toContain('tricky')
    expect(kinds({ sentence: undefined }).at(-1)).toBe('spelling')
  })
})

describe('spelling', () => {
  it('lands only the next right letter', () => {
    let cat = startSpelling('cat', ['t', 'c', 'o', 'a'])
    cat = tryTile(cat, 0)
    expect(cat).toMatchObject({ landed: [], misses: 1 })
    for (const tile of [1, 3, 0]) cat = tryTile(cat, tile)
    expect(cat.landed).toEqual([1, 3, 0])
    expect(isSpelled(cat)).toBe(true)
  })

  it('uses a tile once, even when a letter comes twice', () => {
    let dad = startSpelling('dad', ['d', 'a', 'd', 'i'])
    for (const tile of [2, 1]) dad = tryTile(dad, tile)
    expect(nextTile(dad)).toBe(0)
  })

  it('lights the next tile after two misses, until the beat ends', () => {
    let sunset = startSpelling('sunset', [...'sunseta'], [3])
    for (const tile of [6, 6]) sunset = tryTile(sunset, tile)
    expect(litTile(sunset)).toBe(0)
    for (const tile of [0, 1]) sunset = tryTile(sunset, tile)
    expect(litTile(sunset)).toBe(2)
    sunset = tryTile(sunset, 2)
    expect(litTile(sunset)).toBeUndefined()
    expect(sunset.misses).toBe(2)
    for (const tile of [6, 6]) sunset = tryTile(sunset, tile)
    expect(litTile(sunset)).toBe(3)
    // The record goes by this count, so it never starts again: one word is one first answer.
    expect(sunset.misses).toBe(4)
  })
})
