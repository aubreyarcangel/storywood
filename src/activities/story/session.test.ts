import { describe, expect, it } from 'vitest'
import { allChapterBooks, chaptersOf } from '../../content/chapter-books'
import { allStories } from '../../content/stories'
import { advance, answersOf, newSession, questionsOf, resumed, type StoryEvent, type StorySession } from './session'

const story = allStories.find((s) => s.id === 'the-cake')!

const after = (events: StoryEvent[], from: StorySession = newSession(story, story.trickyWords)) =>
  events.reduce((session, event) => advance(story, session, event), from)

const forward: StoryEvent = { type: 'turn', by: 1 }
const back: StoryEvent = { type: 'turn', by: -1 }
const pick = (choice: string): StoryEvent => ({ type: 'pick', choice })
const next: StoryEvent = { type: 'next-question' }
const readAll: StoryEvent[] = [{ type: 'begin', readingTo: 'nobody' }, ...story.pages.map(() => forward)]
const heard: StoryEvent = { type: 'heard' }
const answerAll = story.questions.flatMap((q) => [heard, pick(q.answer), next])
const lookAll = story.pages.map(() => forward)

describe('reading a story', () => {
  it('goes invitation, reading, questions, pictures, done', () => {
    expect(newSession(story, story.trickyWords).stage).toBe('invitation')
    expect(after(readAll.slice(0, 1)).stage).toBe('reading')
    expect(after(readAll).stage).toBe('questions')
    expect(after([...readAll, ...answerAll]).stage).toBe('pictures')
    expect(after([...readAll, ...answerAll, ...lookAll]).stage).toBe('done')
  })

  it('goes straight to reading when more than three new words are skipped', () => {
    const many = ['said', 'was', 'they', 'who']
    const begun: StorySession = { ...newSession(story, []), stage: 'tricky-words', toTeach: many }
    const few: StorySession = { ...begun, toTeach: many.slice(1) }
    expect(after([{ type: 'skip-words' }], few)).toBe(few)
    expect(after([{ type: 'skip-words' }], begun)).toMatchObject({ stage: 'reading', toTeach: [], page: 0 })
    const invited: StorySession = { ...begun, stage: 'invitation' }
    expect(after([{ type: 'skip-words' }], invited)).toBe(invited)
  })

  it('teaches the tricky words the child has not been taught, one at a time, before reading', () => {
    const fresh = newSession(story, story.trickyWords.slice(2))
    expect(fresh.toTeach).toEqual(story.trickyWords.slice(0, 2))
    const one = after([readAll[0]!, { type: 'word-taught' }], fresh)
    expect(one.stage).toBe('tricky-words')
    expect(after([{ type: 'word-taught' }], one).stage).toBe('reading')
  })

  it('turns back, but not past the first page', () => {
    const reading = after(readAll.slice(0, 1))
    expect(after([forward, back], reading).page).toBe(0)
    expect(after([back], reading)).toBe(reading)
  })

  it('lists each word sounded out once, and only while reading', () => {
    const help: StoryEvent = { type: 'sound-out', word: 'cake' }
    const read = after([readAll[0]!, help, help, ...readAll.slice(1), { type: 'sound-out', word: 'pig' }])
    expect(read.helped).toEqual(['cake'])
  })
})

describe('the questions', () => {
  const asking = after([...readAll, heard])

  it('counts the first pick only', () => {
    const answered = after([pick('hen'), pick('pig')], asking)
    expect(answered.answers).toEqual([{ right: false, scored: true }])
    expect(answered.settled).toBe(true)
  })

  it('shows the answer after two misses', () => {
    expect(after([pick('hen')], asking).settled).toBe(false)
    expect(after([pick('hen'), pick('fox')], asking).settled).toBe(true)
  })

  it('takes no more than one miss from tapping the same wrong picture twice', () => {
    expect(after([pick('hen'), pick('hen')], asking).settled).toBe(false)
  })

  it('does not score a question answered before it was heard', () => {
    const answered = after([...readAll, pick('pig'), next, heard, pick('dish')])
    expect(answered.answers).toEqual([
      { right: true, scored: false },
      { right: true, scored: true },
    ])
  })

  it('will not move on before the question is settled', () => {
    expect(after([next], asking)).toBe(asking)
  })
})

describe('what the reading record hears', () => {
  it('is one answer for each question', () => {
    const done = after([...readAll, heard, pick('hen'), pick('pig'), next, pick('dish'), next, heard, pick('hen'), next])
    expect(answersOf(done)).toEqual(['missed', 'unheard', 'right'])
  })
})

describe('a story that also asks why', () => {
  const boat = allStories.find(({ id }) => id === 'the-colorful-boat')!
  const why = boat.why!
  const go = (events: StoryEvent[], from = newSession(boat, boat.trickyWords)) => events.reduce((session, event) => advance(boat, session, event), from)
  const asked = go([{ type: 'begin', readingTo: 'nobody' }, ...boat.pages.map(() => forward), ...boat.questions.flatMap((q) => [heard, pick(q.answer), next])])
  const close: StoryEvent = { type: 'look-back', open: false }

  it('asks why after the pictures, then for the clue, then shows the pages', () => {
    expect(asked.stage).toBe('questions')
    expect(asked.choices[2]).toHaveLength(3)
    const clue = go([heard, pick(why.answer), next], asked)
    expect(clue).toMatchObject({ stage: 'questions', question: 3 })
    const done = go([heard, pick(why.clue.line), next], clue)
    expect(done.stage).toBe('pictures')
    expect(done.missedWhy).toBeFalsy()
  })

  it('opens the page with the clue after a first miss, and shows the answer after a second', () => {
    const once = go([heard, pick(why.wrong[0]!)], asked)
    expect(once).toMatchObject({ lookingBack: true, settled: false, missedWhy: true })
    const twice = go([close, pick(why.wrong[1]!)], once)
    expect(twice).toMatchObject({ lookingBack: false, settled: true })
    // Kept for after the clue, which it would give away.
    expect(go([next], twice)).toMatchObject({ question: 3, missedWhy: true, misses: [], lookingBack: false })
  })

  it('tells the reading record nothing about why or the clue', () => {
    const missed = go([heard, pick(why.wrong[0]!), close, pick(why.answer), next, heard, pick(why.clue.wrong[0]!), close, pick(why.clue.line), next], asked)
    expect(missed.stage).toBe('pictures')
    expect(answersOf(missed)).toEqual(['right', 'right'])
  })
})

