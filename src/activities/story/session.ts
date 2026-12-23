import type { Story } from '../../content/story'
import type { Answer, ReadingMark } from '../../record'

/**
 * One reading of one story: the invitation, any new tricky words, the pages without pictures, the questions,
 * then the pages with pictures.
 * A session is plain data, so it can be saved after every step and picked up again.
 */
export interface StorySession {
  storyId: string
  /** Which version of the story this reading is of. */
  shape: string
  stage: 'invitation' | 'tricky-words' | 'reading' | 'questions' | 'pictures' | 'done'
  readingTo: 'someone' | 'nobody' | null
  /** Tricky words still to teach before reading. */
  toTeach: string[]
  page: number
  /** Words sounded out while reading, each listed once. */
  helped: string[]
  question: number
  /** The pictures for each question, in the order shown. */
  choices: string[][]
  /** Wrong pictures picked so far for this question. */
  misses: string[]
  /** True once this question has its answer showing. */
  settled: boolean
  /** True once the child has heard this question to the end. */
  heard: boolean
  lookingBack: boolean
  answers: Pick[]
  /** How the reading went, from whoever listened. Do not assume that is always a person. */
  mark: ReadingMark | null
}

export interface Pick {
  /** The first pick is the one that counts. */
  right: boolean
  /** False when the child had not heard the question. */
  scored: boolean
}

export type StoryEvent =
  | { type: 'begin'; readingTo: 'someone' | 'nobody' }
  | { type: 'turn'; by: 1 | -1 }
  | { type: 'sound-out'; word: string }
  | { type: 'word-taught' }
  | { type: 'heard' }
  | { type: 'pick'; picture: string }
  | { type: 'look-back'; open: boolean }
  | { type: 'next-question' }
  | { type: 'mark'; mark: ReadingMark }

const MISSES_BEFORE_ANSWER = 2

export function newSession(story: Story, taught: readonly string[], random: () => number = Math.random): StorySession {
  return {
    storyId: story.id,
    shape: shapeOf(story),
    stage: 'invitation',
    readingTo: null,
    toTeach: story.trickyWords.filter((word) => !taught.includes(word)),
    page: 0,
    helped: [],
    question: 0,
    choices: story.questions.map((question) => shuffled([question.answer, ...question.wrong], random)),
    misses: [],
    settled: false,
    heard: false,
    lookingBack: false,
    answers: [],
    mark: null,
  }
}

/** The session after an event. An event that makes no sense now leaves the session as it was. */
export function advance(story: Story, session: StorySession, event: StoryEvent): StorySession {
  switch (event.type) {
    case 'begin':
      if (session.stage !== 'invitation') return session
      return { ...session, stage: session.toTeach.length > 0 ? 'tricky-words' : 'reading', readingTo: event.readingTo }

    case 'word-taught': {
      if (session.stage !== 'tricky-words') return session
      const toTeach = session.toTeach.slice(1)
      return { ...session, toTeach, stage: toTeach.length > 0 ? 'tricky-words' : 'reading' }
    }

    case 'turn':
      return turn(story, session, event.by)

    case 'sound-out':
      if (session.stage !== 'reading' || session.helped.includes(event.word)) return session
      return { ...session, helped: [...session.helped, event.word] }

    case 'heard':
      if (session.stage !== 'questions' || session.heard) return session
      return { ...session, heard: true }

    case 'pick':
      return pick(story, session, event.picture)

    case 'look-back':
      if (session.stage !== 'questions') return session
      return { ...session, lookingBack: event.open }

    case 'next-question': {
      if (session.stage !== 'questions' || !session.settled) return session
      const fresh = { ...session, misses: [], settled: false, heard: false, lookingBack: false }
      return session.question + 1 < story.questions.length
        ? { ...fresh, question: session.question + 1 }
        : { ...fresh, stage: 'pictures', page: 0 }
    }

    case 'mark':
      if (session.stage !== 'done') return session
      return { ...session, mark: event.mark }
  }
}

/** What each question showed, for the reading record. */
export const answersOf = (session: StorySession): Answer[] =>
  session.answers.map(({ right, scored }) => (!scored ? 'unheard' : right ? 'right' : 'missed'))

/** A saved session, if it still fits the story. A story that has changed since starts again. */
export function resumed(story: Story, saved: unknown): StorySession | null {
  const session = saved as Partial<StorySession> | null | undefined
  if (typeof session !== 'object' || session === null || session.storyId !== story.id) return null
  if (session.shape !== shapeOf(story)) return null
  return session as StorySession
}

/** Changes whenever the story's pages or questions do. */
const shapeOf = (story: Story): string => JSON.stringify([story.pages.length, story.questions])

function turn(story: Story, session: StorySession, by: 1 | -1): StorySession {
  if (session.stage !== 'reading' && session.stage !== 'pictures') return session
  const page = session.page + by
  if (page < 0) return session
  if (page < story.pages.length) return { ...session, page }
  return session.stage === 'reading' ? { ...session, stage: 'questions', question: 0 } : { ...session, stage: 'done' }
}

function pick(story: Story, session: StorySession, picture: string): StorySession {
  if (session.stage !== 'questions' || session.settled || session.misses.includes(picture)) return session
  const right = picture === story.questions[session.question]!.answer
  const firstPick = session.answers.length === session.question
  const answers = firstPick ? [...session.answers, { right, scored: session.heard }] : session.answers
  if (right) return { ...session, answers, settled: true }
  const misses = [...session.misses, picture]
  return { ...session, answers, misses, settled: misses.length >= MISSES_BEFORE_ANSWER }
}

function shuffled<T>(items: T[], random: () => number): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j]!, copy[i]!]
  }
  return copy
}
