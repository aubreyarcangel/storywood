import { addDays, type Day } from './day'
import type { Catalog, PatternId, SentenceId, StoryEntry, StoryId } from './catalog'

/** Days to wait before each check, counted from the step before. The last gap repeats for good. */
export const CHECK_GAPS = [1, 2, 4, 7, 14, 30] as const
/** How many times a pattern must be remembered, each after its gap, to be known. */
export const STEPS_TO_KNOWN = 3
/** How many questions a check should ask. */
export const CHECK_QUESTIONS = 6
/** Fewer heard questions than this decide nothing, and the check stays due. */
const FEWEST_CHECK_QUESTIONS = 3
/** How many different sentences, stories or mixes, right once a check is due, stand in for that check. */
export const READINGS_FOR_A_CHECK = 3
/** How many sentences make a set. The child then comes to an end, and may choose another set. */
export const SENTENCES_IN_A_SET = 5
/** The most water lilies a pond has room for. It is then full, and stays so. */
export const MOST_LILIES = 7
/** How many misreadings in a row bring a pattern back for practice. */
const MISREADINGS_FOR_PRACTICE = 2
/** Questions missed after a story bring no more patterns back while this many wait for practice, whatever brought them. A late story uses dozens. */
const MOST_WAITING_FOR_A_STORY = 2
/** The same for words that a grown-up heard were hard. What does not fit still shows on the page for grown-ups. */
const MOST_WAITING_FOR_READ_TO_ME = 2

/** After this many misses in a row, each on its own day, something easier comes first and a grown-up is told. */
export const MISSES_FOR_A_REST = 3
/** How many days something that keeps being missed is left alone. */
export const DAYS_OF_REST = 3

/** A child's first answer to a question. `unheard` means the sound did not play, and it is never scored. */
export type Answer = 'right' | 'missed' | 'unheard'

/** How a reading went, as marked by whoever listened. Do not assume that was a person. */
export type ReadingMark = 'smooth' | 'some-help' | 'lots-of-help'

export interface PatternRecord {
  metOn: Day
  metBy: 'lesson' | 'starting check'
  /** The day the child first finished the whole pattern activity. */
  finishedOn?: Day
  practicedOn?: Day
  /** The day of the last check, passed or not. */
  checkedOn?: Day
  /** The last day a mix asked about it. */
  mixedOn?: Day
  /** The last day that misreading brought it back for practice. Only joining two copies needs it. */
  broughtBackOn?: Day
  /** How many times the child has remembered it after a gap. Never goes down. */
  steps: number
  /** The day the wait for the next check is counted from. */
  gapFrom: Day
  /** True once a real check has been passed. Reading alone cannot make a pattern known. */
  passedCheck: boolean
  knownOn?: Day
  /** How many decided checks there have been, so that each can ask about other words. */
  checks?: number
  /** Checks missed in a row. A passed one, or reading that stands in for it, starts it again. */
  missedChecks?: number
  /** The questions missed at first in the last lesson that was finished. It decides nothing yet. */
  missedInLesson?: readonly string[]
  /** The pairs of words that sound the same whose meanings the child has heard in a finished lesson, by the first word of each. Making one of their words in another lesson does not count. */
  alikesMet?: readonly string[]
  /** Where a sitting stopped partway: how many steps after the lesson were done, and on which day. */
  place?: { on: Day } & Place
  wantsPractice: boolean
  /** Sentences and stories read right, and mixes, since the next check fell due. */
  readings: string[]
  misreadings: number
}

export interface Place {
  stepsDone: number
  /** Which of the pattern's chains that sitting has, by their place in its list, so that going on does not bring others. */
  chains?: readonly number[]
  /** The same for the words made in two moves, which take the place of the chains in some patterns. */
  twoMoves?: readonly number[]
  /** The same for the pairs of words that sound the same. */
  soundAlikes?: readonly number[]
  /** Questions missed so far in that sitting. Nothing in the record is worth less for them. */
  misses?: Misses
  /** Which questions those were, so that one missed again after leaving counts once. */
  missed?: readonly string[]
}

/** Questions a child missed at first in one sitting of a pattern: among its pairs, and in its chains or the words made in two moves. */
export interface Misses {
  pair: number
  chain: number
}

export interface SentenceRecord {
  /** The last day it was answered, right or not. */
  lastReadOn: Day
  /** The first day it was read right. */
  rightOn?: Day
}

export interface StoryRecord {
  finishedOn: Day
  lastReadOn: Day
  /** The patterns that came back for practice because of its missed questions. A listener's mark settles whether they stay. */
  broughtBack?: readonly PatternId[]
}

/** One page of the child's own book: "The {who} is {relation} the {place}." The writing activity knows which of these it can show. */
export interface WrittenPage {
  /** Made when it is written, so that a page in two copies of the record is there once when they are joined. */
  id: string
  who: string
  relation: string
  place: string
  on: Day
}

