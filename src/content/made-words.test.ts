import { describe, expect, it } from 'vitest'
import { planSteps } from '../activities/pattern/plan'
import { shuffle } from '../activities/shuffle'
import { wordsToCollect } from './made-words'
import { allPatterns } from './patterns'
import { partsTaught } from './uses'

const collect = wordsToCollect(allPatterns)
const textsIn = (id: string) => collect.get(id)!.map(({ text }) => text)

describe('the words to collect', () => {
  it('are each in one pattern', () => {
    const all = [...collect.values()].flat().map(({ text }) => text)
    expect(new Set(all).size).toBe(all.length)
  })

  it('go to the first pattern that teaches a spelling in them', () => {
    expect(textsIn('short-a')).toContain('cat')
    expect(textsIn('c_or_k')).not.toContain('cat')
    // The chains of a_e start from *tap*, but it is a short a word.
    expect(textsIn('a_e')).toContain('tape')
    expect(textsIn('a_e')).not.toContain('tap')
  })

  it.each(allPatterns.map((pattern) => [pattern.id, pattern] as const))('%s has several, most of them its own, and all can be made in a few sittings', (id, pattern) => {
    const words = collect.get(id)!
    expect(words.length).toBeGreaterThanOrEqual(5)
    expect(words.filter((word) => partsTaught(word, pattern).length > 0).length * 2).toBeGreaterThan(words.length)

    let left = textsIn(id)
    let sittings = 0
    for (; left.length > 0 && sittings < 10; sittings++) {
      const made = new Set(
        planSteps({ pattern, warmUpFrom: [], sentence: undefined, isTaught: () => true, toMake: left, shuffle }).flatMap((step) =>
          step.kind === 'lesson' ? (pattern.teaching?.makes ?? []).map(({ word }) => word.text)
          : step.kind === 'chain' ? step.chain.steps.map(({ word }) => word.text)
          : step.kind === 'spelling' ? step.words.map(({ word }) => word.text)
          : [],
        ),
      )
      left = left.filter((text) => !made.has(text))
    }
    if (process.env.COUNT) console.log(id, words.length, 'words', sittings, 'sittings')
    expect(left).toEqual([])
  })
})
