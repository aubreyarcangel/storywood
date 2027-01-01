import { describe, expect, it } from 'vitest'
import { emptyRecord, placeIn, type ReadingRecord, type RecordEvent } from './record'
import { checkRound, isRereadingDue, mixFor, opensCheck, readinessOf, shelfOf, storiesToRead, suggest, viewPattern, warmUpFor } from './offer'
import { answers, catalog, check, finished, found, jan, mixed, play, sentence, taught } from './test-catalog'

const next = (record: ReadingRecord, day: number) => suggest(record, catalog, jan(day))
const story = (id: string): RecordEvent => ({ type: 'story finished', story: id, answers: answers(3) })
const learn = (day: number, id: string): [number, RecordEvent][] => [
  [day, taught(id)],
  [day, finished(id)],
]
const read = (day: number, id: string): [number, RecordEvent][] =>
  [1, 2, 3].map((n) => [day, sentence(`${id}-${n}`)])

describe('the suggestion', () => {
  it('starts with the first pattern', () => {
    expect(next(emptyRecord(), 1)).toEqual({ activity: 'pattern', pattern: 'short-a', why: 'learn' })
  })

  it('starts after what the starting check found, once those are read and checked', () => {
    const record = play([[1, found('short-a')], ...read(1, 'short-a')])
    expect(next(record, 1)).toEqual({ activity: 'pattern', pattern: 'short-vowels', why: 'learn' })
  })

  it('goes back to an unfinished lesson', () => {
    expect(next(play([[1, taught('short-a')]]), 2)).toMatchObject({ pattern: 'short-a', why: 'finish' })
  })

  it('goes from a pattern to its sentences, then a ready story, then the next pattern', () => {
    const one = play(learn(1, 'short-a'))
    expect(next(one, 1)).toEqual({ activity: 'sentence', sentence: 'short-a-1', why: 'read' })
    const two = play([...read(1, 'short-a'), ...learn(1, 'short-vowels')], one)
    expect(next(two, 1)).toMatchObject({ sentence: 'short-vowels-1' })
    const three = play(read(1, 'short-vowels'), two)
    expect(next(three, 1)).toEqual({ activity: 'story', story: 'early', why: 'read' })
    // Two new patterns today already, so it prefers what is left to read. Tomorrow it starts with a check.
    const four = play([[1, story('early')]], three)
    expect(next(four, 1)).toMatchObject({ sentence: 'short-a-4' })
    expect(next(four, 2)).toMatchObject({ pattern: 'short-a', why: 'check' })
  })

  it('does not offer a sentence again on the day it was missed', () => {
    const record = play([...learn(1, 'short-a'), [1, sentence('short-a-1', 'missed')]])
    expect(next(record, 1)).toMatchObject({ sentence: 'short-a-2' })
  })

  it('puts practice first after a missed check, then the check the day after', () => {
    const missed = play([...learn(1, 'short-a'), [2, check('short-a', 0, 6)]])
    expect(next(missed, 2)).toMatchObject({ pattern: 'short-a', why: 'practice' })
    const practiced = play([[2, finished('short-a')]], missed)
    expect(next(practiced, 2)).toMatchObject({ activity: 'sentence' })
    expect(next(practiced, 3)).toMatchObject({ pattern: 'short-a', why: 'check' })
  })

  it('counts what was done today on patterns that no longer show', () => {
    const showing = (...ids: string[]) => ({ ...catalog, patterns: catalog.patterns.filter(({ id }) => ids.includes(id)), sentences: [], stories: [] })
    const hidden = ['h1', 'h2', 'h3', 'h4']
    const learned = play([...learn(1, 'sh'), ...hidden.flatMap((id) => learn(1, id))])
    const checked = hidden.reduce((record, id) => ({ ...record, patterns: { ...record.patterns, [id]: { ...record.patterns[id]!, checkedOn: jan(9) } } }), learned)
    expect(suggest(learned, showing('sh'), jan(9))).toMatchObject({ pattern: 'sh', why: 'check' })
    expect(suggest(checked, showing('sh'), jan(9))).not.toMatchObject({ why: 'check' })
    expect(suggest(checked, showing('sh', 'a_e'), jan(9))).toMatchObject({ pattern: 'a_e', why: 'learn' })
  })

  it('offers two checks, then something else, then two more at most', () => {
    const six = { ...catalog, patterns: [...catalog.patterns, { id: 'ck' }, { id: 'ch' }] }
    const lit = (record: ReadingRecord, day: number) => suggest(record, six, jan(day))
    // A story the day before, so that none comes in place of checks.
    const two = play([[1, found(...six.patterns.map(({ id }) => id))], [1, story('early')], [2, check('short-a')], [2, check('short-vowels')]])
    expect(lit(two, 2)?.activity).toMatch(/sentence|story/)
    const afterReading = play([[2, sentence('short-a-1')]], two)
    expect(lit(afterReading, 2)).toMatchObject({ pattern: 'sh', why: 'check' })
    const four = play([[2, check('sh')], [2, check('a_e')]], afterReading)
    expect(lit(four, 2)?.activity).toMatch(/sentence|story/)
    expect(lit(four, 3)).toMatchObject({ pattern: 'ck', why: 'check' })

    // Reading first does not count. It has to come after the two checks.
    const readFirst = play([[1, found(...six.patterns.map(({ id }) => id))], [1, story('early')], [2, sentence('short-a-1')], [2, check('short-a')]])
    expect(lit(readFirst, 2)).toMatchObject({ pattern: 'short-vowels', why: 'check' })
    const thenTwo = play([[2, check('short-vowels')]], readFirst)
    expect(lit(thenTwo, 2)?.activity).toMatch(/sentence|story/)
    expect(lit(play([[2, sentence('short-a-2')]], thenTwo), 2)).toMatchObject({ pattern: 'sh', why: 'check' })
  })

  it('puts a story in place of two checks, when there was none the day before', () => {
    const six = { ...catalog, patterns: [...catalog.patterns, { id: 'ck' }, { id: 'ch' }] }
    const lit = (record: ReadingRecord, day: number) => suggest(record, six, jan(day))
    const twoChecks = (day: number, ...ids: string[]): [number, RecordEvent][] => ids.map((id) => [day, check(id)])
    const oneStory = { ...six, stories: six.stories.slice(0, 1) }
    const two = play([[1, found(...six.patterns.map(({ id }) => id))], ...twoChecks(2, 'short-a', 'short-vowels')])
    expect(lit(two, 2)).toEqual({ activity: 'story', story: 'early', why: 'read' })
    // Four checks are still due, but the story took the place of two.
    const thenRead = play([[2, story('early')]], two)
    expect(suggest(thenRead, oneStory, jan(2))).toMatchObject({ activity: 'sentence' })
    // None the day after, so there are four checks again.
    const nextDay = play([...twoChecks(3, 'sh', 'a_e'), [3, sentence('short-a-1')]], thenRead)
    expect(suggest(nextDay, oneStory, jan(3))).toMatchObject({ why: 'check' })
    // A story the child chose takes their place too, also before the checks.
    const chosen = play([[1, found(...six.patterns.map(({ id }) => id))], [2, story('late')], ...twoChecks(2, 'short-a', 'short-vowels'), [2, sentence('short-a-1')]])
    expect(suggest(chosen, oneStory, jan(2))).not.toMatchObject({ why: 'check' })
    // The day after a day with a story keeps its four checks, whatever the child reads, so that a mix still has room.
    const readAgain = play([...twoChecks(3, 'sh', 'a_e'), [3, story('late')]], thenRead)
    expect(suggest(readAgain, oneStory, jan(3))).toMatchObject({ why: 'check' })
    // With every story read, the one read longest ago comes back.
    const allRead = play([[1, found(...six.patterns.map(({ id }) => id))], [1, story('late')], [2, story('early')], ...twoChecks(4, 'short-a', 'short-vowels')])
    expect(lit(allRead, 4)).toEqual({ activity: 'story', story: 'late', why: 'read again' })
    // Only until one is read, and not while something else is asked for.
    expect(isRereadingDue(allRead, six, jan(4))).toBe(true)
    expect(isRereadingDue(play([[4, story('late')]], allRead), six, jan(4))).toBe(false)
    expect(isRereadingDue(allRead, six, jan(5))).toBe(false)
  })

  it('asks for one story again a day, also when nothing else is left', () => {
    const everything = play([
      [1, found(...catalog.patterns.map(({ id }) => id))], [1, story('early')], [1, story('late')],
      ...catalog.sentences.map(({ id }): [number, RecordEvent] => [1, sentence(id)]),
      ...catalog.patterns.map(({ id }): [number, RecordEvent] => [3, check(id)]),
    ])
    expect(next(everything, 4)).toMatchObject({ why: 'read again' })
    expect(next(play([[4, story('early')]], everything), 4)).toMatchObject({ activity: 'pattern', why: 'practice' })
  })

  it('practices a pattern when nothing else is left, and does not slip in a third check that way', () => {
    const sentences = catalog.sentences.map(({ id }): [number, RecordEvent] => [1, sentence(id)])
    const ids = catalog.patterns.map(({ id }) => id)
    const noStories = { ...catalog, stories: [] }
    const checked = play([[1, found(...ids)], ...sentences, [2, check(ids[0]!)], [2, check(ids[1]!)]])
    // Two patterns are left alone the longest, but their checks are due.
    const offered = suggest(checked, noStories, jan(2))!
    expect(offered).toMatchObject({ pattern: ids[0], why: 'practice' })
    expect(opensCheck(checked, ids[2]!, offered, jan(2))).toBe(true)

    // With only those showing, one of them is offered, and its nest opens the lesson.
    const showing = { ...noStories, patterns: catalog.patterns.slice(2) }
    const onlyDue = suggest(checked, showing, jan(2))!
    expect(onlyDue).toMatchObject({ pattern: ids[2], why: 'practice' })
    expect(opensCheck(checked, ids[2]!, onlyDue, jan(2))).toBe(false)
  })

  it('always has something to offer, whatever has been done', () => {
    let record = emptyRecord()
    const reasons = new Set<string>()
    for (let turn = 0; turn < 300; turn += 1) {
      const day = 1 + Math.floor(turn / 12)
      const s = suggest(record, { ...catalog, mixes: true }, jan(day))
      expect(s).toBeDefined()
      reasons.add(`${s!.activity} ${s!.why}`)
      const event =
        s!.activity === 'sentence'
          ? sentence(s!.sentence)
          : s!.activity === 'story'
            ? story(s!.story)
            : s!.activity === 'mix'
              ? mixed(...mixFor(record, { ...catalog, mixes: true }, jan(day))!)
              : s!.why === 'check'
                ? check(s!.pattern)
                : s!.activity === 'letters'
                  ? ({ type: 'letters finished', lesson: 'none' } as const)
                  : finished(s!.pattern)
      record = play([[day, event]], record)
    }
    expect(catalog.patterns.every((p) => record.patterns[p.id]?.knownOn)).toBe(true)
    expect(shelfOf(record)).toEqual(expect.arrayContaining(['early', 'late']))
    expect(reasons).toContain('story read again')
  })
})