/** Everything the app knows about what one child has learned. Plain data: change it only through `addToRecord`. */
export interface ReadingRecord {
  startingCheckOn?: Day
  patterns: Record<PatternId, PatternRecord>
  /** In the order they were last read. */
  sentences: Record<SentenceId, SentenceRecord>
  /** Finished stories: the shelf. */
  stories: Record<StoryId, StoryRecord>
  /** Readings stopped partway, by story. Only the story activity knows what is inside, and it must be plain JSON. */
  bookmarks: Record<StoryId, unknown>
  /** The day each tricky word was taught. */
  trickyWords: Record<string, Day>
  /** How each tricky word has gone since it was taught. One that has not come back yet has no entry. */
  trickyWordChecks?: Record<string, TrickyWordRecord>
  /** The day each word was first made from letters. It is the child's word book, and decides nothing else. */
  wordsMade?: Record<string, Day>
  /** The pages the child wrote, oldest first. They are the child's own book, and decide nothing else. */
  pagesWritten?: readonly WrittenPage[]
  /** How many sentences have been read at a pond while it was open on this pattern, again or not. Never goes down. `viewPond` adds them up. */
  readAtPond?: Record<PatternId, number>
  /** Checks and mixes done one after another, with no reading, lesson or practice since. It counts only on that day. */
  checksInARow?: ChecksInARow
  /** Only for a child whose grown-up was asked whether they read words yet, or who has done something with letters. */
  letters?: LettersRecord
  /** The words a grown-up heard the child read with no help, by check. */
  readToMe?: Record<string, HeardRecord>
}

/** What a grown-up heard the last time the child read one of the *Read to me* checks to them. */
export interface HeardRecord {
  on: Day
  /** How much was read to the end before they stopped. */
  heard: 'nothing' | 'words' | 'all'
  /** The words that were hard, as the grown-up marked them. */
  hard: readonly string[]
}

/** What a child has learned of letters and their sounds, before the first pattern. */
export interface LettersRecord {
  /** Whether the child is learning letters, as a grown-up last said, and on which day. */
  chosen?: { on: Day; learning: boolean }
  /** The day the letter check found each letter. */
  found: Record<string, Day>
  /** The day each letter lesson was first finished. */
  finished: Record<string, Day>
  /** The day each letter lesson was last finished. */
  playedOn?: Record<string, Day>
  /** How each letter went when a lesson asked for it. */
  asked?: Record<string, AskedRecord>
  /** How reading a word alone went. */
  reading?: AskedRecord
}

/** Something a letter lesson asks for again and again. */
export interface AskedRecord {
  /** The last day it was asked. */
  on: Day
  /** Days in a row, of those it was asked on, with a first answer that was missed. Read it with `missesInARow`, because a day with none ends the row. */
  misses: number
  missedOn?: Day
}

export interface TrickyWordRecord {
  /** How many times the child has remembered it after a gap. Never goes down. */
  steps: number
  /** The day the wait for the next time is counted from. */
  gapFrom: Day
  /** The last day it was asked, right or not. */
  checkedOn?: Day
  practicedOn?: Day
  wantsPractice: boolean
}

export interface ChecksInARow {
  on: Day
  count: number
}

/** A child's first answer to one question of a mix, and the pattern it asked about. */
export interface MixAnswer {
  pattern: PatternId
  answer: Answer
}

/** Something that happened in an activity. */
export type RecordEvent =
  /** The lesson step is over. Send it then, so that stopping halfway loses nothing. */
  | { type: 'pattern taught'; pattern: PatternId }
  /** A step after the lesson is done. Finishing the pattern clears it. */
  | ({ type: 'pattern paused'; pattern: PatternId } & Place)
  /** Every step is done, the first time or again. Do not also report the sentence at the end of the lesson. */
  /** `alikesMet` has the pairs of words that sound the same that this sitting had, by the first word of each. */
  | { type: 'pattern finished'; pattern: PatternId; alikesMet?: readonly string[] }
  /** Send only when the child reached the end of the check. */
  | { type: 'check finished'; pattern: PatternId; answers: readonly Answer[] }
  /** Send only when the child reached the end of the mix. */
  | { type: 'mix finished'; answers: readonly MixAnswer[] }
  /** Send each time it finds more, so that closing the app loses nothing. The check is not over. */
  | { type: 'starting check found'; found: readonly PatternId[] }
  | { type: 'starting check finished'; found: readonly PatternId[] }
  /** The child made this word from letters, however many tries it took. Tricky words are not sent. */
  | { type: 'word made'; word: string }
  /** The child finished writing a page for their own book. It is worth nothing else, so it is never scored. */
  | { type: 'page written'; page: Omit<WrittenPage, 'on'> }
  | { type: 'tricky word taught'; word: string }
  /** A tricky word came back on a later day. Do not send it for a word a grown-up may have helped with. */
  | { type: 'tricky word asked'; word: string; answer: Answer }
  /** A tricky word that was missed has been shown and built again, or found if it is only ever found. */
  | { type: 'tricky word practiced'; word: string }
  | {
      type: 'sentence answered'
      sentence: SentenceId
      answer: Answer
      /** The pattern the pond is open on. Its own sentences come first there, and then others. */
      pond?: PatternId
      /** After a miss: the patterns in the word that the chosen picture got wrong. */
      misread?: readonly PatternId[]
      /** Patterns in the words the child tapped to hear before answering. They earn nothing and cost nothing. */
      helped?: readonly PatternId[]
      /** Read with a grown-up, who may have helped, so it says nothing about what the child knows. */
      withGrownUp?: boolean
    }
  | {
      type: 'story finished'
      story: StoryId
      answers: readonly Answer[]
      /** Patterns in the words the child tapped to hear while reading. */
      helped?: readonly PatternId[]
      withGrownUp?: boolean
      /** The patterns whose nests show, because the arrow cannot lead to one that a grade button hides. Without it, all do. */
      showing?: readonly PatternId[]
    }
  /** Someone listened and said how it went. Send it after `story finished`, on the same day, and only if they did. */
  | { type: 'reading marked'; story: StoryId; mark: ReadingMark; helped?: readonly PatternId[] }
  /** A grown-up listened to a *Read to me* check and marked what was hard. `patterns` has the lesson behind each of those words that has one. */
  | {
      type: 'read to me'
      check: string
      heard: HeardRecord['heard']
      hard: readonly string[]
      patterns: readonly PatternId[]
      /** The patterns whose nests show, as for a story. */
      showing?: readonly PatternId[]
    }
  /** A grown-up said whether the child is still learning letters, at the start or later. Nothing learned is lost either way. */
  | { type: 'letters chosen'; learning: boolean }
  /** The letters a child found by sound in the letter check. Send it each time it finds more, so that closing the app loses nothing. */
  | { type: 'letters found'; letters: readonly string[] }
  /** Every step of a letter lesson is done, the first time or again. */
  | { type: 'letters finished'; lesson: string }
  /** The first answer to a question about a letter. Send it at once, so that leaving a lesson loses nothing. */
  | { type: 'letter answered'; letter: string; answer: Answer }
  /** The first answer to a word that a child reads alone in a letter lesson. */
  | { type: 'letter word answered'; answer: Answer }
  /** Keeps a reading's place. Finishing the story clears it, and so does a bookmark that is undefined. */
  | { type: 'story paused'; story: StoryId; bookmark: unknown }

