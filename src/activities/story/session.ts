import { lines } from '../../content/stories'
import type { Story } from '../../content/story'
import type { Answer, ReadingMark } from '../../record'
import { shuffle } from '../shuffle'

/**
 * One reading of one story: the invitation, any new tricky words, the pages without pictures, the questions
 * with *why* and its clue, or what a word means, last, then the pages with pictures.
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
  /** Which of `questionsOf` is asked. */
  question: number
  /** The answers to choose from for each question, in the order shown. */
  choices: string[][]
  /** Wrong answers picked so far for this question. */
  misses: string[]
  /** True once this question has its answer showing. */
  settled: boolean
  /** True once the child has heard this question to the end. */
  heard: boolean
  lookingBack: boolean
  /** True once *why* or its clue was missed, so the child hears how the clue leads to the answer. */
  missedWhy?: boolean
  /** For the questions with pictures only. */
  answers: Pick[]
  /** For a chapter: true when the child had read it before. */
  again?: boolean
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
  /** For a chapter, where a screen can hold two pages. Past the last one, the reading is done. */
  | { type: 'read-from'; page: number }
  | { type: 'sound-out'; word: string }
  | { type: 'word-taught' }
  /** Goes straight to reading. The words left count as not taught, so the next story that has them offers them again. */
  | { type: 'skip-words' }
  | { type: 'heard' }
  | { type: 'pick'; choice: string }
  | { type: 'look-back'; open: boolean }
  | { type: 'next-question' }
  | { type: 'mark'; mark: ReadingMark }

const MISSES_BEFORE_ANSWER = 2
/** A few new words are soon done, and learning them first helps, so there is no way past the last of them. */
const MOST_WORDS_WITHOUT_SKIP = 3

/** Whether so many new words are left that the child may go straight to the story. */
export const hasWordsToSkip = ({ toTeach }: StorySession): boolean => toTeach.length > MOST_WORDS_WITHOUT_SKIP

/** One question on the screen. */
export interface Asked {
  /** One in words ends a chapter, and is asked as one with pictures is. */
  kind: 'pictures' | 'words' | 'why' | 'clue' | 'meaning'
  ask: string
  answer: string
  wrong: readonly string[]
  /** The page with the clue, counting from 1. It opens by itself after a first miss. */
  page?: number
  /** How the clue leads to the answer. Said once the question is settled: after *why*, only to a child who missed. */
  because?: string
}

/** Every question of a story, in the order asked. */
export const questionsOf = ({ questions, why, meaning, chapter }: Story): Asked[] => [
  ...questions.map((question) => ({ kind: 'pictures' as const, ...question })),
  ...(why
    ? [
        { kind: 'why' as const, ask: why.ask, answer: why.answer, wrong: why.wrong, page: why.clue.page },
        { kind: 'clue' as const, ask: lines.howDoYouKnow, answer: why.clue.line, wrong: why.clue.wrong, page: why.clue.page, because: why.because },
      ]
    : []),
  ...(meaning ? [{ kind: 'meaning' as const, ask: meaning.ask, answer: meaning.answer, wrong: meaning.wrong, page: meaning.page, because: meaning.because }] : []),
  ...(chapter ? [{ kind: 'words' as const, ...chapter.inWords }] : []),
]

/** How many pages there are to turn with the pictures. A chapter has fewer pictures than pages to read. */
export const picturePages = ({ pages, chapter }: Story): number => chapter?.pictures.length ?? pages.length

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
    choices: questionsOf(story).map((question) => shuffle([question.answer, ...question.wrong], random)),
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

    case 'skip-words':
      return session.stage === 'tricky-words' && hasWordsToSkip(session) ? { ...session, toTeach: [], stage: 'reading' } : session

    case 'turn':
      return turn(story, session, event.by)

    case 'read-from': {
      if (session.stage !== 'reading' || event.page < 0) return session
      return event.page < story.pages.length ? { ...session, page: event.page } : { ...session, stage: 'questions', question: 0 }
    }

    case 'sound-out':
      if (session.stage !== 'reading' || session.helped.includes(event.word)) return session
      return { ...session, helped: [...session.helped, event.word] }

    case 'heard':
      if (session.stage !== 'questions' || session.heard) return session
      return { ...session, heard: true }

    case 'pick':
      return pick(story, session, event.choice)

    case 'look-back':
      if (session.stage !== 'questions') return session
      return { ...session, lookingBack: event.open }

    case 'next-question': {
      if (session.stage !== 'questions' || !session.settled) return session
      const fresh = { ...session, misses: [], settled: false, heard: false, lookingBack: false }
      return session.question + 1 < questionsOf(story).length
        ? { ...fresh, question: session.question + 1 }
        : { ...fresh, stage: 'pictures', page: 0 }
    }

    case 'mark':
      if (session.stage !== 'done') return session
      return { ...session, mark: event.mark }
  }
}

/** What each question with pictures showed, for the reading record. A missed *why* or meaning is no sign of trouble with a pattern, so it is left out. */
export const answersOf = (session: StorySession): Answer[] =>
  session.answers.map(({ right, scored }) => (!scored ? 'unheard' : right ? 'right' : 'missed'))

/** A saved session, if it still fits the story. A story that has changed since starts again. */
export function resumed(story: Story, saved: unknown): StorySession | null {
  const session = saved as Partial<StorySession> | null | undefined
  if (typeof session !== 'object' || session === null || session.storyId !== story.id) return null
  if (session.shape !== shapeOf(story)) return null
  return session as StorySession
}

/** Changes whenever the story's words, tricky words or questions do, so a child never meets a new tricky word untaught, unless they skipped the cards. e2e/bookmarks.ts writes one too. */
const shapeOf = (story: Story): string => JSON.stringify([story.pages.map(({ text }) => text), story.trickyWords, story.questions, ...(story.why ? [story.why] : []), ...(story.meaning ? [story.meaning] : []), ...(story.chapter ? [story.chapter.inWords] : [])])

function turn(story: Story, session: StorySession, by: 1 | -1): StorySession {
  if (session.stage !== 'reading' && session.stage !== 'pictures') return session
  const page = session.page + by
  if (page < 0) return session
  if (page < (session.stage === 'reading' ? story.pages.length : picturePages(story))) return { ...session, page }
  return session.stage === 'reading' ? { ...session, stage: 'questions', question: 0 } : { ...session, stage: 'done' }
}

function pick(story: Story, session: StorySession, choice: string): StorySession {
  if (session.stage !== 'questions' || session.settled || session.lookingBack || session.misses.includes(choice)) return session
  const { kind, answer } = questionsOf(story)[session.question]!
  const right = choice === answer
  const firstPick = kind === 'pictures' && session.answers.length === session.question
  const answers = firstPick ? [...session.answers, { right, scored: session.heard }] : session.answers
  if (right) return { ...session, answers, settled: true }
  const misses = [...session.misses, choice]
  const settled = misses.length >= MISSES_BEFORE_ANSWER
  if (kind === 'pictures' || kind === 'words') return { ...session, answers, misses, settled }
  // The page with the clue opens by itself, because the child has to find something there.
  return { ...session, misses, settled, ...(kind !== 'meaning' && { missedWhy: true }), lookingBack: !settled }
}
