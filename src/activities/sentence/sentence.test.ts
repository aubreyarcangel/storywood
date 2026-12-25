import { describe, expect, it } from 'vitest'
import { allPatterns, allSentences } from '../../content/patterns'
import { allPieces as pieces } from '../../content/pieces'
import type { Sentence } from '../../content/types'
import { checkSentence } from './checkSentence'
import { nextSentence } from './nextSentence'
import { answerOf, helpFor, playRound, startRound, type Round, type RoundAction } from './round'
import {
  everySillySentence,
  fill,
  nextBlank,
  placeChoices,
  readablePieces,
  sillyText,
  whoChoices,
  type Silly,
} from './silly'
import { isMade } from './ScenePicture'
import { standInFor, standInKey } from './standInPictures'

it('shows a can only where the word is a thing', () => {
  expect(standInFor('can')).toEqual(['🥫'])
  expect(standInFor('dog-can-dig-in-sun')).not.toContain('🥫')
})

const find = (id: string) => allSentences.find((sentence) => sentence.id === id)!
const catOnMat = find('short-a-1')

const start = (sentence = catOnMat, taught = ['the', 'is', 'on']) =>
  startRound({ sentence, ready: true, taught: new Set(taught), random: () => 0.5 })
const play = (round: Round, ...actions: RoundAction[]) => actions.reduce(playRound, round)
const pick = (round: Round, misread?: string): RoundAction => ({
  type: 'pick',
  choice: round.choices.findIndex((choice, i) => choice.misread === misread && !round.faded.includes(i)),
})
const patternsIn = (word: string) => (word === 'on' ? ['short-vowels'] : ['short-a'])

describe('sentence content', () => {
  it.each(allSentences.map((sentence) => [sentence.text, sentence] as const))('%s', (_text, sentence) => {
    expect(checkSentence(sentence, pieces)).toEqual([])
    const pictures = [sentence.picture, ...sentence.wrong.map(({ picture }) => picture)]
    expect(new Set(pictures.map(standInKey)).size, 'the stand-in pictures all differ').toBe(4)
  })

  it('never offers "we" in place of one animal', () => {
    const unfair = allSentences.flatMap(({ id, wrong }) => wrong.filter(({ from, to }) => /^(he|she)\b/i.test(from) && /^we\b/i.test(to)).map(({ to }) => `${id}: ${to}`))
    expect(unfair).toEqual([])
  })

  it('never sets he against she', () => {
    const unfair = allSentences.flatMap(({ id, wrong }) => wrong.filter(({ from, to }) => /^(he|she)\b/i.test(from) && /^(he|she)\b/i.test(to)).map(({ to }) => `${id}: ${to}`))
    expect(unfair).toEqual([])
  })

  // It looks like Christmas. The blue box, book, mat, pan and bowl in `places.ts` are for these.
  it('never puts a red thing in or on a green one, or a green thing in the red bowl or barn', () => {
    const isRed = (who: string) => who.startsWith('red-') || ['ball', 'jam', 'gem', 'toys', 'drum', 'whistle'].includes(who)
    const isGreen = (who: string) => who.startsWith('green-') || ['string', 'leaf'].includes(who)
    const greenPlaces = ['box', 'book', 'mat', 'pan']
    const clashes = allSentences.flatMap(({ id, picture, wrong }) =>
      [picture, ...wrong.map((one) => one.picture)].flatMap((one) =>
        one.kind === 'scene' && one.relation !== 'has' && ((isRed(one.who) && greenPlaces.includes(one.place)) || (isGreen(one.who) && ['bowl', 'barn'].includes(one.place)))
          ? [`${id}: ${one.who} ${one.relation} ${one.place}`]
          : [],
      ),
    )
    expect(clashes).toEqual([])
  })

  it('keeps one thing one color in all of a sentence\'s pictures, so its color never gives the answer away', () => {
    const mixed = allSentences.filter(({ picture, wrong }) => {
      const places = [picture, ...wrong.map((one) => one.picture)].flatMap((one) => (one.kind === 'scene' && one.relation !== 'has' ? [one.place] : []))
      return places.some((place) => places.includes(`blue-${place}`))
    })
    expect(mixed.map(({ id }) => id)).toEqual([])
  })

  // A child who picks one of these has read *bug* right.
  it('never offers another bug as a wrong picture for *bug*', () => {
    const bugs = ['ant', 'bee', 'beetle', 'butterfly', 'ladybug', 'moth']
    const wrongToo = allSentences.filter(({ text, wrong }) => /\bbugs?\b/i.test(text) && wrong.some(({ from, to }) => /^bugs?$/i.test(from) && bugs.includes(to)))
    expect(wrongToo.map(({ id }) => id)).toEqual([])
  })

  it('has a stand-in picture for every piece', () => {
    const missing = [...pieces.who, ...pieces.places].filter(({ id }) => standInFor(id).length !== 1)
    expect(missing.map(({ id }) => id)).toEqual([])
  })

  // A draft, or a pattern that waits for pictures, shows emoji until its pictures are made. The live site leaves both out.
  it('has a picture for every choice of every approved sentence', () => {
    const waiting = new Set(allPatterns.filter(({ waitsFor }) => waitsFor === 'pictures').map(({ id }) => id))
    const missing = allSentences.filter(({ approval, pattern }) => approval === 'approved' && !waiting.has(pattern)).filter(({ picture, wrong }) => ![picture, ...wrong.map((each) => each.picture)].every(isMade))
    expect(missing.map(({ id }) => id)).toEqual([])
  })

  it('has a picture for every silly sentence', () => {
    const silly = readablePieces(pieces, new Set([...pieces.who, ...pieces.places].map(({ pattern }) => pattern)), '')
    const missing = silly.who.flatMap((who) =>
      (['in', 'on'] as const).flatMap((relation) =>
        placeChoices(silly, { who, relation })
          .map((place) => ({ kind: 'scene', who: who.id, relation, place: place.id }) as const)
          .filter((picture) => !isMade(picture))
          .map((picture) => `${picture.who} ${relation} ${picture.place}`),
      ),
    )
    expect(missing).toEqual([])
  })

  const [first, second, third] = catOnMat.wrong as [Sentence['wrong'][0], Sentence['wrong'][0], Sentence['wrong'][0]]
  const broken: [string, Partial<Sentence>, string][] = [
    ['too few wrong pictures', { wrong: [first, third] }, 'needs 3 wrong pictures, has 2'],
    [
      'only one word ever changing',
      { wrong: [first, second, { ...third, from: 'cat' }] },
      'only one word ever changes, so the rest need not be read',
    ],
    ['a repeated changing word', { wrong: [{ ...first, from: 'the' }, second, third] }, '"the" must be in the sentence exactly once'],
    ['a wrong picture that is the right one', { picture: first.picture }, 'two of the pictures are the same'],
    [
      'an animal in a bag',
      { picture: { kind: 'scene', who: 'wet-cat', relation: 'in', place: 'bag' } },
      '"wet-cat in bag" may not be shown',
    ],
    [
      'a wrong picture that is also true after a not',
      { words: catOnMat.words.map((word) => (word.text === 'is' ? { ...word, text: "isn't" } : word)) },
      '"mat" becomes "hat" after a not, so its picture could be right too',
    ],
  ]
  it('catches one animal as the wrong picture for "it\'s", since children call it *it* too', () => {
    const its = { ...catOnMat, words: [{ text: "It's" }, ...catOnMat.words.slice(1)] } as Sentence
    const wrong = [{ ...first, from: "it's", to: "he's", picture: { kind: 'scene', who: 'frog', relation: 'on', place: 'mat' } as const }, second, third]
    expect(checkSentence({ ...its, wrong }, pieces)).toContain('the picture for "he\'s" also fits "it\'s": frog on mat')
  })

  it.each(broken)('catches %s', (_what, change, problem) => {
    expect(checkSentence({ ...catOnMat, ...change }, pieces)).toContain(problem)
  })
})

