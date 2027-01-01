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
  questions: StoryQuestion[]
}

/** The stories a child can be given where these patterns are taught. A story that uses any other pattern is left out. */
export const storiesFor = (stories: readonly Story[], taught: readonly { id: PatternId }[]): Story[] =>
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