type StoryFinished = Extract<RecordEvent, { type: 'story finished' }>

export function emptyRecord(): ReadingRecord {
  return { patterns: {}, sentences: {}, stories: {}, bookmarks: {}, trickyWords: {} }
}

/** A lesson on letters, as far as the rules need to know it. */
export interface LetterLessonEntry {
  id: string
  letters: readonly string[]
}

/** Whether the child has done this lesson, or knew all its letters already. */
export const hasFinishedLetters = ({ letters }: ReadingRecord, { id, letters: taught }: LetterLessonEntry): boolean =>
  letters !== undefined && (Object.hasOwn(letters.finished, id) || (taught.length > 0 && taught.every((letter) => Object.hasOwn(letters.found, letter))))

/** The first lesson, in the order given, that the child has not done. */
export const nextLetterLesson = <T extends LetterLessonEntry>(record: ReadingRecord, lessons: readonly T[]): T | undefined =>
  lessons.find((lesson) => !hasFinishedLetters(record, lesson))

/** 0 if nothing was missed on the last day it was asked. */
export const missesInARow = (asked: AskedRecord | undefined): number => (asked && asked.missedOn === asked.on ? asked.misses : 0)

/** Missed often enough in a row that something easier should come first. */
export const isHard = (asked: AskedRecord | undefined): boolean => missesInARow(asked) >= MISSES_FOR_A_REST

/**
 * The first lesson with a letter that keeps being missed, unless it was played in the last few days. Repeats and new lessons take turns, or a
 * child who misses much would go around the same three for ever.
 */
export const letterLessonToRepeat = <T extends LetterLessonEntry>({ letters }: ReadingRecord, lessons: readonly T[], today: Day): T | undefined =>
  !lastWasNew(letters) ? undefined : lessons.find(({ id, letters: taught }) => {
    const played = own(letters?.playedOn ?? {}, id)
    return taught.some((letter) => isHard(own(letters?.asked ?? {}, letter))) && !(played && addDays(played, DAYS_OF_REST) > today)
  })

/** Whether the last letter lesson was finished for the first time that day. */
function lastWasNew(letters: LettersRecord | undefined): boolean {
  const last = Object.values(letters?.playedOn ?? {}).sort().at(-1)
  return last === undefined || Object.values(letters?.finished ?? {}).includes(last)
}

/** One letter lesson is enough for a day. */
export const hasPlayedLetters = ({ letters }: ReadingRecord, today: Day): boolean =>
  [...Object.values(letters?.finished ?? {}), ...Object.values(letters?.playedOn ?? {})].includes(today)

/** Whether there is anything to go by, so that a child need not be asked for letters again. */
export const knowsLetters = ({ letters }: ReadingRecord): boolean => letters !== undefined && Object.keys(letters.found).length + Object.keys(letters.finished).length > 0

/** Whether the letters are on, as a grown-up last said. It is what the abc button shows. */
export const areLettersOn = (record: ReadingRecord): boolean => record.letters?.chosen?.learning === true

/** Whether the letter garden is where this child belongs: a grown-up said so, and there is a lesson left. */
export const inLetterGarden = (record: ReadingRecord, lessons: readonly LetterLessonEntry[]): boolean =>
  areLettersOn(record) && nextLetterLesson(record, lessons) !== undefined

