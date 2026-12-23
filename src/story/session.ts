import { wordsIn, type Story } from './story'

/**
 * One reading of one story: the invitation, the pages without pictures, the questions, then the pages with pictures.
 * A session is plain data, so it can be saved after every step and picked up again.
 */
export interface StorySession {
  storyId: string
  stage: 'invitation' | 'reading' | 'questions' | 'pictures' | 'done'
  readingTo: 'someone' | 'nobody' | null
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
  /** True when this question could not be played aloud. */
  unheard: boolean
  lookingBack: boolean
  answers: Answer[]
  /** How the reading went, from whoever listened. Do not assume that is always a person. */
  mark: ReadingMark | null
}

export interface Answer {
  /** The first pick is the one that counts. */
  right: boolean
  /** False when the child could not hear the question. */
  scored: boolean
}

export type ReadingMark = 'smooth' | 'some-help' | 'lots-of-help'

export type StoryEvent =
  | { type: 'begin'; readingTo: 'someone' | 'nobody' }
  | { type: 'turn'; by: 1 | -1 }
  | { type: 'sound-out'; word: string }
  | { type: 'unheard' }
  | { type: 'pick'; picture: string }
  | { type: 'look-back'; open: boolean }
  | { type: 'next-question' }
  | { type: 'mark'; mark: ReadingMark }

/** What a finished reading says about the child, for the reading record. */
export interface StoryResult {
  storyId: string
  readingTo: 'someone' | 'nobody'
  helped: string[]
  /** Words on the pages that the child read without sounding them out. */
  unhelped: string[]
  answers: Answer[]
  mark: ReadingMark | null
}

const MISSES_BEFORE_ANSWER = 2

export function newSession(story: Story, random: () => number = Math.random): StorySession {
  return {
    storyId: story.id,
    stage: 'invitation',
    readingTo: null,
    page: 0,
    helped: [],
    question: 0,
    choices: story.questions.map((question) => shuffled([question.answer, ...question.wrong], random)),
    misses: [],
    settled: false,
    unheard: false,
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
      return { ...session, stage: 'reading', readingTo: event.readingTo }

    case 'turn':
      return turn(story, session, event.by)

    case 'sound-out':
      if (session.stage !== 'reading' || session.helped.includes(event.word)) return session
      return { ...session, helped: [...session.helped, event.word] }

    case 'unheard':
      // Too late once the child has answered: that first answer already counted.
      if (session.stage !== 'questions' || session.answers.length > session.question) return session
      return { ...session, unheard: true }

    case 'pick':
      return pick(story, session, event.picture)

    case 'look-back':
      if (session.stage !== 'questions') return session
      return { ...session, lookingBack: event.open }

    case 'next-question': {
      if (session.stage !== 'questions' || !session.settled) return session
      const fresh = { ...session, misses: [], settled: false, unheard: false, lookingBack: false }
      return session.question + 1 < story.questions.length
        ? { ...fresh, question: session.question + 1 }
        : { ...fresh, stage: 'pictures', page: 0 }
    }

    case 'mark':
      if (session.stage !== 'done') return session
      return { ...session, mark: event.mark }
  }
}

/** The result of a finished reading, or null while the child is still in the story. */
export function resultOf(story: Story, session: StorySession): StoryResult | null {
  if (session.stage !== 'done' || session.readingTo === null) return null
  return {
    storyId: session.storyId,
    readingTo: session.readingTo,
    helped: session.helped,
    unhelped: wordsIn(story).filter((word) => !session.helped.includes(word)),
    answers: session.answers,
    mark: session.mark,
  }
}

function turn(story: Story, session: StorySession, by: 1 | -1): StorySession {
  if (session.stage !== 'reading' && session.stage !== 'pictures') return session
  const page = session.page + by
  if (page < 0) return session
  if (page < story.pages.length) return { ...session, page }
  return session.stage === 'reading' ? { ...session, stage: 'questions', question: 0 } : { ...session, stage: 'done' }
}

function pick(story: Story, session: StorySession, picture: string): StorySession {
  if (session.stage !== 'questions' || session.settled || session.misses.includes(picture)) return session
  const right = picture === story.questions[session.question].answer
  const firstPick = session.answers.length === session.question
  const answers = firstPick ? [...session.answers, { right, scored: !session.unheard }] : session.answers
  if (right) return { ...session, answers, settled: true }
  const misses = [...session.misses, picture]
  return { ...session, answers, misses, settled: misses.length >= MISSES_BEFORE_ANSWER }
}

function shuffled<T>(items: T[], random: () => number): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
