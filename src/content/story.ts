import { GRADES, type Approval, type Grade, type Pattern, type PatternId, type StoryId } from './types'

/** A story as it is written in content/stories/. */
export interface Story {
  id: StoryId
  title: string
  approval: Approval
  /** Set until every picture is made. The live site leaves the story out. */
  waitsFor?: 'pictures'
  /** Where the words came from. For people, never shown. */
  source: string
  /** Only in a true book, where every fact has its source: what the child is told before reading it. A story has none. */
  trueLine?: string
  /** Every pattern a child must have met for the story to be ready. */
  patterns: PatternId[]
  /** For a story made for the lessons before one that mixes them: that later lesson (`StoryEntry` in `src/record/catalog.ts`). */
  outgrownWith?: PatternId
  /** Words taught by themselves before the story is read. */
  trickyWords: string[]
  pages: StoryPage[]
  /** With picture answers. Three, or two in a story that also asks why or what a word means. */
  questions: StoryQuestion[]
  why?: WhyQuestion
  meaning?: MeaningQuestion
  /** The book in chapters that this is one chapter of. */
  book?: string
  /** What only a chapter has (`chapter-books.ts`). */
  chapter?: ChapterParts
}

export interface ChapterParts {
  /** Counting from 1. */
  number: number
  /** How many chapters the book has. */
  of: number
  bookTitle: string
  /** Asked last, with answers to read or hear. The child works it out from the whole chapter, so no page opens after a miss. */
  inWords: StoryQuestion
  /** Fewer than the pages, each with a line from the chapter. */
  pictures: { name: string; line: string }[]
}

/** The stories a child can be given where these patterns are taught. A story that uses any other pattern is left out. */
export const storiesFor = <T extends Pick<Story, 'patterns'>>(stories: readonly T[], taught: readonly { id: PatternId }[]): T[] =>
  stories.filter((story) => story.patterns.every((needed) => taught.some(({ id }) => id === needed)))

/**
 * Patterns for a later grade that are taught among the first ones on purpose (`docs/pattern-order.md`). Nearly every story uses *ou, ow*, so
 * counting it would put nearly every story in second grade.
 */
const TAUGHT_EARLY: readonly PatternId[] = ['ou']

/** The latest grade of the patterns a story uses, because it is for a child who has met them all. */
export function gradeOf({ patterns: used }: Pick<Story, 'patterns'>, patterns: readonly Pick<Pattern, 'id' | 'grade'>[]): Grade {
  const its = patterns.filter(({ id }) => used.includes(id) && !TAUGHT_EARLY.includes(id))
  return GRADES.filter((grade) => its.some((pattern) => pattern.grade === grade)).at(-1) ?? GRADES[0]
}

export interface StoryPage {
  text: string
  /** What the finished art shows. For whoever makes the picture, and read out by screen readers. */
  picture: string
}

export interface StoryQuestion {
  ask: string
  /** Picture names. Each wrong one is a picture too. */
  answer: string
  wrong: string[]
}

/** Asked last. The child works the answer out, because the story never says it, and then finds the line that gives it away. */
export interface WhyQuestion {
  ask: string
  /** Short lines to read or hear. */
  answer: string
  wrong: string[]
  clue: {
    /** The page that opens again after a miss, counting from 1. */
    page: number
    /** A line from that page, word for word. */
    line: string
    /** Lines from anywhere in the story that do not help to answer. */
    wrong: string[]
  }
  /** Said at the end to a child who missed: how the clue leads to the answer. */
  because: string
}

/** Asked last. The child works out what a word means from the words around it, which stay in sight. */
export interface MeaningQuestion {
  ask: string
  /** As it is written in `line`. */
  word: string
  /** The page that opens again after a miss, counting from 1. */
  page: number
  /** From that page, word for word, with the word and its clue. */
  line: string
  /** Short lines to read or hear. Each would fit in place of the word, if not for the clue. */
  answer: string
  wrong: string[]
  /** Said at the end to every child, because a right answer may be a guess: how the clue leads to the meaning. */
  because: string
}

export interface Token {
  text: string
  /** The bare word, lower case except for *I* and *I'm*, when a child can tap it. */
  word?: string
}

/** Splits a page into words to tap, such as *wasn't*, and the spaces and marks between them. Joining the texts gives the page back. */
export function tokens(text: string): Token[] {
  return text
    .split(/([A-Za-z]+(?:'[A-Za-z]+)*)/)
    .filter((part) => part !== '')
    .map((part) => (/^[A-Za-z]/.test(part) ? { text: part, word: /^I\b/.test(part) ? part : part.toLowerCase() } : { text: part }))
}

/** Every different word in the story's pages. */
export function wordsIn(story: Story): string[] {
  const all = story.pages.flatMap((page) => tokens(page.text).flatMap((token) => token.word ?? []))
  return [...new Set(all)]
}