/** How a tricky word stands, or undefined before it is taught. */
export function trickyWordRecord(record: ReadingRecord, word: string): TrickyWordRecord | undefined {
  const taughtOn = own(record.trickyWords, word)
  if (taughtOn === undefined) return undefined
  return own(record.trickyWordChecks ?? {}, word) ?? { steps: 0, gapFrom: taughtOn, wantsPractice: false }
}

export const hasMet = (record: ReadingRecord, pattern: PatternId): boolean => Object.hasOwn(record.patterns, pattern)

/** What a child sees of a pond that several patterns share. */
export interface PondView {
  lilies: number
  /** How many sentences of the set the child is in are already read. */
  readInSet: number
}

/**
 * One pond, by the patterns that share it. A set is five sentences read there, whichever patterns they were for and whatever the answers were.
 * The first lily is for a sentence of theirs read right, and each set finished adds one.
 */
export function viewPond(record: ReadingRecord, catalog: Pick<Catalog, 'sentences'>, patterns: readonly PatternId[]): PondView {
  const first = catalog.sentences.some(({ id, home }) => patterns.includes(home) && own(record.sentences, id)?.rightOn) ? 1 : 0
  const read = patterns.reduce((sum, id) => sum + (own(record.readAtPond ?? {}, id) ?? 0), 0)
  return { lilies: Math.min(MOST_LILIES, first + Math.floor(read / SENTENCES_IN_A_SET)), readInSet: read % SENTENCES_IN_A_SET }
}

export const hasMade = (record: Pick<ReadingRecord, 'wordsMade'>, word: string): boolean => Object.hasOwn(record.wordsMade ?? {}, word)

/** Every word the child has made, the first one first. */
export const wordsMade = ({ wordsMade: made = {} }: ReadingRecord): string[] =>
  Object.keys(made).sort((a, b) => (made[a]! < made[b]! ? -1 : made[a]! > made[b]! ? 1 : 0))

/** The first day a check on this pattern can come, or undefined while its first lesson is unfinished. */
export function checkDueOn(pattern: PatternRecord): Day | undefined {
  if (!pattern.finishedOn && pattern.metBy === 'lesson') return undefined
  return endOfGap(pattern)
}

/** The day the wait after the last step is over. */
export function endOfGap({ steps, gapFrom }: Pick<PatternRecord, 'steps' | 'gapFrom'>): Day {
  return addDays(gapFrom, CHECK_GAPS[Math.min(steps, CHECK_GAPS.length - 1)]!)
}

/** Like a pattern's check, it must also be on a later day than the last practice and the last try. One that a grown-up heard was hard does not wait for its gap. */
export const isTrickyWordDue = (word: TrickyWordRecord, today: Day): boolean =>
  (word.wantsPractice || endOfGap(word) <= today) && isLeftAlone(word, today)

/** Whether it has hatched: its first lesson is finished, or a check on it has been passed. */
export const hasHatched = ({ finishedOn, steps }: PatternRecord): boolean => finishedOn !== undefined || steps > 0

const isLeftAlone = ({ practicedOn = '', checkedOn = '' }: { practicedOn?: Day; checkedOn?: Day }, today: Day) =>
  practicedOn < today && checkedOn < today

/** A check must also be on a later day than the last practice and the last try. */
export function isCheckDue(pattern: PatternRecord, today: Day): boolean {
  const due = checkDueOn(pattern)
  return due !== undefined && due <= today && isLeftAlone(pattern, today)
}

/** Whether its checks keep being missed. It stays so until one is passed. */
export const isPatternHard = ({ missedChecks = 0 }: Pick<PatternRecord, 'missedChecks'>): boolean => missedChecks >= MISSES_FOR_A_REST

/** Whether it is left alone for a few days, because its checks keep being missed. */
export const isResting = (pattern: PatternRecord, today: Day): boolean =>
  isPatternHard(pattern) && pattern.checkedOn !== undefined && addDays(pattern.checkedOn, DAYS_OF_REST) > today

/** How many steps after the lesson are done, and what was missed, if the child stopped partway today. Another day starts from the beginning. */
export function placeIn(record: ReadingRecord, id: PatternId, today: Day): Place | undefined {
  const place = own(record.patterns, id)?.place
  return place?.on === today ? place : undefined
}

/** The last day the child did a mix, whichever patterns it asked about. */
export const lastMixOn = (record: ReadingRecord): Day | undefined =>
  Object.values(record.patterns)
    .flatMap(({ mixedOn }) => mixedOn ?? [])
    .sort()
    .at(-1)

/** How many checks the child has just done with nothing else between them. */
export const checksInARow = (record: ReadingRecord, today: Day): number =>
  record.checksInARow?.on === today ? record.checksInARow.count : 0

/** The record after something happened. Returns the same object when nothing changed. */
export function addToRecord(record: ReadingRecord, event: RecordEvent, catalog: Catalog, today: Day): ReadingRecord {
  const changed = withEvent(record, event, catalog, today)
  if (changed === record) return record
  const after = withParts(changed, catalog, today)
  switch (event.type) {
    // A mix is as many questions as a check, so it feels like one.
    case 'check finished':
    case 'mix finished':
      return { ...after, checksInARow: { on: today, count: checksInARow(record, today) + 1 } }
    case 'pattern taught':
    case 'pattern finished':
    case 'sentence answered':
    case 'story finished': {
      const { checksInARow: _over, ...rest } = after
      return rest
    }
    default:
      return after
  }
}