describe('a story that also asks what a word means', () => {
  const photo = allStories.find(({ id }) => id === 'the-big-elephant-photo')!
  const meaning = photo.meaning!
  const go = (events: StoryEvent[], from = newSession(photo, photo.trickyWords)) => events.reduce((session, event) => advance(photo, session, event), from)
  const asked = go([{ type: 'begin', readingTo: 'nobody' }, ...photo.pages.map(() => forward), ...photo.questions.flatMap((q) => [heard, pick(q.answer), next])])
  const close: StoryEvent = { type: 'look-back', open: false }

  it('asks it last, and opens its page after a first miss only', () => {
    expect(asked).toMatchObject({ stage: 'questions', question: 2 })
    const once = go([heard, pick(meaning.wrong[0]!)], asked)
    expect(once).toMatchObject({ lookingBack: true, settled: false })
    expect(go([close, pick(meaning.wrong[1]!)], once)).toMatchObject({ lookingBack: false, settled: true })
  })

  it('tells the reading record nothing about it', () => {
    const missed = go([heard, pick(meaning.wrong[0]!), close, pick(meaning.answer), next], asked)
    expect(missed.stage).toBe('pictures')
    expect(answersOf(missed)).toEqual(['right', 'right'])
  })

  it('starts again when the question has changed', () => {
    expect(resumed(photo, asked)).not.toBeNull()
    expect(resumed({ ...photo, meaning: { ...meaning, answer: 'A branch.' } }, asked)).toBeNull()
  })
})

describe('picking a reading up again', () => {
  it('works from any step', () => {
    let session = newSession(story, story.trickyWords)
    for (const event of [...readAll, ...answerAll, ...lookAll]) {
      session = resumed(story, JSON.parse(JSON.stringify(advance(story, session, event))))!
    }
    expect(session.stage).toBe('done')
  })

  it('starts again when the story has changed, or the saved reading is not one', () => {
    const saved = after(readAll)
    expect(resumed({ ...story, pages: story.pages.slice(1) }, saved)).toBeNull()
    expect(resumed({ ...story, trickyWords: story.trickyWords.slice(1) }, saved)).toBeNull()
    expect(resumed({ ...story, pages: [story.pages[1]!, story.pages[0]!, ...story.pages.slice(2)] }, saved)).toBeNull()
    for (const junk of [undefined, null, 'x', {}]) expect(resumed(story, junk)).toBeNull()
  })
})

describe('a chapter', () => {
  const chapter = chaptersOf(allChapterBooks[0]!)[0]!
  const on = (events: StoryEvent[], from: StorySession = newSession(chapter, chapter.trickyWords)) => events.reduce((session, event) => advance(chapter, session, event), from)
  const begin: StoryEvent = { type: 'begin', readingTo: 'nobody' }
  const readFrom = (page: number): StoryEvent => ({ type: 'read-from', page })
  const answer = questionsOf(chapter).flatMap((question) => [heard, pick(question.answer), next])

  it('can go two pages at a time, and its questions come after the last page', () => {
    expect(on([begin, readFrom(3)])).toMatchObject({ stage: 'reading', page: 3 })
    expect(on([begin, readFrom(3), readFrom(1)]).page).toBe(1)
    expect(on([begin, readFrom(-1)]).page).toBe(0)
    expect(on([begin, readFrom(chapter.pages.length)]).stage).toBe('questions')
    expect(on([readFrom(2)]).stage).toBe('invitation')
  })

  it('asks two questions with pictures and one in words, then shows its own pictures', () => {
    expect(questionsOf(chapter).map(({ kind }) => kind)).toEqual(['pictures', 'pictures', 'words'])
    const looking = on([begin, readFrom(chapter.pages.length), ...answer])
    expect(looking).toMatchObject({ stage: 'pictures', page: 0 })
    expect(on(chapter.chapter.pictures.map(() => forward), looking).stage).toBe('done')
  })

  it('tells the reading record nothing about the question in words, and shows its answer after two misses', () => {
    const asking = on([begin, readFrom(chapter.pages.length), ...answer.slice(0, 6), heard])
    const { wrong } = questionsOf(chapter)[2]!
    const missed = on([pick(wrong[0]!), pick(wrong[1]!)], asking)
    expect(missed).toMatchObject({ settled: true, lookingBack: false })
    expect(answersOf(missed)).toEqual(['right', 'right'])
  })

  it('starts again when its question in words has changed', () => {
    const saved = on([begin, readFrom(2)])
    expect(resumed(chapter, saved)).toEqual(saved)
    const changed = { ...chapter, chapter: { ...chapter.chapter, inWords: { ...chapter.chapter.inWords, ask: 'Why?' } } }
    expect(resumed(changed, saved)).toBeNull()
  })
})
