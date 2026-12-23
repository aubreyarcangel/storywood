import { describe, expect, it } from 'vitest'
import { checkSentence } from './checkSentence'
import { nextSentence } from './nextSentence'
import { placeholderPieces as pieces, placeholderSentences as sentences } from './placeholders'
import { answerOf, helpFor, playRound, startRound, type Round, type RoundAction } from './round'
import { everySillySentence, fill, metPieces, nextBlank, placeChoices, sillyText, whoChoices } from './silly'
import type { Sentence } from './types'

const [catOnMat, ratInVan] = sentences as [Sentence, Sentence]
const allTaught = new Set(['the', 'is', 'on', 'in'])

const start = (sentence = catOnMat, taught: ReadonlySet<string> = allTaught) =>
  startRound({ sentence, taught, random: () => 0.5 })
const play = (round: Round, ...actions: RoundAction[]) => actions.reduce(playRound, round)
const pick = (round: Round, misread?: string): RoundAction => ({
  type: 'pick',
  choice: round.choices.findIndex((c, i) => c.misread === misread && !round.faded.includes(i)),
})

describe('sentence content', () => {
  it.each(sentences.map((s) => [s.id, s] as const))('%s keeps the content rules', (_, sentence) => {
    expect(checkSentence(sentence, pieces)).toEqual([])
  })

  const broken: [string, Partial<Sentence>, string][] = [
    ['too few wrong pictures', { wrong: catOnMat.wrong.slice(1) }, 'needs 3 wrong pictures, has 2'],
    [
      'only one word ever changing',
      { wrong: ['rat', 'can', 'bat'].map((to) => ({ from: 'cat', to, picture: { kind: 'scene', who: to, relation: 'on', place: 'mat' } })) },
      'the wrong pictures must change at least two different words',
    ],
    [
      'a repeated changing word',
      { wrong: [{ ...catOnMat.wrong[0]!, from: 'the' }, ...catOnMat.wrong.slice(1)] },
      '"the" must be in the sentence exactly once',
    ],
    ['a wrong picture that is the right one', { picture: catOnMat.wrong[0]!.picture }, 'two of the pictures are the same'],
    [
      'an animal in a bag',
      { picture: { kind: 'scene', who: 'cat', relation: 'in', place: 'bag' } },
      '"cat in bag" may not be shown',
    ],
    ['a tricky word that is not there', { trickyWords: ['said'] }, '"said" is not in the sentence'],
  ]
  it.each(broken)('catches %s', (_, change, problem) => {
    expect(checkSentence({ ...catOnMat, ...change }, pieces)).toContain(problem)
  })
})

describe('a round', () => {
  it('teaches only the tricky words the child has not been taught', () => {
    let round = start(catOnMat, new Set(['the']))
    expect(round.toTeach).toEqual(['is', 'on'])
    round = play(round, { type: 'taught' })
    expect(round.phase).toBe('tricky-words')
    expect(play(round, { type: 'taught' }).phase).toBe('reading')
  })

  it('ignores a pick before the child has said they read it', () => {
    const round = start()
    expect(play(round, pick(round))).toBe(round)
  })

  it('shuffles the four pictures without losing any', () => {
    const places = new Set<number>()
    for (const n of [0, 0.3, 0.6, 0.9]) {
      const { choices } = startRound({ sentence: catOnMat, taught: allTaught, random: () => n })
      expect(choices).toHaveLength(4)
      places.add(choices.findIndex((c) => !c.misread))
    }
    expect(places.size).toBeGreaterThan(1)
  })

  it('finishes on a right first answer', () => {
    let round = play(start(), { type: 'read' })
    round = play(round, pick(round))
    expect(round.phase).toBe('done')
    expect(answerOf(round)).toMatchObject({ sentence: catOnMat.id, correct: true, misread: undefined, heard: [] })
  })

  it('counts the first answer, points at the misread word, then shows the answer', () => {
    let round = play(start(), { type: 'read' })
    round = play(round, pick(round, 'mat'))
    expect(helpFor(round)).toEqual({ word: 'mat', showAnswer: false })
    round = play(round, pick(round, 'cat'))
    expect(helpFor(round)).toEqual({ word: 'cat', showAnswer: true })
    round = play(round, pick(round))
    expect(round.phase).toBe('done')
    expect(helpFor(round)).toBeUndefined()
    expect(answerOf(round)).toMatchObject({ correct: false, misread: 'mat' })
  })

  it('ignores a second tap on a faded picture', () => {
    let round = play(start(), { type: 'read' })
    const wrong = pick(round, 'mat')
    round = play(round, wrong)
    expect(play(round, wrong)).toBe(round)
  })

  it('reports words sounded out before the first answer, not after', () => {
    let round = play(start(), { type: 'heard', word: 'Cat' }, { type: 'read' }, { type: 'heard', word: 'cat' })
    round = play(round, pick(round, 'mat'), { type: 'heard', word: 'mat' })
    expect(answerOf(round)?.heard).toEqual(['cat'])
  })

  it('reports nothing when the child leaves before answering', () => {
    expect(answerOf(play(start(), { type: 'read' }))).toBeUndefined()
  })
})