function withEvent(record: ReadingRecord, event: RecordEvent, catalog: Catalog, today: Day): ReadingRecord {
  switch (event.type) {
    case 'read to me':
      return withHeard(record, event, catalog, today)

    case 'pattern taught':
      return withPattern(record, event.pattern, {
        ...(own(record.patterns, event.pattern) ?? newlyMet('lesson', today)),
        practicedOn: today,
        place: { on: today, stepsDone: 0 },
      })

    case 'pattern paused': {
      const { stepsDone, chains, twoMoves, soundAlikes, misses, missed } = event
      const before = own(record.patterns, event.pattern)
      return before
        ? withPattern(record, event.pattern, { ...before, place: { on: today, stepsDone, ...(chains && { chains }), ...(twoMoves && { twoMoves }), ...(soundAlikes && { soundAlikes }), ...(misses && { misses }), ...(missed && { missed }) } })
        : record
    }

    case 'pattern finished': {
      const { place, missedInLesson: _last, ...before } = own(record.patterns, event.pattern) ?? newlyMet('lesson', today)
      return withPattern(record, event.pattern, {
        ...before,
        finishedOn: before.finishedOn ?? today,
        // The first wait starts when the first lesson ends, which can be days after it began.
        gapFrom: before.finishedOn || before.metBy === 'starting check' ? before.gapFrom : today,
        practicedOn: today,
        ...(place?.missed?.length && { missedInLesson: place.missed }),
        ...(event.alikesMet && { alikesMet: [...new Set([...(before.alikesMet ?? []), ...event.alikesMet])].sort() }),
        wantsPractice: false,
        misreadings: 0,
      })
    }

    case 'check finished': {
      const pattern = own(record.patterns, event.pattern)
      const result = checkResult(event.answers)
      if (!pattern || result === 'undecided') return record
      const before = { ...pattern, checks: (pattern.checks ?? 0) + 1 }
      if (result === 'missed') {
        return withPattern(record, event.pattern, { ...before, checkedOn: today, missedChecks: missedOnceMore(before, today), wantsPractice: true, readings: [] })
      }
      // Too soon to be worth a step, but the child did pass.
      if (!isCheckDue(before, today)) {
        const { missedChecks, ...passed } = pattern
        return missedChecks ? withPattern(record, event.pattern, passed) : record
      }
      return withPattern(record, event.pattern, {
        ...remembered({ ...before, passedCheck: true }, today),
        checkedOn: today,
      })
    }

    case 'mix finished':
      // Only the first mix of a day counts, so playing it again is never worth more, or costs anything.
      return lastMixOn(record) === today ? record : withMix(record, event.answers, today)

    case 'starting check found':
      return withFound(record, event.found, today)

    case 'starting check finished':
      return { ...withFound(record, event.found, today), startingCheckOn: record.startingCheckOn ?? today }

    case 'word made':
      if (hasMade(record, event.word)) return record
      return { ...record, wordsMade: { ...record.wordsMade, [event.word]: today } }

    case 'page written': {
      const before = record.pagesWritten ?? []
      if (before.some(({ id }) => id === event.page.id)) return record
      return { ...record, pagesWritten: [...before, { ...event.page, on: today }] }
    }

    case 'tricky word taught':
      if (own(record.trickyWords, event.word)) return record
      return { ...record, trickyWords: { ...record.trickyWords, [event.word]: today } }

    case 'tricky word asked': {
      const word = trickyWordRecord(record, event.word)
      if (!word || event.answer === 'unheard' || !isTrickyWordDue(word, today)) return record
      return withTrickyWord(record, event.word, {
        ...word,
        ...(event.answer === 'right' ? { steps: word.steps + 1, gapFrom: today } : { wantsPractice: true }),
        checkedOn: today,
      })
    }

    case 'tricky word practiced': {
      const word = trickyWordRecord(record, event.word)
      return word ? withTrickyWord(record, event.word, { ...word, wantsPractice: false, practicedOn: today }) : record
    }

    case 'sentence answered': {
      const sentence = catalog.sentences.find((s) => s.id === event.sentence)
      if (!sentence || event.answer === 'unheard') return record
      const right = event.answer === 'right'
      const rightOn = own(record.sentences, sentence.id)?.rightOn ?? (right ? today : undefined)
      const sentenceRecord = { lastReadOn: today, ...(rightOn && { rightOn }) }
      const { [sentence.id]: _before, ...others } = record.sentences
      const read = {
        ...record,
        // Moved to the end, so that the order says which was read last on the same day.
        sentences: { ...others, [sentence.id]: sentenceRecord },
        ...(event.pond && { readAtPond: { ...record.readAtPond, [event.pond]: (own(record.readAtPond ?? {}, event.pond) ?? 0) + 1 } }),
      }
      if (event.withGrownUp) return read
      if (!right) return withMisreading(read, without(event.misread ?? [], event.helped), today)
      return withReading(read, without(sentence.asks, event.helped), `sentence:${sentence.id}`, 1, today)
    }

    case 'story finished': {
      const story = catalog.stories.find((s) => s.id === event.story)
      if (!story) return record
      const before = own(record.stories, story.id)
      const broughtBack = stillBroughtBack(record, before)
      const { [story.id]: _finished, ...bookmarks } = record.bookmarks
      const stories = { ...record.stories, [story.id]: { finishedOn: before?.finishedOn ?? today, lastReadOn: today, ...(broughtBack.length > 0 && { broughtBack }) } }
      const read = { ...record, stories, bookmarks }
      if (event.withGrownUp) return read
      // With only two questions, one miss is half of them. That is too little to go on, either way.
      if (event.answers.length === 2 && event.answers.filter((answer) => answer === 'missed').length === 1) return read
      if (!wasUnderstood(event.answers)) return withMissedStory(read, story, event, catalog, today)
      return withReading(read, without(story.patterns, event.helped), `story:${story.id}`, 1, today)
    }

    case 'reading marked': {
      const story = catalog.stories.find((s) => s.id === event.story)
      if (!story) return record
      const source = `story:${story.id}`
      const settled = settleBroughtBack(record, story.id, event.mark, today)
      if (event.mark !== 'smooth') return withoutReading(settled, source)
      // A chapter left at its pictures can be marked on a later day. That day's checks were not read for.
      if (own(record.stories, story.id)?.lastReadOn !== today) return settled
      return withReading(settled, without(story.patterns, event.helped), source, READINGS_FOR_A_CHECK, today)
    }

    case 'letters chosen':
      if (record.letters?.chosen?.learning === event.learning && record.letters.chosen.on === today) return record
      return withLetters(record, { chosen: { on: today, learning: event.learning } })

    case 'letters found': {
      const added = event.letters.filter((letter) => !Object.hasOwn(record.letters?.found ?? {}, letter))
      if (added.length === 0) return record
      return withLetters(record, { found: { ...record.letters?.found, ...Object.fromEntries(added.map((letter) => [letter, today])) } })
    }

    case 'letters finished':
      if (own(record.letters?.playedOn ?? {}, event.lesson) === today) return record
      return withLetters(record, {
        finished: { [event.lesson]: today, ...record.letters?.finished },
        playedOn: { ...record.letters?.playedOn, [event.lesson]: today },
      })

    case 'letter answered': {
      if (event.answer === 'unheard') return record
      const asked = record.letters?.asked ?? {}
      return withLetters(record, { asked: { ...asked, [event.letter]: afterAsking(own(asked, event.letter), event.answer, today) } })
    }

    case 'letter word answered':
      return event.answer === 'unheard' ? record : withLetters(record, { reading: afterAsking(record.letters?.reading, event.answer, today) })

    case 'story paused': {
      const { [event.story]: _before, ...others } = record.bookmarks
      return { ...record, bookmarks: event.bookmark === undefined ? others : { ...others, [event.story]: event.bookmark } }
    }
  }
}