describe('what the wood shows', () => {
  it('grows a creature from egg to grown, and a miss never shrinks it', () => {
    const look = (day: number, ...events: [number, RecordEvent][]) => viewPattern(play(events), 'sh', jan(day)).creature
    const lesson = learn(1, 'sh')
    expect(look(1)).toBe('egg')
    expect(look(1, [1, taught('sh')])).toBe('egg')
    expect(look(1, ...lesson)).toBe('baby')
    expect(look(2, ...lesson, [2, check('sh')])).toBe('growing')
    expect(look(8, ...lesson, [2, check('sh')], [4, check('sh')], [8, check('sh')])).toBe('grown')
    expect(look(15, ...lesson, [2, check('sh')], [4, check('sh')], [8, check('sh')], [15, check('sh', 0, 6)])).toBe('grown')
  })

  it('puts one flower on the nest of a grown creature when it is remembered again, and then all three, and a miss takes none', () => {
    const grown: [number, RecordEvent][] = [...learn(1, 'sh'), [2, check('sh')], [4, check('sh')], [8, check('sh')]]
    const flowers = (day: number, ...events: [number, RecordEvent][]) => viewPattern(play([...grown, ...events]), 'sh', jan(day)).flowers
    expect(viewPattern(play(grown.slice(0, -1)), 'sh', jan(4)).flowers).toBe(0)
    expect(flowers(8)).toBe(0)
    // Another check before it is due, and one that is missed, open nothing.
    expect(flowers(9, [9, check('sh')])).toBe(0)
    expect(flowers(15, [15, check('sh', 0, 6)])).toBe(0)
    expect(flowers(15, [15, check('sh')])).toBe(1)
    // Three different sentences stand in for the check, once it is due.
    expect(flowers(15, ...read(15, 'sh').slice(0, 2))).toBe(0)
    expect(flowers(15, ...read(15, 'sh'))).toBe(1)
    expect(flowers(29, [15, check('sh')], [29, check('sh', 0, 6)])).toBe(1)
    expect(flowers(29, [15, check('sh')], [29, check('sh')])).toBe(3)
    expect(flowers(59, [15, check('sh')], [29, check('sh')], [59, check('sh', 0, 6)])).toBe(3)
    expect(flowers(59, [15, check('sh')], [29, check('sh')], [59, check('sh')])).toBe(3)
  })

  it('hatches a pattern from the starting check at its first passed check', () => {
    const record = play([[1, found('sh')]])
    expect(viewPattern(record, 'sh', jan(2))).toMatchObject({ state: 'met', creature: 'egg', checkDue: true })
    expect(viewPattern(play([[2, check('sh')]], record), 'sh', jan(2)).creature).toBe('growing')
  })
})

