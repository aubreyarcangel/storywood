import { describe, expect, it } from 'vitest'
import { everyStory } from './library'
import { advance, newSession, resultOf, type StoryEvent, type StorySession } from './session'

const story = everyStory.find((s) => s.id === 'the-cake')!

const after = (events: StoryEvent[], from: StorySession = newSession(story)) =>
  events.reduce((session, event) => advance(story, session, event), from)

const forward: StoryEvent = { type: 'turn', by: 1 }
const back: StoryEvent = { type: 'turn', by: -1 }
const pick = (picture: string): StoryEvent => ({ type: 'pick', picture })
const next: StoryEvent = { type: 'next-question' }
const readAll: StoryEvent[] = [{ type: 'begin', readingTo: 'nobody' }, ...story.pages.map(() => forward)]
const answerAll = story.questions.flatMap((q) => [pick(q.answer), next])
const lookAll = story.pages.map(() => forward)

describe('reading a story', () => {
  it('goes invitation, reading, questions, pictures, done', () => {
    expect(newSession(story).stage).toBe('invitation')
    expect(after(readAll.slice(0, 1)).stage).toBe('reading')
    expect(after(readAll).stage).toBe('questions')
    expect(after([...readAll, ...answerAll]).stage).toBe('pictures')
    expect(after([...readAll, ...answerAll, ...lookAll]).stage).toBe('done')
  })

  it('turns back, but not past the first page', () => {
    const reading = after(readAll.slice(0, 1))
    expect(after([forward, back], reading).page).toBe(0)
    expect(after([back], reading)).toBe(reading)
  })

  it('lists each word sounded out once, and only while reading', () => {
    const help: StoryEvent = { type: 'sound-out', word: 'cake' }
    const read = after([readAll[0], help, help, ...readAll.slice(1), { type: 'sound-out', word: 'pig' }])
    expect(read.helped).toEqual(['cake'])
  })
})

describe('the questions', () => {
  const asking = after(readAll)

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

  it('does not score a question the child could not hear', () => {
    const answered = after([{ type: 'unheard' }, pick('pig'), next, pick('dish')], asking)
    expect(answered.answers).toEqual([
      { right: true, scored: false },
      { right: true, scored: true },
    ])
  })

  it('will not move on before the question is settled', () => {
    expect(after([next], asking)).toBe(asking)
  })
})

describe('the result', () => {
  it('is empty until the reading is done', () => {
    expect(resultOf(story, after(readAll))).toBeNull()
  })

  it('says which words needed help, how the questions went and what the listener thought', () => {
    const done = after([
      { type: 'begin', readingTo: 'someone' },
      { type: 'sound-out', word: 'cake' },
      ...readAll.slice(1),
      ...answerAll,
      ...lookAll,
      { type: 'mark', mark: 'smooth' },
    ])
    const result = resultOf(story, done)!
    expect(result.helped).toEqual(['cake'])
    expect(result.unhelped).toContain('pig')
    expect(result.unhelped).not.toContain('cake')
    expect(result.answers.every((a) => a.right && a.scored)).toBe(true)
    expect(result.mark).toBe('smooth')
  })

  it('survives being saved and loaded at any step', () => {
    let session = newSession(story)
    for (const event of [...readAll, ...answerAll, ...lookAll]) {
      session = JSON.parse(JSON.stringify(advance(story, session, event)))
    }
    expect(resultOf(story, session)).not.toBeNull()
  })
})