describe('the next sentence', () => {
  const other: Sentence = { ...catOnMat, id: 'other', pattern: 'sh', needs: ['short-a', 'sh'] }
  const all = [...sentences, other]
  const next = (pattern: string, met: string[], read: [string, number][] = []) =>
    nextSentence({ sentences: all, pattern, met: new Set(met), lastRead: new Map(read) })
  const readAll: [string, number][] = [[catOnMat.id, 3], [ratInVan.id, 1], [sentences[2]!.id, 2]]

  it('takes unread ones from the picked pattern first', () => {
    expect(next('short-a', ['short-a', 'sh'], [[catOnMat.id, 1]])?.sentence.id).toBe(ratInVan.id)
  })
  it('then unread ones from other patterns, if ready', () => {
    expect(next('short-a', ['short-a', 'sh'], readAll)?.sentence.id).toBe('other')
  })
  it('then the one read longest ago', () => {
    expect(next('short-a', ['short-a'], readAll)).toEqual({ sentence: ratInVan, ready: true })
  })
  it('offers one that is not ready rather than locking the pattern', () => {
    expect(next('sh', ['short-a'])).toEqual({ sentence: other, ready: false })
  })
})

describe('a silly sentence', () => {
  const who = (id: string) => pieces.who.find((w) => w.id === id)!
  const place = (id: string) => pieces.places.find((p) => p.id === id)!

  it('asks for one blank at a time', () => {
    let silly = {}
    expect(nextBlank(silly)).toBe('who')
    silly = fill(pieces, silly, { who: who('cat') })
    expect(nextBlank(silly)).toBe('relation')
    silly = fill(pieces, silly, { relation: 'on' })
    expect(nextBlank(silly)).toBe('place')
    silly = fill(pieces, silly, { place: place('hat') })
    expect(nextBlank(silly)).toBeUndefined()
    expect(sillyText(silly as Required<typeof silly> & Parameters<typeof sillyText>[0])).toBe('The cat is on the hat.')
  })

  it('fills a blank that has only one choice', () => {
    expect(fill(pieces, {}, { who: who('man'), relation: 'on' }).place).toBe(place('mat'))
  })

  it('drops a place that no longer fits, and keeps one that does', () => {
    const fanInBag = { who: who('fan'), relation: 'in' as const, place: place('bag') }
    expect(nextBlank(fill(pieces, fanInBag, { who: who('cat') }))).toBe('place')
    expect(fill(pieces, fanInBag, { relation: 'on' }).place).toBe(place('bag'))
  })

  it('never offers a word that leads nowhere', () => {
    const onlyBag = { who: pieces.who, places: [place('bag')] }
    expect(whoChoices(onlyBag).map((w) => w.id)).not.toContain('man')
    for (const w of whoChoices(pieces)) {
      for (const relation of ['in', 'on'] as const) {
        const silly = fill(pieces, {}, { who: w, relation })
        expect(silly.place ?? placeChoices(pieces, silly)[0]).toBeDefined()
      }
    }
  })

  it('can list every sentence, with no one alive in a bag', () => {
    const every = everySillySentence(pieces)
    expect(new Set(every).size).toBe(every.length)
    expect(every).toContain('The fan is in the bag.')
    expect(every.filter((s) => /(cat|rat|bat|man) is in the bag/.test(s))).toEqual([])
  })

  it('uses only words from patterns the child has met', () => {
    expect(metPieces(pieces, new Set()).who).toEqual([])
  })
})