it('changes the words of a check after a pass and after a miss', () => {
  const lesson = learn(1, 'sh')
  expect(checkRound(play(lesson), 'sh')).toBe(0)
  expect(checkRound(play([...lesson, [2, check('sh', 0, 6)]]), 'sh')).toBe(1)
  expect(checkRound(play([...lesson, [2, check('sh')]]), 'sh')).toBe(1)
})

it('asks a missed check again with new words, and goes on to others after that', () => {
  const lesson = learn(1, 'sh')
  const twice = play([...lesson, [2, check('sh', 0, 6)], [2, finished('sh')], [3, check('sh')]])
  expect(checkRound(twice, 'sh')).toBe(2)
})

it('asks for sentences of the newest pattern only, before a story', () => {
  const record = play([[1, found('short-a', 'short-vowels')], ...read(1, 'short-vowels')])
  expect(next(record, 1)).toMatchObject({ activity: 'story', story: 'early' })
})

it('keeps a place in a pattern for the day, until it is finished', () => {
  const paused = play([[1, taught('sh')], [1, { type: 'pattern paused', pattern: 'sh', stepsDone: 3, misses: { pair: 2, chain: 0 } }]])
  expect(placeIn(paused, 'sh', jan(1))).toMatchObject({ stepsDone: 3, misses: { pair: 2, chain: 0 } })
  expect(placeIn(paused, 'sh', jan(2))).toBeUndefined()
  expect(placeIn(play([[1, finished('sh')]], paused), 'sh', jan(1))).toBeUndefined()
})

