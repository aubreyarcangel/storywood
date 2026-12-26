/** The reading record: what each child knows, what to offer next, and saving it. See `docs/reading-record.md`. */
export type { Catalog, PatternEntry, PatternId, SentenceEntry, SentenceId, StoryEntry, StoryId } from './catalog'
export { dayOf, type Day } from './day'
export {
  addToRecord,
  CHECK_QUESTIONS,
  emptyRecord,
  hasFinishedLetters,
  hasMade,
  hasMet,
  hasPassed,
  inLetterGarden,
  knowsLetters,
  nextLetterLesson,
  placeIn,
  SENTENCES_IN_A_SET,
  viewPond,
  wordsMade,
  type Answer,
  type LetterLessonEntry,
  type LettersRecord,
  type Misses,
  type Place,
  type PondView,
  type MixAnswer,
  type ReadingMark,
  type ReadingRecord,
  type RecordEvent,
  type SentenceRecord,
  type StoryRecord,
} from './record'
export { MOST_ABOUT_ONE_PATTERN, nextInStartingCheck, type StartingCheckAnswer, type StartingCheckStep } from './starting-check'
export { progressOf, type Progress } from './progress'
export { openSaving, type Saving, type SavingState } from './save'
export type { Child } from './saved-file'
export {
  checkRound,
  isRereadingDue,
  mixFor,
  PATTERNS_IN_A_MIX,
  opensCheck,
  readinessOf,
  shelfOf,
  suggest,
  trickyWordBack,
  viewPattern,
  viewTrickyWord,
  warmUpFor,
  type PatternView,
  type Readiness,
  type Suggestion,
  type TrickyWordBack,
  type TrickyWordView,
} from './offer'
