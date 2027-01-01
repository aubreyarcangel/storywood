import type { Catalog, PatternEntry, PatternId, SentenceEntry, SentenceId, StoryEntry, StoryId } from './catalog'
import { addDays, type Day } from './day'
import {
  CHECK_QUESTIONS,
  checkDueOn,
  checksInARow,
  endOfGap,
  hasHatched,
  hasPlayedLetters,
  isCheckDue,
  isPatternHard,
  isResting,
  isTrickyWordDue,
  lastMixOn,
  own,
  STEPS_TO_KNOWN,
  trickyWordRecord,
  type PatternRecord,
  type ReadingRecord,
} from './record'

/** The pointer offers no more checks than this in a day. The rest wait, and a child can still choose them. */
export const CHECKS_SUGGESTED_A_DAY = 4
/** After this many checks in a row, the child reads, learns or practices something before the pointer offers another. */
export const CHECKS_IN_A_ROW = 2
/** A mix asks about this many patterns, and there is none before a child has finished as many. An odd number, as `mixQuestions` needs. */
export const PATTERNS_IN_A_MIX = 3
/** The pointer waits this many days after a mix before it offers another. */
export const DAYS_BETWEEN_MIXES = 7
/** This many of the day's checks come before a mix, because a check tells more about one pattern. Tricky words count as one. */
export const CHECKS_BEFORE_A_MIX = 2
/** All the tricky words that come back in a day are together one of its checks, so there are no more than a check has questions. */
export const TRICKY_WORDS_A_DAY = CHECK_QUESTIONS
/** The pointer puts a story after the day's first checks once it is this many days since the last one. */
export const DAYS_BETWEEN_STORIES = 2
/** On such a day the story takes the place of the other checks. */
export const CHECKS_ON_A_STORY_DAY = 2
/** After this many new patterns in a day, the pointer prefers reading. */
export const NEW_PATTERNS_SUGGESTED_A_DAY = 2
/** While this many patterns rest because their checks keep being missed, the pointer offers no new one. A child who guesses would otherwise be led through them all. */
export const RESTING_BEFORE_NO_MORE = 2
/** How many of a pattern's sentences the pointer offers before moving on. */
export const SENTENCES_BEFORE_MOVING_ON = 3

export interface PatternView {
  state: 'new' | 'met' | 'known'
  /** `baby` from hatching, `growing` once remembered on a later day, `grown` when known. */
  creature: 'egg' | 'baby' | 'growing' | 'grown'
  /** On the nest of a grown creature: one flower once the pattern is remembered again, and all three the time after that. */
  flowers: 0 | 1 | 3
  checkDue: boolean
  wantsPractice: boolean
}

/** What to show for one pattern. Nothing in it ever goes backwards except the two offers at the end. */
export function viewPattern(record: ReadingRecord, id: PatternId, today: Day): PatternView {
  const pattern = own(record.patterns, id)
  if (!pattern) return { state: 'new', creature: 'egg', flowers: 0, checkDue: false, wantsPractice: false }
  const creature =
    pattern.steps >= STEPS_TO_KNOWN ? 'grown' : pattern.steps > 0 ? 'growing' : hasHatched(pattern) ? 'baby' : 'egg'
  const stepsSinceGrown = pattern.steps - STEPS_TO_KNOWN
  return {
    state: pattern.knownOn ? 'known' : 'met',
    creature,
    flowers: stepsSinceGrown >= 2 ? 3 : stepsSinceGrown === 1 ? 1 : 0,
    checkDue: isCheckDue(pattern, today),
    wantsPractice: pattern.wantsPractice,
  }
}

/** Which check comes next, counted so that a new one, or another try after a miss, can ask about other words. */
export const checkRound = (record: ReadingRecord, id: PatternId): number => own(record.patterns, id)?.checks ?? 0

export interface Readiness {
  /** When false, offer it for reading with a grown-up. Never lock it. */
  ready: boolean
  patternsNotMet: PatternId[]
  /** Teach these before the child starts reading, ready or not. */
  trickyWordsToTeach: string[]
}

export function readinessOf(
  record: ReadingRecord,
  item: Pick<SentenceEntry | StoryEntry, 'patterns' | 'trickyWords'>,
): Readiness {
  const patternsNotMet = item.patterns.filter((id) => !own(record.patterns, id))
  return {
    ready: patternsNotMet.length === 0,
    patternsNotMet,
    trickyWordsToTeach: item.trickyWords.filter((word) => !own(record.trickyWords, word)),
  }
}