/** A day with any miss counts as one miss, because one lesson can ask for a letter several times. */
function afterAsking(before: AskedRecord | undefined, answer: Answer, today: Day): AskedRecord {
  if (before?.missedOn === today) return before
  // A right answer today keeps the row as it was, because a miss may still come today.
  const misses = before?.on === today ? before.misses : missesInARow(before)
  return answer === 'missed' ? { on: today, misses: misses + 1, missedOn: today } : { on: today, misses }
}

const withLetters = (record: ReadingRecord, change: Partial<LettersRecord>): ReadingRecord => ({
  ...record,
  letters: { found: {}, finished: {}, ...record.letters, ...change },
})

/**
 * A child who has finished a pattern that mixes others, or was found to know it, has met those others too, so the pointer does not
 * send them back. Each counts as found, not taught: its first check comes the next day, and practice only after a miss.
 * Returns the same object when there is nothing to add.
 */
export function withParts(record: ReadingRecord, catalog: Catalog, today: Day): ReadingRecord {
  const added = catalog.patterns.flatMap(({ id, partOf }) => {
    const whole = partOf === undefined ? undefined : own(record.patterns, partOf)
    if (!whole || own(record.patterns, id) || isLeftOut(record, catalog, partOf!, whole)) return []
    if (!whole.finishedOn && whole.metBy === 'lesson') return []
    // Met on the same day as the whole, so that it does not become the child's newest pattern.
    return [[id, { ...newlyMet('starting check', today), metOn: whole.metOn }] as const]
  })
  return added.length === 0 ? record : { ...record, patterns: { ...record.patterns, ...Object.fromEntries(added) } }
}

/**
 * Whether the starting check that found the whole also asked about its parts. It then found each one the child has, so one still
 * without a record was missed, and stays new. A part met by the day of that check, in any way, shows that the parts were made by then.
 */
const isLeftOut = (record: ReadingRecord, catalog: Catalog, whole: PatternId, { metBy, metOn }: PatternRecord): boolean =>
  metBy === 'starting check' &&
  catalog.patterns.some(({ id, partOf }) => {
    const part = partOf === whole ? own(record.patterns, id) : undefined
    return part !== undefined && part.metOn <= metOn
  })

function withFound(record: ReadingRecord, found: readonly PatternId[], today: Day): ReadingRecord {
  const fresh = found.filter((id) => !own(record.patterns, id))
  if (fresh.length === 0) return record
  const met = Object.fromEntries(fresh.map((id) => [id, newlyMet('starting check', today)]))
  return { ...record, patterns: { ...record.patterns, ...met } }
}

