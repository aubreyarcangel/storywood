import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { pictureNames } from '../activities/story/pictures'
import { patternFiles as patterns } from './pattern-files'
import { allPatterns } from './patterns'
import { patternsIn, spelled, trickyWord } from './spellings'
import { allStories } from './stories'
import { gradeOf, storiesFor, tokens, wordsIn } from './story'
import { partsTaught, type Spellings } from './uses'

/** A reminder, not a filter: the rule is in content/README.md, and a person has to read for it. */
const NOT_HAPPY = new Set(
  'sad mad bad cry cried afraid scared scary mean hate hurt hit lost stuck alone yell yelled ugh dead die fell fight sick ill ugly dim'.split(' '),
)
/** Written before the patterns for blends, and still offered before them. Each has a word or two such as *frog* or *went*. */
const OFFERED_BEFORE_BLENDS = new Set(['the-note', 'snake-at-the-shop', 'the-loud-cave'])

// One that is not on the list never appears in the treehouse, and no report says so.
it('lists every story file', () => {
  expect(allStories.map(({ id }) => `${id}.json`).sort()).toEqual(readdirSync('content/stories').filter((file) => file !== 'lines.json').sort())
})

it('is left out until every pattern it uses is live', () => {
  const story = allStories.find(({ id }) => id === 'the-map-to-the-gold')!
  const taught = patterns.filter(({ id }) => story.patterns.includes(id))
  expect(storiesFor([story], taught)).toEqual([story])
  for (const missing of story.patterns) expect(storiesFor([story], taught.filter(({ id }) => id !== missing)), missing).toEqual([])
})

it('goes with the latest grade of its patterns, not counting *ou, ow*', () => {
  const grade = (id: string) => gradeOf(allStories.find((story) => story.id === id)!, allPatterns)
  expect(grade('hop-in')).toBe('K')
  expect(grade('the-cake')).toBe('1')
  // *Ou, ow* is for second grade, and is all this one has from there. It is taught sixth on purpose.
  expect(grade('the-loud-cave')).toBe('1')
  expect(grade('goose-on-the-roof')).toBe('2')
})

// Counting *ou, ow* put nearly every story in second grade, and then the grade buttons in the treehouse were hardly any use.
it('has no grade that holds nearly every story', () => {
  const grades = allStories.map((story) => gradeOf(story, allPatterns))
  for (const one of new Set(grades)) expect(grades.filter((grade) => grade === one).length, one).toBeLessThan((allStories.length * 2) / 3)
})

/** The places in a word that one pattern teaches. */
const taughtBy = (id: string, word: string) => {
  const pattern = patterns.find((one) => one.id === id)!
  return partsTaught(spelled(word), { spellings: pattern as Spellings, sounds: pattern.sounds })
}

const soundAlikePairs = allPatterns.flatMap(({ soundAlikes }) => soundAlikes?.pairs ?? []).map((pair) => pair.map(({ word }) => word.text))

// *Flour* and *flower* can both be read long before lesson 102, so nothing else would hold this story back until the joke is fair.
it('waits for the lesson on words that sound the same when its joke is such a pair', () => {
  expect(allStories.find(({ id }) => id === 'pizza-at-eight')!.patterns).toContain('same')
})