/** Finished stories, newest first. */
export function shelfOf(record: ReadingRecord): StoryId[] {
  return Object.entries(record.stories)
    .sort(([, a], [, b]) => compare(b.finishedOn, a.finishedOn))
    .map(([id]) => id)
}

export type Suggestion =
  | { activity: 'pattern'; pattern: PatternId; why: 'learn' | 'finish' | 'practice' | 'check' }
  | { activity: 'mix'; why: 'practice' }
  /** The letter garden, for a child who keeps missing the first patterns. */
  | { activity: 'letters'; why: 'practice' }
  | { activity: 'sentence'; sentence: SentenceId; why: 'read' }
  | { activity: 'story'; story: StoryId; why: 'read' | 'read again' }

/**
 * The one next thing the pointer marks. Undefined when the catalog has no patterns, and once a child who keeps missing the first patterns has done a letter lesson that day. The catalog may hold only what is
 * showing, so what was done today is counted from the whole record.
 */
export function suggest(record: ReadingRecord, catalog: Catalog, today: Day): Suggestion | undefined {
  const met = catalog.patterns.flatMap((entry) => {
    const pattern = own(record.patterns, entry.id)
    return pattern ? [{ id: entry.id, ...pattern }] : []
  })
  const resting = restingIn(record, catalog, today)
  const ready = met.filter(({ id }) => !resting.includes(id))
  const canRead = (item: SentenceEntry | StoryEntry) => !item.patterns.some((id) => resting.includes(id))
  const stories = catalog.stories.filter(canRead)

  const unfinished = met.find((p) => p.metBy === 'lesson' && !p.finishedOn)
  if (unfinished) return { activity: 'pattern', pattern: unfinished.id, why: 'finish' }

  const wanted = ready.find((p) => p.wantsPractice)
  if (wanted) return { activity: 'pattern', pattern: wanted.id, why: 'practice' }

  const everMet = Object.values(record.patterns)
  const mixDue = isMixDue(record, catalog, today)
  const checkedToday = checksToday(record, today) + (trickyWordsToday(record, today) > 0 ? 1 : 0)
  // Without this, a child with many checks waiting hardly reads. One who has remembered nothing yet is led to something easier instead.
  if (!needsLetters(record) && checkedToday >= CHECKS_ON_A_STORY_DAY && !readStoryOn(record, today) && !readStoryLately(record, today)) {
    const story = storyToRead(record, catalog, today) ?? storyToReadAgain(record, stories, today)
    if (story) return story
  }
  const mostToday = mostChecks(record, today)
  if (checkedToday < mostToday && checksInARow(record, today) < CHECKS_IN_A_ROW) {
    // One that a mix asked about today would still be fresh, so its check waits for another day.
    const due = ready.filter((p) => isCheckDue(p, today) && p.mixedOn !== today).sort((a, b) => compare(checkDueOn(a)!, checkDueOn(b)!))
    // Only on a day that would be full of checks anyway, so that a mix takes the place of one and is never extra.
    const isFull = checkedToday + due.length >= mostToday
    if (mixDue && isFull && checkedToday >= CHECKS_BEFORE_A_MIX) return { activity: 'mix', why: 'practice' }
    if (due[0]) return { activity: 'pattern', pattern: due[0].id, why: 'check' }
  }

  // Something easier in place of what keeps being missed: once a day, a pattern before it that the child has remembered.
  const passed = ready.filter((p) => p.steps > 0)
  if (resting.length > 0 && !everMet.some((p) => p.practicedOn === today)) {
    const last = met.findIndex(({ id }) => id === resting.at(-1))
    const easier = longestLeft(passed.filter((p) => met.indexOf(p) < last && !isCheckDue(p, today)))[0]
    if (easier) return { activity: 'pattern', pattern: easier.id, why: 'practice' }
  }
  // With nothing remembered yet, the letters come before any new pattern, one lesson a day.
  // After that it is enough for today, because nothing left to do would be easier.
  if (met.some(isPatternHard) && needsLetters(record)) {
    return catalog.letters?.length && !hasPlayedLetters(record, today) ? { activity: 'letters', why: 'practice' } : undefined
  }

  // Reading follows the newest pattern. What is left of older ones comes after a story and new patterns.
  const newest = [...met].reverse().sort((a, b) => compare(b.metOn, a.metOn))[0]
  const itsSentences = catalog.sentences.filter((s) => s.home === newest?.id)
  const read = itsSentences.filter((s) => own(record.sentences, s.id)?.rightOn).length
  const toRead = itsSentences.find((s) => canRead(s) && isNextToRead(record, s, today))
  if (toRead && read < SENTENCES_BEFORE_MOVING_ON) return { activity: 'sentence', sentence: toRead.id, why: 'read' }

  const story = storyToRead(record, catalog, today)
  if (story) return story

  const nextNew = resting.length >= RESTING_BEFORE_NO_MORE ? undefined : catalog.patterns.find((p) => !own(record.patterns, p.id))
  const learnedToday = everMet.filter((p) => p.metBy === 'lesson' && p.metOn === today).length
  if (nextNew && learnedToday < NEW_PATTERNS_SUGGESTED_A_DAY) return learn(nextNew)

  // Those of a pattern that was only taken as met with a later one are easy for this child, so they come last.
  const isEasy = ({ home }: SentenceEntry) =>
    catalog.patterns.some(({ id, partOf }) => id === home && partOf && own(record.patterns, partOf)) && !own(record.patterns, home)?.finishedOn
  const next = catalog.sentences.filter((s) => canRead(s) && isNextToRead(record, s, today))
  const sentence = next.find((s) => !isEasy(s)) ?? next[0]
  if (sentence) return { activity: 'sentence', sentence: sentence.id, why: 'read' }

  if (nextNew) return learn(nextNew)

  // One a day. The next book would open at its pictures, and the pointer would wait at it.
  const reread = readStoryOn(record, today) ? undefined : storyToReadAgain(record, stories, today)
  if (reread) return reread

  // Shorter than a whole lesson again.
  if (mixDue && checkedToday < mostToday && checksInARow(record, today) < CHECKS_IN_A_ROW) return { activity: 'mix', why: 'practice' }

  // One whose check is due only when they all are, because practicing it puts the check off.
  const left = longestLeft(ready)
  const stalest = left.find((p) => !isCheckDue(p, today)) ?? left[0]
  if (stalest) return { activity: 'pattern', pattern: stalest.id, why: 'practice' }
  // Every pattern that shows is resting. Rather than nothing, the next chapter, though there was one today.
  return storyToRead(record, catalog, today, { chapters: 'any' })
}