function newlyMet(metBy: PatternRecord['metBy'], today: Day): PatternRecord {
  return {
    metOn: today,
    metBy,
    steps: 0,
    gapFrom: today,
    passedCheck: false,
    wantsPractice: false,
    readings: [],
    misreadings: 0,
  }
}

function remembered({ missedChecks: _over, ...pattern }: PatternRecord, today: Day): PatternRecord {
  const steps = pattern.steps + 1
  const known = steps >= STEPS_TO_KNOWN ? { knownOn: pattern.knownOn ?? today } : {}
  return { ...pattern, ...known, steps, gapFrom: today, wantsPractice: false, readings: [], misreadings: 0 }
}

/** A check missed again on the same day is not another miss. */
const missedOnceMore = ({ missedChecks = 0, checkedOn }: PatternRecord, today: Day): number => (missedChecks > 0 && checkedOn === today ? missedChecks : missedChecks + 1)

/** One miss is allowed in a check of five or more, and none in a shorter one. */
function checkResult(answers: readonly Answer[]): 'passed' | 'missed' | 'undecided' {
  const heard = answers.filter((a) => a !== 'unheard')
  if (heard.length < FEWEST_CHECK_QUESTIONS) return 'undecided'
  const misses = heard.filter((a) => a === 'missed').length
  return misses <= (heard.length >= 5 ? 1 : 0) ? 'passed' : 'missed'
}

/** Whether a finished check was passed. */
export const hasPassed = (answers: readonly Answer[]): boolean => checkResult(answers) === 'passed'

/** The questions test understanding, not patterns. Two in three right shows only that the story was really read. */
function wasUnderstood(answers: readonly Answer[]): boolean {
  const heard = answers.filter((a) => a !== 'unheard')
  const right = heard.filter((a) => a === 'right').length
  return heard.length > 0 && right * 3 >= heard.length * 2
}

/** Credits a right reading to each met pattern in it. Patterns not met yet are left alone. */
function withReading(
  record: ReadingRecord,
  ids: readonly PatternId[],
  source: string,
  worth: number,
  today: Day,
): ReadingRecord {
  const patterns = { ...record.patterns }
  for (const id of new Set(ids)) {
    const before = own(patterns, id)
    if (before) patterns[id] = afterReading(before, source, worth, today)
  }
  return { ...record, patterns }
}

function afterReading(before: PatternRecord, source: string, worth: number, today: Day): PatternRecord {
  const pattern = before.misreadings ? { ...before, misreadings: 0 } : before
  // The step that makes a pattern known needs a real check somewhere behind it.
  const needsCheck = pattern.steps === STEPS_TO_KNOWN - 1 && !pattern.passedCheck
  if (!isCheckDue(pattern, today) || needsCheck) return pattern
  const readings = pattern.readings.includes(source) ? pattern.readings : [...pattern.readings, source]
  if (Math.max(worth, readings.length) >= READINGS_FOR_A_CHECK) return remembered(pattern, today)
  return { ...pattern, readings }
}

/**
 * For each pattern a mix asked about: every question right counts as one right reading, and anything missed as one misreading.
 * So a mix can never finish a check by itself, or bring a pattern back for practice by itself.
 */
function withMix(record: ReadingRecord, answers: readonly MixAnswer[], today: Day): ReadingRecord {
  let after = record
  for (const id of new Set(answers.map(({ pattern }) => pattern))) {
    const heard = answers.filter(({ pattern, answer }) => pattern === id && answer !== 'unheard')
    if (heard.length === 0 || !own(after.patterns, id)) continue
    after = heard.some(({ answer }) => answer === 'missed') ? withMisreading(after, [id], today) : withReading(after, [id], `mix:${today}`, 1, today)
    after = withPattern(after, id, { ...after.patterns[id]!, mixedOn: today })
  }
  return after
}

/** Takes back a reading that turned out to need help. A step it already completed stays. */
function withoutReading(record: ReadingRecord, source: string): ReadingRecord {
  const patterns = Object.entries(record.patterns).map(([id, p]) => [
    id,
    p.readings.includes(source) ? { ...p, readings: p.readings.filter((r) => r !== source) } : p,
  ])
  return { ...record, patterns: Object.fromEntries(patterns) }
}

/**
 * Each missed question counts as one misreading, so two bring practice back, as two missed sentences do. Nothing says which pattern was
 * misread, so those the child is least sure of count. Words tapped to hear make no difference: a child who needed many still gets practice.
 */
function withMissedStory(record: ReadingRecord, story: StoryEntry, { answers, showing }: StoryFinished, catalog: Catalog, today: Day): ReadingRecord {
  const misses = answers.filter((answer) => answer === 'missed').length
  // What the child has not been taught yet explains the misses better than anything they have.
  if (misses === 0 || story.patterns.some((id) => !own(record.patterns, id))) return record
  const canBeOffered = offerable(record, catalog, showing, today)
  const waiting = canBeOffered.filter(({ wantsPractice }) => wantsPractice).length
  const leastSure = canBeOffered
    .filter(({ id, wantsPractice }) => !wantsPractice && story.patterns.includes(id))
    // Of those remembered as often, the one taught last, so that a child who reads well is not sent back to the very first lessons.
    .reverse()
    .sort((a, b) => a.steps - b.steps)
    .slice(0, Math.max(0, MOST_WAITING_FOR_A_STORY - waiting))
    .map(({ id }) => id)
  const after = withMisreading(record, leastSure, today, misses)
  const added = leastSure.filter((id) => after.patterns[id]!.wantsPractice)
  const { broughtBack = [], ...read } = after.stories[story.id]!
  const all = [...broughtBack, ...added]
  return all.length === 0 ? after : { ...after, stories: { ...after.stories, [story.id]: { ...read, broughtBack: all } } }
}

