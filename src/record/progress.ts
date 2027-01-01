import type { Catalog, PatternId } from './catalog'
import { isPatternHard, own, type ReadingRecord } from './record'

/** How a child is doing, for a grown-up. Every pattern that shows is in one place only, in the order they are taught. */
export interface Progress {
  /** Its checks keep being missed, so it is left alone for a few days at a time, until one is passed. */
  hard: PatternId[]
  /** Worth another go now, whether or not it was known before. */
  practice: PatternId[]
  known: PatternId[]
  /** Met, and still being checked on later days. */
  learning: PatternId[]
  notMet: PatternId[]
  /** A book in chapters counts as one, once every chapter is read. */
  storiesFinished: number
  /** Different sentences read right. */
  sentencesRead: number
}

export function progressOf(record: ReadingRecord, catalog: Catalog): Progress {
  const progress: Progress = {
    hard: [],
    practice: [],
    known: [],
    learning: [],
    notMet: [],
    storiesFinished: storiesFinished(record, catalog),
    sentencesRead: Object.values(record.sentences).filter((sentence) => sentence.rightOn).length,
  }
  for (const { id } of catalog.patterns) {
    const pattern = own(record.patterns, id)
    const place = !pattern ? 'notMet' : isPatternHard(pattern) ? 'hard' : pattern.wantsPractice ? 'practice' : pattern.knownOn ? 'known' : 'learning'
    progress[place].push(id)
  }
  return progress
}

function storiesFinished({ stories }: ReadingRecord, catalog: Catalog): number {
  const chapters = catalog.stories.filter(({ book }) => book !== undefined)
  const books = new Set(chapters.map(({ book }) => book))
  const unfinished = new Set(chapters.filter(({ id }) => !own(stories, id)).map(({ book }) => book))
  // From the record, so that a story that is no longer in the app still counts. A book taken out of the app would count once for each chapter.
  return Object.keys(stories).filter((id) => !chapters.some((chapter) => chapter.id === id)).length + books.size - unfinished.size
}