/**
 * Whether a child keeps missing a pattern and has not remembered any yet. Letters may then help more than another pattern. It does not go by
 * whether letters are turned off, because the *abc* button is in the wood, where a child who taps it twice would lose the easier way.
 */
export const needsLetters = ({ patterns }: ReadingRecord): boolean =>
  Object.values(patterns).some(isPatternHard) && !Object.values(patterns).some(({ steps }) => steps > 0)

export interface TrickyWordView {
  state: 'new' | 'met' | 'known'
  wantsPractice: boolean
}

/** How one tricky word is going. A known one stays known. */
export function viewTrickyWord(record: ReadingRecord, word: string): TrickyWordView {
  const found = trickyWordRecord(record, word)
  if (!found) return { state: 'new', wantsPractice: false }
  return { state: found.steps >= STEPS_TO_KNOWN ? 'known' : 'met', wantsPractice: found.wantsPractice }
}

export interface TrickyWordBack {
  word: string
  /** `find` it beside other words, `build` it from letters, or `practice`: look at its card, then build it (or find it, if it is only ever found), after a miss. */
  how: 'find' | 'build' | 'practice'
}

/**
 * The tricky word to bring back before the child reads, out of those that `canComeBack`. One missed on an earlier day comes first,
 * then the one that has waited longest. Building and finding take turns.
 */
export function trickyWordBack(record: ReadingRecord, canComeBack: (word: string) => boolean, today: Day): TrickyWordBack | undefined {
  if (checksInARow(record, today) >= CHECKS_IN_A_ROW || checksToday(record, today) >= mostChecks(record, today)) return undefined
  if (trickyWordsToday(record, today) >= TRICKY_WORDS_A_DAY) return undefined
  const due = Object.keys(record.trickyWords)
    .filter(canComeBack)
    .map((word) => ({ word, ...trickyWordRecord(record, word)! }))
    .filter((word) => isTrickyWordDue(word, today))
    .sort((a, b) => Number(b.wantsPractice) - Number(a.wantsPractice) || compare(endOfGap(a), endOfGap(b)))[0]
  if (!due) return undefined
  return { word: due.word, how: due.wantsPractice ? 'practice' : due.steps % 2 === 0 ? 'build' : 'find' }
}

const readStoryOn = (record: ReadingRecord, day: Day): boolean => Object.values(record.stories).some(({ lastReadOn }) => lastReadOn === day)

/** Whether a story was read in the days before this one that keep the next story day away. */
const readStoryLately = (record: ReadingRecord, today: Day): boolean =>
  Object.values(record.stories).some(({ lastReadOn }) => lastReadOn < today && addDays(lastReadOn, DAYS_BETWEEN_STORIES) > today)