/** The patterns that could come back for practice now, in teaching order. The pointer cannot lead to one that rests, or that a grade button hides. */
const offerable = (record: ReadingRecord, catalog: Catalog, showing: readonly PatternId[] | undefined, today: Day): (PatternRecord & { id: PatternId })[] =>
  catalog.patterns.flatMap(({ id }) => {
    const pattern = own(record.patterns, id)
    return pattern && !isResting(pattern, today) && (!showing || showing.includes(id)) ? [{ id, ...pattern }] : []
  })

/**
 * A grown-up heard these words go wrong, so one is enough to bring its lesson back. Those behind the most hard words come first, and of those the one
 * taught first, because later ones build on it. A hard tricky word is shown again as a missed one is. Nothing read well earns anything, and nothing
 * earned is taken away.
 */
function withHeard(record: ReadingRecord, { check, heard, hard, patterns, showing }: Extract<RecordEvent, { type: 'read to me' }>, catalog: Catalog, today: Day): ReadingRecord {
  const canBeOffered = offerable(record, catalog, showing, today)
  const waiting = canBeOffered.filter(({ wantsPractice }) => wantsPractice).length
  const times = (id: PatternId) => patterns.filter((one) => one === id).length
  const most = canBeOffered
    .filter(({ id, wantsPractice }) => !wantsPractice && patterns.includes(id))
    .sort((a, b) => times(b.id) - times(a.id))
    .slice(0, Math.max(0, MOST_WAITING_FOR_READ_TO_ME - waiting))
    .map(({ id }) => id)
  const after = withMisreading(record, most, today, MISREADINGS_FOR_PRACTICE)
  const withWords = hard.reduce((before, text) => {
    const word = trickyWordRecord(before, text)
    return word ? withTrickyWord(before, text, { ...word, wantsPractice: true, checkedOn: today }) : before
  }, after)
  return { ...withWords, readToMe: { ...record.readToMe, [check]: { on: today, heard, hard } } }
}

/** What the last reading of a story brought back and still waits, so that a mark after another reading can settle it. */
const stillBroughtBack = ({ patterns }: ReadingRecord, { broughtBack = [], lastReadOn }: Partial<StoryRecord> = {}): PatternId[] =>
  broughtBack.filter((id) => {
    const pattern = own(patterns, id)
    // A check on a later day would be a newer reason to practice.
    return pattern?.wantsPractice && pattern.broughtBackOn === lastReadOn && (pattern.checkedOn ?? '') <= lastReadOn!
  })

/**
 * The listener's mark decides whether what the story brought back stays. Someone who heard it read smoothly knows that the missed questions
 * say nothing about its patterns. The list is kept, because a listener may tap one mark and then another.
 */
function settleBroughtBack(record: ReadingRecord, id: StoryId, mark: ReadingMark, today: Day): ReadingRecord {
  const patterns = { ...record.patterns }
  for (const one of own(record.stories, id)?.broughtBack ?? []) {
    const before = own(patterns, one)
    if (!before) continue
    const { broughtBackOn: _day, ...pattern } = before
    patterns[one] = mark === 'smooth' ? { ...pattern, wantsPractice: false, misreadings: 0 } : { ...pattern, wantsPractice: true, broughtBackOn: today }
  }
  return { ...record, patterns }
}

function withMisreading(record: ReadingRecord, ids: readonly PatternId[], today: Day, times = 1): ReadingRecord {
  const patterns = { ...record.patterns }
  for (const id of new Set(ids)) {
    const before = own(patterns, id)
    if (!before) continue
    const misreadings = before.misreadings + times
    const bringsBack = misreadings >= MISREADINGS_FOR_PRACTICE
    patterns[id] = {
      ...before,
      misreadings,
      ...(bringsBack && { broughtBackOn: today }),
      wantsPractice: before.wantsPractice || bringsBack,
      readings: [],
    }
  }
  return { ...record, patterns }
}

function withPattern(record: ReadingRecord, id: PatternId, pattern: PatternRecord): ReadingRecord {
  return { ...record, patterns: { ...record.patterns, [id]: pattern } }
}

function withTrickyWord(record: ReadingRecord, text: string, word: TrickyWordRecord): ReadingRecord {
  return { ...record, trickyWordChecks: { ...record.trickyWordChecks, [text]: word } }
}

const without = (ids: readonly PatternId[], taken: readonly PatternId[] = []) => ids.filter((id) => !taken.includes(id))

/** Looks a key up without finding what every object inherits, such as `constructor`. */
export function own<T>(from: Record<string, T>, key: string): T | undefined {
  return Object.hasOwn(from, key) ? from[key] : undefined
}
