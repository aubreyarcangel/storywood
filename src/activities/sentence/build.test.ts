import { describe, expect, it } from 'vitest'
import { allSentences } from '../../content/patterns'
import { answerOfBuild, everyBuiltSentence, extraWords, playBuild, rightSoFar, shownTile, startBuild, type Build } from './build'

const find = (id: string) => allSentences.find((sentence) => sentence.id === id)!
const catOnMat = find('short-a-1')
const hat = { from: 'mat', to: 'hat' }
const start = () => startBuild(catOnMat, hat, () => 0.5)
/** Puts these words on the board, from the left. */
const place = (build: Build, words: string) =>
  words.split(' ').reduce((so, word) => playBuild(so, { type: 'place', tile: so.tiles.findIndex((tile, i) => tile === word && !so.board.includes(i)) }), build)
const patternsIn = (word: string) => (word === 'mat' ? ['short-a'] : ['short-vowels'])

describe('which sentences can be built', () => {
  it('offers extra words from the wrong pictures, but no second animal', () => {
    expect(extraWords(catOnMat)).toEqual([hat])
  })

  it.each([
    ['ch-10', 'too long'],
    ['short-a-10', 'two animals, in either order'],
    ['all-4', 'a small hat, or a small pig'],
    ['a_e-10', 'the cake could eat the snake'],
    ['short-vowels-10', 'the dog in the sun can dig'],
    ['ck-1', 'the rock could be on the duck'],
    ['er_est-5', 'the tallest hat, or the tallest pig'],
    ['ear-6', 'big ears, or a big dog'],
    ['un-7', 'an unpeeled orange, or an unpeeled pig'],
    ['ful-2', 'a spotless plate, or a spotless desk'],
    ['ly-10', 'loudly fits in two places'],
  ])('leaves out %s: %s', (id) => expect(extraWords(find(id))).toEqual([]))

  it('leaves out the opposite of a comparison: the box is bigger than the ball', () => {
    const compared = allSentences.filter(({ text }) => / than /.test(text))
    expect(compared.length).toBeGreaterThan(0)
    for (const sentence of compared) {
      const said = sentence.text.split(' ')
      expect(extraWords(sentence).map(({ from }) => from)).not.toContain(said[said.indexOf('than') - 1])
    }
  })

  it('never offers "on" with something heavy: the truck is on the pig', () => {
    const inside = allSentences.filter(({ text }) => /^The (pig|chimp|cow|rat) is in the (truck|train|bus|house|van)\.$/.test(text))
    expect(inside.length).toBeGreaterThan(0)
    for (const sentence of inside) expect(extraWords(sentence).map(({ to }) => to)).not.toContain('on')
  })

  // "The dog can dig in the sun" and "The dog in the sun can dig" are both right.
  it('has no place that could move next to who or what is there', () => {
    const couldMove = allSentences.filter((sentence) => extraWords(sentence).length > 0 && / (in|on|under) the \w+\.$/.test(sentence.text))
      .filter(({ text }) => !/^((The|This|That|My|Eight)( \w+){1,2} (is|are)|(He|She|I|We|They)|\w+'(s|re)|I am) (is |are )?(in|on|under) the \w+\.$/.test(text))
    expect(couldMove.map(({ text }) => text)).toEqual([])
  })

  // "The spotless plate is on the desk" and "The plate is on the spotless desk" can both be true of one picture. The words listed
  // here do not move to the other thing in their picture. Before adding one, move it to the other word and read that too.
  it('has no describing word that would fit somewhere else', () => {
    const staysPut = new Set(['blue', 'gold', 'purple', 'silver', 'unzipped', 'unlocked', 'unwrapped', 'unfolded', 'unplugged', 'unrolled', 'sleeveless', 'colorful', 'fitness', 'two', 'three', 'eight', 'this', 'that', 'my', 'daughter', "isn't", "wasn't", 'asleep', 'awake'])
    const describing = allSentences.filter((sentence) => extraWords(sentence).length > 0).flatMap(({ id, text, picture }) => {
      if (picture.kind !== 'scene') return []
      const little = new Set(['the', 'a', 'an', 'is', 'are', 'in', 'on', 'has'])
      const words = text.toLowerCase().replace(/[^a-z' ]/g, '').split(' ').filter((word) => !little.has(word))
      const things = [picture.who, picture.place].map((name) => name.split('-').at(-1)!)
      return words.length > 2 ? words.slice(0, -1).filter((word) => !things.includes(word) && !staysPut.has(word)).map((word) => `${id}: ${word}`) : []
    })
    expect(describing).toEqual([])
  })

  // Run `npm test -- -u` after changing sentences, read the new list through, and give it to the owner.
  it('is on the list for the owner to read', async () => {
    await expect(everyBuiltSentence(allSentences)).toMatchFileSnapshot('../../../content/every-built-sentence.md')
  })
})

describe('building a sentence', () => {
  it('offers every word and the extra one, never already in order', () => {
    for (let n = 0; n < 500; n++) {
      const { tiles } = startBuild(catOnMat, hat, () => (n / 500 + Math.random()) % 1)
      expect([...tiles].sort()).toEqual(['The', 'cat', 'hat', 'is', 'mat', 'on', 'the'])
      expect(tiles.filter((tile) => tile !== 'hat').join(' ').toLowerCase()).not.toBe('the cat is on the mat')
    }
    // This much luck leaves a shuffle just as it was.
    expect(startBuild(catOnMat, hat, () => 0.999).tiles[0]).not.toBe('The')
  })

  it('gives the extra word a capital when it could come first', () => {
    expect(startBuild(find('open-1'), { from: 'he', to: 'she' }, () => 0.5).tiles).toContain('She')
  })

  it('is done when the words are right, whichever "the" comes first', () => {
    expect(place(start(), 'The cat is on the mat').phase).toBe('done')
    const done = place(start(), 'the cat is on The mat')
    expect(done.phase).toBe('done')
    expect(answerOfBuild(done, patternsIn)).toEqual({ type: 'sentence answered', sentence: 'short-a-1', answer: 'right', misread: [] })
  })

  it('puts a word in the first empty place, after one was taken back', () => {
    const build = playBuild(place(start(), 'The mat is'), { type: 'take', place: 1 })
    expect(place(build, 'cat').board.map((tile) => build.tiles[tile ?? -1])).toEqual(['The', 'cat', 'is', undefined, undefined, undefined])
  })

  it('keeps the right start of a wrong sentence, and only counts the first try', () => {
    const wrong = place(start(), 'The cat is on the hat')
    expect(wrong.phase).toBe('wrong')
    expect(place(wrong, 'mat')).toBe(wrong)
    const again = playBuild(wrong, { type: 'put back' })
    expect(rightSoFar(again)).toBe(5)
    expect(again.board.filter((tile) => tile !== undefined)).toHaveLength(5)
    const done = place(again, 'mat')
    expect(done.phase).toBe('done')
    expect(answerOfBuild(done, patternsIn)).toMatchObject({ answer: 'missed', misread: ['short-a'] })
  })

  it('does not hold words in the wrong order against a pattern', () => {
    expect(answerOfBuild(place(start(), 'The mat is on the cat'), patternsIn)).toMatchObject({ answer: 'missed', misread: [] })
  })

  it('shows the next word after two misses, but not past a wrong one', () => {
    let build = start()
    for (let miss = 0; miss < 2; miss++) {
      expect(shownTile(build)).toBeUndefined()
      build = playBuild(place(build, miss ? 'mat is on the cat' : 'The mat is on the cat'), { type: 'put back' })
    }
    expect(build.tiles[shownTile(build)!]).toBe('cat')
    expect(shownTile(place(build, 'mat'))).toBeUndefined()
    expect(build.tiles[shownTile(place(build, 'cat'))!]).toBe('is')
  })
})