it('keeps what the starting check has found before it is over', () => {
  const record = play([[1, { type: 'starting check found', found: ['short-a'] }]])
  expect(record.patterns['short-a']).toMatchObject({ metBy: 'starting check' })
  expect(record.startingCheckOn).toBeUndefined()
})

describe('being ready', () => {
  it('needs every pattern met, and lists tricky words still to teach', () => {
    const record = play([...learn(1, 'short-a'), [1, { type: 'tricky word taught', word: 'the' }]])
    expect(readinessOf(record, catalog.stories[0]!)).toEqual({
      ready: false,
      patternsNotMet: ['short-vowels'],
      trickyWordsToTeach: ['said'],
    })
    expect(readinessOf(play(learn(1, 'short-vowels'), record), catalog.stories[0]!).ready).toBe(true)
  })
})

it('warms up with patterns that want practice, then those left alone the longest', () => {
  const record = play([
    ...learn(1, 'short-a'),
    ...learn(2, 'short-vowels'),
    ...learn(3, 'sh'),
    [4, check('sh', 0, 6)],
  ])
  expect(warmUpFor(record, catalog, 'a_e')).toEqual(['sh', 'short-a'])
  expect(warmUpFor(emptyRecord(), catalog, 'short-a')).toEqual([])
})

describe('a book in chapters', () => {
  const chapters = [1, 2, 3].map((n) => ({ id: `long-${n}`, book: 'long', patterns: ['short-a'], trickyWords: [] }))
  const withBook = { ...catalog, stories: [{ id: 'early', patterns: ['short-a'], trickyWords: [] }, ...chapters] }
  const toRead = (...finished: string[]) => storiesToRead({ ...play([[1, found('short-a')]]), stories: Object.fromEntries(finished.map((id) => [id, { finishedOn: jan(1), lastReadOn: jan(1) }])) }, withBook, jan(2))

  it('offers one chapter at a time, after the stories until it is begun and then before them', () => {
    expect(toRead()).toEqual(['early', 'long-1'])
    expect(toRead('long-1')).toEqual(['long-2', 'early'])
    expect(toRead('long-1', 'long-2', 'long-3')).toEqual(['early'])
  })

  it('counts a chapter left partway as begun, and goes on there', () => {
    const left = (...ids: string[]) => ({ ...play([[1, found('short-a')]]), bookmarks: Object.fromEntries(ids.map((id) => [id, { page: 2 }])) })
    expect(storiesToRead(left('long-1'), withBook, jan(2))).toEqual(['long-1', 'early'])
    expect(storiesToRead(left('long-3'), withBook, jan(2))).toEqual(['long-3', 'early'])
  })

  it('keeps offering a chapter the child can read after a look into one that is too hard', () => {
    const hard = { ...withBook, stories: withBook.stories.map((s) => (s.id === 'long-3' ? { ...s, patterns: ['sh'] } : s)) }
    const record = { ...play([[1, found('short-a')]]), bookmarks: { 'long-3': { page: 0 } } }
    expect(storiesToRead(record, hard, jan(2))).toEqual(['long-1', 'early'])
  })

  it('is pointed at once a day, and then the next lesson is', () => {
    const read = (on: string, ...ids: string[]) => ({ ...play([[2, found('short-a')]]), stories: Object.fromEntries(ids.map((id) => [id, { finishedOn: on, lastReadOn: on }])) })
    const noSentences = { ...withBook, sentences: [] }
    const next = (record: ReadingRecord) => suggest(record, noSentences, jan(2))
    expect(next(read(jan(1), 'early', 'long-1'))).toMatchObject({ activity: 'story', story: 'long-2' })
    expect(next(read(jan(2), 'early', 'long-1'))).toEqual({ activity: 'pattern', pattern: 'short-vowels', why: 'learn' })
    // Nor another story, when one is still unread. A story that is not a chapter does not hold the book back.
    expect(next(read(jan(2), 'long-1'))).toMatchObject({ activity: 'pattern', why: 'learn' })
    expect(next(read(jan(2), 'early'))).toMatchObject({ activity: 'story', story: 'long-1' })
    // With nothing else to do, the next chapter is better than no arrow.
    expect(suggest(read(jan(2), 'early', 'long-1'), { ...noSentences, patterns: [] }, jan(2))).toMatchObject({ activity: 'story', story: 'long-2' })
    // The child can still choose the next one: the treehouse has it ready.
    expect(storiesToRead(read(jan(2), 'early', 'long-1'), withBook, jan(2))).toEqual(['long-2'])
  })

  it('goes back for a chapter that was skipped', () => {
    expect(toRead('long-2')).toEqual(['long-1', 'early'])
  })
})