/** Fewer on a day with a story, also one the child chose. A child who reads one every day keeps the checks on the days after the first. */
const mostChecks = (record: ReadingRecord, today: Day): number =>
  readStoryOn(record, today) && !readStoryLately(record, today) ? CHECKS_ON_A_STORY_DAY : CHECKS_SUGGESTED_A_DAY

/** Patterns checked, and one more for a mix. */
const checksToday = (record: ReadingRecord, today: Day): number =>
  Object.values(record.patterns).filter((pattern) => pattern.checkedOn === today).length + (lastMixOn(record) === today ? 1 : 0)

const trickyWordsToday = (record: ReadingRecord, today: Day): number =>
  Object.values(record.trickyWordChecks ?? {}).filter((word) => word.checkedOn === today || word.practicedOn === today).length

/**
 * Whether a tap on a pattern opens its check. Not when the child was asked to practice first, or when the pointer offers it as
 * practice, which may be because there have been enough checks for now.
 */
export function opensCheck(record: ReadingRecord, id: PatternId, offered: Suggestion | undefined, today: Day): boolean {
  const { checkDue, wantsPractice } = viewPattern(record, id, today)
  if (!checkDue || wantsPractice) return false
  return !(offered?.activity === 'pattern' && offered.pattern === id && offered.why === 'practice')
}

/** Met patterns for the warm-up before a lesson: those that want practice, then those left alone the longest. */
export function warmUpFor(record: ReadingRecord, catalog: Catalog, before: PatternId, count = 2): PatternId[] {
  const others = catalog.patterns.flatMap(({ id }) => {
    const pattern = own(record.patterns, id)
    // One that keeps being missed would make a poor start to a lesson that should be easier.
    return pattern && id !== before && !isPatternHard(pattern) ? [{ id, ...pattern }] : []
  })
  return longestLeft(others)
    .sort((a, b) => Number(b.wantsPractice) - Number(a.wantsPractice))
    .slice(0, count)
    .map((p) => p.id)
}

/**
 * The patterns for the next mix: the one left alone the longest, one that is easy to mix up with it if the child has finished any,
 * and the next longest. Undefined until enough of those that show have hatched, so a mix never asks about something half taught.
 */
export function mixFor(record: ReadingRecord, catalog: Pick<Catalog, 'patterns' | 'mixes'>, today: Day): PatternId[] | undefined {
  if (!catalog.mixes) return undefined
  const hatched = catalog.patterns.flatMap(({ id, alike = [] }) => {
    const pattern = own(record.patterns, id)
    return pattern && hasHatched(pattern) && !isResting(pattern, today) ? [{ id, alike, ...pattern }] : []
  })
  if (hatched.length < PATTERNS_IN_A_MIX) return undefined
  const [first, ...others] = longestLeft(hatched)
  const alike = others.find((one) => first!.alike.includes(one.id) && lastTouched(one) < today)
  return [first!, ...(alike ? [alike] : []), ...others.filter((one) => one !== alike)].slice(0, PATTERNS_IN_A_MIX).map(({ id }) => id)
}

/** Like a check, it waits for a day when the child has not worked on any of its patterns. */
function isMixDue(record: ReadingRecord, catalog: Catalog, today: Day): boolean {
  const last = lastMixOn(record)
  if (last && addDays(last, DAYS_BETWEEN_MIXES) > today) return false
  return mixFor(record, catalog, today)?.every((id) => lastTouched(record.patterns[id]!) < today) ?? false
}

/** The patterns in the catalog that are left alone for a few days. */
const restingIn = (record: ReadingRecord, { patterns }: Pick<Catalog, 'patterns'>, today: Day): PatternId[] =>
  patterns.flatMap(({ id }) => {
    const pattern = own(record.patterns, id)
    return pattern && isResting(pattern, today) ? [id] : []
  })

/**
 * The stories a child can read by themselves and has not read yet, easiest first, with those they have outgrown last. The pointer asks
 * for the first, unless it is outgrown. None uses a pattern that is resting. Of a book in chapters it holds only the first chapter not
 * read yet, and that comes before any story once the book is begun, so that a child goes on with it.
 */