describe('a round', () => {
  it('teaches only the tricky words the child has not been taught', () => {
    let round = start(catOnMat, ['the'])
    expect(round.toTeach.map(({ word }) => word.text)).toEqual(['is', 'on'])
    round = play(round, { type: 'taught', heard: true })
    expect(round.phase).toBe('tricky-words')
    expect(play(round, { type: 'taught', heard: true }).phase).toBe('reading')
  })

  it('explains that a kid is a baby goat before the first sentence that has one, and never again', () => {
    const kid = find('short-i-2')
    const first = start(kid, ['the', 'has', 'a'])
    expect(first.toTeach.map(({ word, line, picture }) => [word.text, line, picture])).toEqual([['kid', 'A baby goat is called a kid, too.', 'kid']])
    expect(start(kid, ['the', 'has', 'a', 'kid']).phase).toBe('reading')
  })

  it('ignores a pick before the child has said they read it', () => {
    const round = start()
    expect(play(round, pick(round))).toBe(round)
  })

  it('says what each picture shows, one word away from the sentence', () => {
    expect(start().choices.map(({ meaning }) => meaning).sort()).toEqual([
      'The bat is on the mat.',
      'The cat is on the hat.',
      'The cat is on the mat.',
      'The rat is on the mat.',
    ])
  })

  it('does not always put the right picture in the same place', () => {
    const places = [0, 0.3, 0.6, 0.9].map((n) =>
      startRound({ sentence: catOnMat, ready: true, taught: new Set(), random: () => n }).choices.findIndex((c) => !c.misread),
    )
    expect(new Set(places).size).toBeGreaterThan(1)
  })

  it('reports a right first answer', () => {
    let round = play(start(), { type: 'read' })
    round = play(round, pick(round))
    expect(round.phase).toBe('done')
    expect(answerOf(round, patternsIn)).toEqual({
      type: 'sentence answered',
      sentence: 'short-a-1',
      answer: 'right',
      misread: [],
      helped: [],
      withGrownUp: false,
    })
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
    expect(answerOf(round, patternsIn)).toMatchObject({ answer: 'missed', misread: ['short-a'] })
  })

  it('ignores a second tap on a faded picture', () => {
    let round = play(start(), { type: 'read' })
    const wrong = pick(round, 'mat')
    round = play(round, wrong)
    expect(play(round, wrong)).toBe(round)
  })

  it('reports words sounded out before the first answer, not after', () => {
    let round = play(start(), { type: 'heard', word: 'on' }, { type: 'read' })
    round = play(round, pick(round, 'mat'), { type: 'heard', word: 'mat' })
    expect(answerOf(round, patternsIn)?.helped).toEqual(['short-vowels'])
  })

  it('reports nothing when the child leaves before answering', () => {
    expect(answerOf(play(start(), { type: 'read' }), patternsIn)).toBeUndefined()
  })
})