describe.each(allStories.map((story) => [story.title, story] as const))('%s', (_title, story) => {
  const plainWords = wordsIn(story).filter((word) => !story.trickyWords.includes(word))

  it('names every pattern its words use, and no other', () => {
    const used = new Set(plainWords.flatMap((text) => patternsIn(text)))
    if (OFFERED_BEFORE_BLENDS.has(story.id)) for (const id of ['start-blends', 'end-blends']) used.delete(id)
    // *River* could be read before the lesson on er at the end, because *bird* and *her* had taught er. A later lesson that only
    // teaches again what the story's own lessons did is not one the story has to wait for.
    const known = (word: string) => new Set(story.patterns.flatMap((id) => taughtBy(id, word)))
    for (const id of used) {
      if (story.patterns.includes(id)) continue
      const words = plainWords.filter((word) => patternsIn(word).includes(id))
      if (words.every((word) => taughtBy(id, word).every((place) => known(word).has(place)))) used.delete(id)
    }
    // A story for the first few lessons names each short vowel's own lesson, which `patternsIn` leaves to the lesson that mixes them.
    // A later story names only the one that mixes them.
    for (const id of story.patterns) {
      const isPart = 'partOf' in patterns.find((one) => one.id === id)!
      if (isPart && !used.has('short-vowels') && plainWords.some((word) => taughtBy(id, word).length > 0)) used.add(id)
    }
    // No word needs the lesson on words that sound the same, so no word counts for it. A story whose joke is such a pair names it, to wait for it.
    if (soundAlikePairs.some((pair) => pair.every((word) => plainWords.includes(word))) && story.patterns.includes('same')) used.add('same')
    expect([...used].sort()).toEqual([...story.patterns].sort())
    expect(story.patterns).toEqual(patterns.map(({ id }) => id).filter((id) => story.patterns.includes(id)))
  })

  it('has only words that are written out with their spellings, or tricky words', () => {
    for (const word of plainWords) expect(spelled(word).text).toBe(word)
  })

  it('can teach every tricky word it lists, and lists none it does not use', () => {
    for (const word of story.trickyWords) expect(trickyWord(word).word.text).toBe(word)
    expect(story.trickyWords.filter((word) => !wordsIn(story).includes(word))).toEqual([])
  })

  it('lists no tricky word that its lessons have made easy to sound out', () => {
    const last = Math.max(...patterns.filter(({ id }) => story.patterns.includes(id)).map(({ order }) => order))
    const met = new Set<string>(patterns.filter(({ order }) => order <= last).map(({ id }) => id))
    const easy = (word: string) => patternsIn(word).length > 0 && patternsIn(word).every((id) => met.has(id))
    expect(story.trickyWords.filter(easy)).toEqual([])
  })

  it('stays happy', () => {
    const { why, meaning } = story
    const asked = [...story.questions.map((question) => question.ask), ...(why ? [why.ask, why.answer, ...why.wrong, why.because] : []), ...(meaning ? [meaning.ask.replace(/^(What does \S+) mean /, '$1 '), meaning.answer, ...meaning.wrong, meaning.because] : [])]
    const words = [story.title, ...story.pages.map((page) => page.text), ...asked].join(' ').toLowerCase().match(/[a-z]+/g) ?? []
    expect(words.filter((word) => NOT_HAPPY.has(word))).toEqual([])
  })

  it('keeps talking to a minimum', () => {
    const lastPattern = Math.max(...patterns.filter(({ id }) => story.patterns.includes(id)).map(({ order }) => order))
    const spoken = story.pages.flatMap((page) => page.text.match(/["“][^"”]*["”]/g) ?? [])
    // Early on, the same short line may come back, as when the hen and then the fox ask for cake.
    const count = lastPattern <= 22 ? new Set(spoken).size : spoken.length
    expect(count, spoken.join(' ')).toBeLessThanOrEqual(lastPattern <= 22 ? 1 : 2)
    expect(spoken.length, spoken.join(' ')).toBeLessThanOrEqual(2)
  })

  it('gives every page back unchanged from its words', () => {
    for (const page of story.pages) {
      expect(tokens(page.text).map((token) => token.text).join('')).toBe(page.text)
    }
  })

  it('asks three questions, those with pictures each with four different ones that exist', () => {
    expect(story.questions).toHaveLength(story.why || story.meaning ? 2 : 3)
    for (const { answer, wrong } of story.questions) {
      expect(new Set([answer, ...wrong]).size).toBe(4)
      expect([answer, ...wrong].filter((name) => !pictureNames.includes(name))).toEqual([])
    }
  })
})

describe.each(allStories.flatMap((story) => (story.why ? [[story.title, story, story.why] as const] : [])))('%s, asking why', (_title, story, why) => {
  const text = story.pages.map((page) => page.text).join(' ')
  const wordsOf = (line: string) => tokens(line).flatMap(({ word }) => word ?? [])

  it('has a clue the child has read, word for word, on the page that opens after a miss', () => {
    expect(story.pages[why.clue.page - 1]!.text).toContain(why.clue.line)
    for (const line of why.clue.wrong) expect(text).toContain(line)
  })

  it('does not find its answer stated in the story', () => {
    expect(text).not.toContain(why.answer.replace(/\.$/, ''))
  })

  it('has three different answers and three different lines, and the right one is about as long as each wrong one', () => {
    for (const [right, wrong] of [[why.answer, why.wrong], [why.clue.line, why.clue.wrong]] as const) {
      expect(new Set([right, ...wrong]).size).toBe(3)
      for (const line of wrong) expect(Math.abs(wordsOf(line).length - wordsOf(right).length), `${right} / ${line}`).toBeLessThanOrEqual(2)
    }
  })

  it('offers answers a child can read by then', () => {
    const orderOf = (id: string) => patterns.find((one) => one.id === id)!.order
    const last = Math.max(...story.patterns.map(orderOf))
    for (const word of [why.answer, ...why.wrong].flatMap(wordsOf)) {
      if (!story.trickyWords.includes(word)) expect(patternsIn(word).filter((id) => orderOf(id) > last), word).toEqual([])
    }
  })
})

describe.each(allStories.flatMap((story) => (story.meaning ? [[story.title, story, story.meaning] as const] : [])))('%s, asking what a word means', (_title, story, meaning) => {
  const wordsOf = (line: string) => tokens(line).flatMap(({ word }) => word ?? [])
  const answers = [meaning.answer, ...meaning.wrong]

  it('shows a line of the page that opens after a miss, word for word, with the word in it', () => {
    expect(story.pages[meaning.page - 1]!.text).toContain(meaning.line)
    expect(wordsOf(meaning.line)).toContain(meaning.word)
    expect(wordsOf(meaning.ask)).toContain(meaning.word)
  })

  it('does not ask why too, so the questions stay three', () => {
    expect(story.why).toBeUndefined()
  })

  it('has three answers of one length, none of which gives itself away with a word from the story', () => {
    expect(new Set(answers).size).toBe(3)
    expect(new Set(answers.map((line) => wordsOf(line).length)).size).toBe(1)
    const told = new Set(wordsOf(meaning.line))
    // Little words such as *a* are in every answer.
    const shared = wordsOf(meaning.answer).filter((word) => meaning.wrong.every((line) => wordsOf(line).includes(word)))
    for (const word of answers.flatMap(wordsOf)) if (!shared.includes(word)) expect(told, word).not.toContain(word)
  })

  it('never says the meaning in the story', () => {
    expect(wordsIn(story).join(' ')).not.toContain(wordsOf(meaning.answer).at(-1))
  })

  it('offers answers a child can read by then', () => {
    const orderOf = (id: string) => patterns.find((one) => one.id === id)!.order
    const last = Math.max(...story.patterns.map(orderOf))
    for (const word of answers.flatMap(wordsOf)) {
      if (!story.trickyWords.includes(word)) expect(patternsIn(word).filter((id) => orderOf(id) > last), word).toEqual([])
    }
  })
})

it('keeps a shortened word in one piece, so a tap says all of it', () => {
  const tapped = (text: string) => tokens(text).flatMap(({ word }) => word ?? [])
  expect(tapped(`"It's a shadow. I'm Giraffe!" It wasn't.`)).toEqual(["it's", 'a', 'shadow', "I'm", 'giraffe', 'it', "wasn't"])
})

// Every story used to wait for all five short vowels, so a new reader had nothing to read for the first five lessons.
it('has a story to read after the first lesson, and another before all the short vowels', () => {
  const readableAfter = (...lessons: string[]) => allStories.filter((story) => story.patterns.every((id) => lessons.includes(id))).length
  expect(readableAfter('short-a')).toBeGreaterThanOrEqual(1)
  expect(readableAfter('short-a', 'short-i', 'short-o')).toBeGreaterThanOrEqual(2)
})

it('knows which lesson a story from before all the short vowels is outgrown with, and no other story has one', () => {
  for (const { title, patterns: needed, outgrownWith } of allStories) expect(outgrownWith, title).toBe(needed.includes('short-vowels') ? undefined : 'short-vowels')
})

/** What a true book's file holds besides what every story has. Only people read it, so `Story` leaves it out. */
interface Checked {
  sources: Record<string, { name: string; url: string }>
  pages: { facts: { source: string; says: string }[] }[]
}

it('has a source for every page of a true book, with the words it uses', () => {
  const trueBooks = allStories.filter(({ trueLine }) => trueLine !== undefined)
  expect(trueBooks.length).toBeGreaterThan(0)
  for (const { id, title, trueLine, pages } of trueBooks) {
    expect(trueLine, title).toMatch(/\btrue\b/)
    const { sources, pages: checked } = JSON.parse(readFileSync(`content/stories/${id}.json`, 'utf8')) as Checked
    for (const { url } of Object.values(sources)) expect(url, title).toMatch(/^https:/)
    const unproved = pages.filter((_, i) => checked[i]!.facts.length === 0 || !checked[i]!.facts.every(({ source, says }) => Object.hasOwn(sources, source) && says !== ''))
    expect(unproved.map(({ text }) => text), title).toEqual([])
  }
})