export function storiesToRead(record: ReadingRecord, catalog: Pick<Catalog, 'patterns' | 'stories'>, today: Day): StoryId[] {
  const resting = restingIn(record, catalog, today)
  const chaptersOf = (book: string) => catalog.stories.filter((s) => s.book === book)
  const isNextChapter = ({ id, book }: StoryEntry) => book === undefined || nextChapter(record, chaptersOf(book), (chapter) => readinessOf(record, chapter).ready)?.id === id
  const isBegun = ({ book }: StoryEntry) => book !== undefined && isBookBegun(record, chaptersOf(book))
  return catalog.stories
    .filter((s) => !own(record.stories, s.id) && isNextChapter(s) && readinessOf(record, s).ready && !s.patterns.some((id) => resting.includes(id)))
    .sort((a, b) => Number(isBegun(b)) - Number(isBegun(a)) || Number(isOutgrown(record, a, today)) - Number(isOutgrown(record, b, today)))
    .map(({ id }) => id)
}

/**
 * The chapter to go on with: one left partway, or else the first that is not read. A look into a chapter that is still too hard does not
 * keep a child from an easier one. Undefined once the book is read.
 */
export function nextChapter<Chapter extends { id: StoryId }>(record: ReadingRecord, chapters: readonly Chapter[], isReady: (chapter: Chapter) => boolean): Chapter | undefined {
  const unread = chapters.filter(({ id }) => !own(record.stories, id))
  const inOrder = [...unread.filter(({ id }) => own(record.bookmarks, id) !== undefined), ...unread.slice(0, 1)]
  return inOrder.find(isReady) ?? inOrder[0]
}

/** Whether the child has read any of the book, be it part of a chapter. */
export const isBookBegun = (record: ReadingRecord, chapters: readonly { id: StoryId }[]): boolean =>
  chapters.some(({ id }) => own(record.stories, id) !== undefined || own(record.bookmarks, id) !== undefined)

/** Whether the child is past the lessons a story was made for. While the later lesson rests, an easier story is what they need. */
function isOutgrown(record: ReadingRecord, { outgrownWith }: StoryEntry, today: Day): boolean {
  const later = outgrownWith && own(record.patterns, outgrownWith)
  return !!later && !isResting(later, today)
}

/** After one chapter of a book the pointer goes on to other things for the day, so that a long book does not hold back the next lesson. */
function storyToRead(record: ReadingRecord, catalog: Catalog, today: Day, { chapters = 'one a day' }: { chapters?: 'one a day' | 'any' } = {}): Suggestion | undefined {
  if (chapters === 'one a day' && catalog.stories.some(({ id, book }) => book !== undefined && own(record.stories, id)?.lastReadOn === today)) return undefined
  const stories = catalog.stories.filter((s) => !isOutgrown(record, s, today))
  const [story] = storiesToRead(record, { ...catalog, stories }, today)
  return story === undefined ? undefined : { activity: 'story', story, why: 'read' }
}

/** The story read longest ago, and one the child has outgrown only when they have read no other. Ask only on a day when none has been read. */
function storyToReadAgain(record: ReadingRecord, stories: StoryEntry[], today: Day): Suggestion | undefined {
  const story = stories
    .flatMap((s) => {
      const read = own(record.stories, s.id)
      return read ? [{ id: s.id, lastReadOn: read.lastReadOn, outgrown: isOutgrown(record, s, today) }] : []
    })
    .sort((a, b) => Number(a.outgrown) - Number(b.outgrown) || compare(a.lastReadOn, b.lastReadOn))[0]
  return story && { activity: 'story', story: story.id, why: 'read again' }
}

/**
 * Whether the pointer asks for a finished story to be read again, which it does once a day. Then a book from the shelf opens to be read.
 * Otherwise it opens at its pictures, and looking at them is no reading, so the pointer would wait there.
 */
export function isRereadingDue(record: ReadingRecord, catalog: Catalog, today: Day): boolean {
  const offered = suggest(record, catalog, today)
  return offered?.activity === 'story' && offered.why === 'read again'
}

const learn = (pattern: PatternEntry): Suggestion => ({ activity: 'pattern', pattern: pattern.id, why: 'learn' })

/** Ready and not yet read right. One missed today waits for another day, so it is not offered twice in a row. */
function isNextToRead(record: ReadingRecord, sentence: SentenceEntry, today: Day): boolean {
  const read = own(record.sentences, sentence.id)
  return !read?.rightOn && read?.lastReadOn !== today && readinessOf(record, sentence).ready
}

type Touched = Pick<PatternRecord, 'metOn' | 'practicedOn' | 'checkedOn' | 'mixedOn'>

/** The last day the child worked on a pattern. Reading does not count. */
const lastTouched = ({ metOn, practicedOn = '', checkedOn = '', mixedOn = '' }: Touched): Day => [metOn, practicedOn, checkedOn, mixedOn].sort().at(-1)!

function longestLeft<T extends Touched>(patterns: readonly T[]): T[] {
  return [...patterns].sort((a, b) => compare(lastTouched(a), lastTouched(b)))
}

const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)