describe('the next sentence', () => {
  const a = { ...catOnMat, id: 'a', needs: [] }
  const b = { ...a, id: 'b' }
  const sh = { ...a, id: 'c', pattern: 'sh', needs: ['short-a'] }
  const next = (pattern: string, met: string[], read: [string, number][] = [], toRetry: string[] = []) => {
    const found = nextSentence({ sentences: [a, b, sh], pattern, met: new Set(met), lastRead: new Map(read), toRetry: new Set(toRetry) })
    return found && [found.sentence.id, found.ready]
  }

  it('takes unread ones from the pattern first', () => {
    expect(next('short-a', ['short-a', 'sh'], [['a', 1]])).toEqual(['b', true])
  })
  it('then unread ones from other patterns, if ready', () => {
    expect(next('short-a', ['short-a', 'sh'], [['a', 1], ['b', 2]])).toEqual(['c', true])
    expect(next('short-a', ['short-a'], [['a', 1], ['b', 2]])).toEqual(['a', true])
  })
  it('goes back to a missed one before one that was read right', () => {
    expect(next('short-a', ['short-a'], [['a', 1], ['b', 2]], ['b'])).toEqual(['b', true])
  })
  it('then the one read longest ago', () => {
    expect(next('short-a', ['short-a', 'sh'], [['a', 3], ['b', 1], ['c', 2]])).toEqual(['b', true])
  })
  it('offers one that is not ready rather than locking the pattern', () => {
    expect(next('sh', ['short-a'])).toEqual(['c', false])
  })
})

describe('a silly sentence', () => {
  const who = (id: string) => pieces.who.find((one) => one.id === id)!
  const place = (id: string) => pieces.places.find((one) => one.id === id)!

  it('asks for one blank at a time', () => {
    let silly: Silly = {}
    const asked = [nextBlank(silly)]
    for (const change of [{ who: who('cat') }, { relation: 'on' as const }, { place: place('hat') }]) {
      silly = fill(pieces, silly, change)
      asked.push(nextBlank(silly))
    }
    expect(asked).toEqual(['who', 'relation', 'place', undefined])
    expect(sillyText(silly)).toBe('The cat is on the hat.')
  })

  it('fills a blank that has only one choice', () => {
    const onlyMat = { who: pieces.who, places: [place('mat')] }
    expect(sillyText(fill(onlyMat, {}, { who: who('cat') }))).toBe('The cat is on the mat.')
  })

  it('drops a place that no longer fits, and keeps one that does', () => {
    const fanInBag: Silly = { who: who('fan'), relation: 'in', place: place('bag') }
    expect(nextBlank(fill(pieces, fanInBag, { who: who('cat') }))).toBe('place')
    expect(sillyText(fill(pieces, fanInBag, { relation: 'on' }))).toBe('The fan is on the bag.')
  })

  it('never offers a word that leads nowhere', () => {
    for (const one of whoChoices(pieces)) {
      const silly = fill(pieces, {}, { who: one })
      for (const relation of ['in', 'on'] as const) {
        const next = fill(pieces, silly, { relation })
        expect(next.place ?? placeChoices(pieces, next)[0], `${one.id} ${relation}`).toBeDefined()
      }
    }
  })

  it('uses only words the child can read, or the first pattern before any is met', () => {
    const patternsOf = (met: string[]) =>
      new Set(readablePieces(pieces, new Set(met), 'short-a').who.map(({ pattern }) => pattern))
    expect([...patternsOf([])]).toEqual(['short-a'])
    expect([...patternsOf(['short-a', 'sh'])]).toEqual(['short-a', 'sh'])
  })

  // Run `npm test -- -u` after changing pieces.json, and give the owner the new list to read.
  it('is on the list for the owner to read', async () => {
    await expect(everySillySentence(pieces)).toMatchFileSnapshot('../../../content/every-silly-sentence.md')
  })
})
