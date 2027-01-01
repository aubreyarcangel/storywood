/**
 * The little that the rules need to know about the content. The words, pictures and sound live with the content itself,
 * whose richer types can extend these.
 */
import type { PatternId, SentenceId, StoryId } from '../content/types'
import type { LetterLessonEntry } from './record'

export type { PatternId, SentenceId, StoryId }

export interface PatternEntry {
  id: PatternId
  /** Patterns that are easy to mix up with this one, so a mix asks about them side by side. */
  alike?: readonly PatternId[]
  /** The later pattern that mixes this one with others. A child who has that one has met this one. */
  partOf?: PatternId
  /** There when its words sound the same. The starting check asks which word a child hears, so it leaves this pattern out. */
  soundAlikes?: object | undefined
}

export interface SentenceEntry {
  id: SentenceId
  /** The pattern this sentence was written for. */
  home: PatternId
  /** Every pattern a child needs to read it, `home` included. */
  patterns: readonly PatternId[]
  /**
   * The patterns in the words that the wrong pictures change. A right answer shows only that those words were read, so
   * only these earn credit.
   */
  asks: readonly PatternId[]
  trickyWords: readonly string[]
}

export interface StoryEntry {
  id: StoryId
  /** Every pattern a child needs to read it. */
  patterns: readonly PatternId[]
  /** The lesson after which this story is easy for the child. From then on, other ready stories come first, and the pointer does not ask for it. */
  outgrownWith?: PatternId
  trickyWords: readonly string[]
  /** For a chapter, the book it is in. The chapters of a book stand one after another in the catalog, in order. */
  book?: string
}

export interface Catalog {
  /** In teaching order. */
  patterns: readonly PatternEntry[]
  sentences: readonly SentenceEntry[]
  stories: readonly StoryEntry[]
  /** Whether there is a mix to offer. The live site has none until the owner has approved its words. */
  mixes?: boolean
  /** The letter lessons, in teaching order, for a child who needs something before the first pattern. */
  letters?: readonly LetterLessonEntry[]
}
