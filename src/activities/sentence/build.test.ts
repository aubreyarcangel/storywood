import { describe, expect, it } from 'vitest'
import { ordersLookedFor, otherOrders } from '../../content/building'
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
    ['er_est-5', 'the tallest hat, or the tallest pig'],
    ['ear-6', 'big ears, or a big dog'],
    ['un-7', 'an unpeeled orange, or an unpeeled pig'],
    ['ful-2', 'a spotless plate, or a spotless desk'],
    ['ly-10', 'loudly fits in two places'],
    ['short-vowels-10', 'the dog in the sun can dig'],
    ['ck-1', 'the rock could be on the duck'],
  ])('leaves out %s: %s', (id) => expect(extraWords(find(id))).toEqual([]))

  it('never offers "on" with something heavy: the truck is on the pig', () => {
    const inside = allSentences.filter(({ text }) => /^The (pig|chimp|cow|rat) is in the (truck|train|bus|house|van)\.$/.test(text))
    expect(inside.length).toBeGreaterThan(0)
    for (const sentence of inside) expect(extraWords(sentence).map(({ to }) => to)).not.toContain('on')
  })

  it('never offers a word that is right once two things change places: the plate is under the bagel', () => {
    const turned = [['on', 'under'], ['above', 'under'], ['above', 'below'], ['over', 'under'], ['in', 'behind'], ['in', 'under']]
    const tried = turned.flatMap(([one, other]) => [[one!, other!], [other!, one!]] as const).map(([from, to]) => {
      const having = allSentences.filter(({ wrong }) => wrong.some((change) => change.from === from && change.to === to))
      for (const sentence of having) expect(extraWords(sentence), sentence.text).not.toContainEqual({ from, to })
      return having.length > 0 && `${from} ${to}`
    })
    expect(tried).toEqual(expect.arrayContaining(['on under', 'under on', 'in behind', 'behind in', 'in under']))
  })

  // "The delicious pie is on the bench" was offered with "wooden", and "The pie is on the wooden bench" is true.
  it('never offers a word that could describe the place instead: the pie is on the wooden bench', () => {
    const having = allSentences.filter(({ text, wrong }) => /^The \S+ \S+ (is|are) \S+ (the|a) \S+\.$/.test(text) && wrong.some(({ from, to }) => text.split(' ').slice(1, 3).includes(from) && /^(wooden|wood|paper|short)$/.test(to)))
    expect(having.length).toBeGreaterThan(4)
    for (const sentence of having) for (const { to } of extraWords(sentence)) expect(['wooden', 'wood', 'paper', 'short'], sentence.text).not.toContain(to)
  })

  // "The florist has a yellow flower" could be built as "The yellow florist has a flower". Those colors are also said of people's skin,
  // so none of them may go in front of who does a job.
  it('has no color said of skin that could go in front of who does a job', () => {
    const color = /\b(red|yellow|brown|black|white)\b/
    const job = /^(The|A) (\w+(or|er|ist|cian|ian|ete)|pilot|captain|chef|guide|guard) (is|has|can|will|looks|made|drew)\b/
    expect(['The florist has a yellow flower.', 'The baker has a hat.', 'The electrician can fix a lamp.'].every((text) => job.test(text))).toBe(true)
    const built = allSentences.filter((sentence) => job.test(sentence.text) && extraWords(sentence).length > 0)
    expect(built.filter((sentence) => color.test(sentence.text) || extraWords(sentence).some(({ to }) => color.test(to))).map(({ text }) => text)).toEqual([])
  })

  // "The dog can dig in the sun" and "The dog in the sun can dig" are both right.
  it('has no place that could move next to who or what is there', () => {
    const couldMove = allSentences.filter((sentence) => extraWords(sentence).length > 0 && / (in|on|under) the \w+\.$/.test(sentence.text))
      .filter(({ text }) => !/^((The|This|That|These|My|Four|Eight|Twelve)( \w+){1,2} (is|are)|(He|She|I|We|They)|\w+'(s|re)|I am) (is |are )?(in|on|under) the \w+\.$/.test(text))
    expect(couldMove.map(({ text }) => text)).toEqual([])
  })

  // "The spotless plate is on the desk" and "The plate is on the spotless desk" can both be true of one picture. The words listed
  // here were looked at in each sentence that has them. The next test asks for the same in every new sentence, whatever its words.
  it('has no describing word that would fit somewhere else', () => {
    const staysPut = new Set(['blue', 'yellow', 'gold', 'purple', 'silver', 'golden', 'wooden', 'woolen', 'unzipped', 'unlocked', 'unwrapped', 'unfolded', 'unplugged', 'unrolled', 'sleeveless', 'colorful', 'fitness', 'two', 'three', 'eight', 'this', 'that', 'my', 'daughter', 'polar', "isn't", "wasn't", 'asleep', 'awake', "we'll", 'go', 'down', 'brought', 'got', 'into'])
    const describing = allSentences.filter((sentence) => extraWords(sentence).length > 0).flatMap(({ id, text, picture }) => {
      if (picture.kind !== 'scene') return []
      const little = new Set(['the', 'a', 'an', 'is', 'are', 'in', 'on', 'has', 'have'])
      const words = text.toLowerCase().replace(/[^a-z' ]/g, '').split(' ').filter((word) => !little.has(word))
      const things = [picture.who, picture.place].map((name) => name.split('-').at(-1)!)
      return words.length > 2 ? words.slice(0, -1).filter((word) => !things.includes(word) && !staysPut.has(word)).map((word) => `${id}: ${word}`) : []
    })
    expect(describing).toEqual([])
  })

  // "The unlocked chest is in the cave" was once the only right order, and "The chest is unlocked in the cave" was sent back.
  // For each sentence named here, look at its picture, try every order that starts with the same word, and write the ones that are good
  // English and true of the picture under `otherOrders` in content/build-sentences.json. If there are none, write [].
  it('has had its other orders looked for, if a word or a place in it could move', () => {
    const the = '(the|an?|this|that|these|those|my|your|his|her|our|their)'
    const count = '(two|three|four|five|six|seven|eight|nine|ten|some|many|all)'
    const movable = [
      // Two words or more before *is*: *the unlocked chest is*, *eight gold bells are*.
      new RegExp(`^(${the}|${count})( [a-z']+){2,} (is|are|isn't|aren't) `),
      // Or at the end: *in the cloudless sky*, *has a blue hat*.
      new RegExp(` ${the}( [a-z']+){2,}$`),
      new RegExp(` (has|have)(?! (${the}|${count}) )( [a-z']+){2,}$`),
      // A place that does not come right after *is*: *can kneel by the pond*.
      /(?<! is| are|'s|'re|n't) (in|on|under|by|behind|beside|near|next|at|over|around|across|between|above|below|inside|outside) /,
      // One that is as true the other way around: *the lamp is by the clock*.
      / (by|beside|near|next) /,
      // How something is done: *is happily singing*. Not *the jelly*.
      new RegExp(`(?<!^${the}| ${the}) [a-z]+ly( |$)`),
    ]
    const couldMove = (text: string) => movable.some((shape) => shape.test(text.toLowerCase().replace(/[.,!?]/g, '')))
    const caught = ['The unlocked chest is in the cave.', 'The kite is in the cloudless sky.', 'The cow can kneel by the pond.', 'Eight gold bells are in the box.', 'The elephant has a blue cup.', 'The elephant has blue cups.', 'The robot can fix the unplugged lamp.', 'The lamp is by the clock.', 'The pig is happily singing.']
    expect(caught.filter((text) => !couldMove(text))).toEqual([])
    expect(['The cat is on the mat.', 'The cook is making a cake.', 'Eight ducks are in the pond.', 'The dog has two bones.', 'The jelly is on the plate.'].filter(couldMove)).toEqual([])
    const notLookedAt = allSentences.filter((sentence) => extraWords(sentence).length > 0 && couldMove(sentence.text) && !ordersLookedFor(sentence))
    expect(notLookedAt.map(({ id, text }) => `${id}: ${text}`)).toEqual([])
  })

  // The voice would read *The bees are on the flour* just like the right sentence.
  it('never offers an extra word that sounds like the one it stands for', () => {
    const bees = allSentences.find(({ id }) => id === 'same-8')!
    expect(bees.wrong.map(({ to }) => to)).toContain('flour')
    expect(extraWords(bees).map(({ to }) => to)).toEqual(['leaf'])
  })

  // A capital in the middle of a sentence is wrong, so another order starts with the same word.
  it('has other right orders with the same words, and the same capital first', () => {
    const tokens = (text: string) => text.replace(/\.$/, '').split(' ')
    const written = allSentences.flatMap((sentence) => otherOrders(sentence).map((order) => ({ sentence, order })))
    expect(written.length).toBeGreaterThan(0)
    for (const { sentence, order } of written) {
      expect(extraWords(sentence), `${sentence.id} can be built`).not.toEqual([])
      expect(order.text).toMatch(/\.$/)
      expect(order.text).not.toBe(sentence.text)
      expect(tokens(order.text)[0]).toBe(tokens(sentence.text)[0])
      expect(tokens(order.text).sort()).toEqual(tokens(sentence.text).sort())
      expect(order.words.map(({ text }) => text.toLowerCase())).toEqual(tokens(order.text.toLowerCase()))
    }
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
    // The extra word is used, but in the place of another one.
    expect(answerOfBuild(place(start(), 'The hat is on the cat'), patternsIn)).toMatchObject({ answer: 'missed', misread: [] })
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

describe('a sentence with more than one right order', () => {
  const chest = find('un-2')
  const locked = { from: 'unlocked', to: 'locked' }
  const startChest = () => startBuild(chest, locked, () => 0.5)
  const putBack = (words: string, build = startChest()) => playBuild(place(build, words), { type: 'put back' })
  const onBoard = (build: Build) => build.board.flatMap((tile) => (tile === undefined ? [] : [build.tiles[tile]])).join(' ')

  const RIGHT = ['The unlocked chest is in the cave', 'The chest is unlocked in the cave', 'The chest in the cave is unlocked', 'The chest is in the cave unlocked']

  it.each(RIGHT)('takes "%s"', (words) => {
    const done = place(startChest(), words)
    expect(done.phase).toBe('done')
    expect(answerOfBuild(done, patternsIn)).toMatchObject({ sentence: 'un-2', answer: 'right', misread: [] })
    // The voice and the finished sentence are what the child made.
    expect(done.order.text).toBe(`${words}.`)
    expect(done.order.words.map(({ text }) => text).join(' ')).toBe(words.toLowerCase())
  })

  it.each(['The cave is in the unlocked chest', 'The unlocked cave is in the chest', 'The chest is in the unlocked cave', 'The chest is locked in the cave'])('sends "%s" back', (words) =>
    expect(place(startChest(), words).phase).toBe('wrong'))

  const next = (build: Build) => ({ lit: build.tiles[shownTile(build) ?? -1], said: build.order.words[rightSoFar(build)]?.text })

  it('keeps the start of the order the child was making, and goes on with that one', () => {
    let build = putBack('The chest in the cave unlocked is')
    expect(onBoard(build)).toBe('The chest in the cave')
    build = putBack('unlocked is', build)
    expect(next(build)).toEqual({ lit: 'is', said: 'is' })
    const done = place(build, 'is unlocked')
    expect(done.phase).toBe('done')
    expect(answerOfBuild(done, patternsIn)).toMatchObject({ answer: 'missed' })
  })

  it('still goes on with that order after one of its words is taken back', () => {
    let build = putBack('unlocked is', putBack('The chest in the cave unlocked is'))
    build = playBuild(build, { type: 'take', place: 1 })
    expect(next(build)).toEqual({ lit: 'chest', said: 'chest' })
  })

  it('sees a word misread anywhere in another order, and helps with that word', () => {
    const bell = startBuild(find('old-4'), { from: 'bell', to: 'ball' }, () => 0.5)
    const once = place(bell, 'The ball is gold on the box')
    expect(answerOfBuild(once, (word) => [word])).toMatchObject({ answer: 'missed', misread: ['bell'] })
    const twice = putBack('ball is gold on the box', playBuild(once, { type: 'put back' }))
    expect(next(twice)).toEqual({ lit: 'bell', said: 'bell' })
  })

  it('counts the extra word as misread in every right order of every sentence', () => {
    for (const sentence of allSentences) {
      for (const order of otherOrders(sentence)) {
        for (const extra of extraWords(sentence)) {
          const words = order.text.replace('.', '').split(' ').map((word) => (word === extra.from ? extra.to : word)).join(' ')
          const answer = answerOfBuild(place(startBuild(sentence, extra, () => 0.5), words), (word) => [word])
          expect(answer, words).toMatchObject({ answer: 'missed', misread: [extra.from] })
        }
      }
    }
  })

  it('is never handed over already in one of its right orders', () => {
    const all = new Set(RIGHT.map((words) => `${words.toLowerCase()}.`))
    // Every way that eight tiles can be mixed, once each.
    for (let n = 0; n < 40320; n++) {
      let left = n
      let size = 8
      const random = () => {
        const pick = left % size
        left = Math.floor(left / size)
        return (pick + 0.5) / size--
      }
      const { tiles } = startBuild(chest, locked, random)
      const inOrder = `${tiles.filter((tile) => tile !== 'locked').join(' ').toLowerCase()}.`
      if (all.has(inOrder)) throw new Error(`handed over as ${inOrder}`)
    }
  })
})
