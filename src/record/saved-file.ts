import { GRADES, type Grade } from '../content/types'
import { earlier, isDay, type Day } from './day'
import type { AskedRecord, ChecksInARow, HeardRecord, LettersRecord, Misses, PatternRecord, ReadingRecord, SentenceRecord, StoryRecord, TrickyWordRecord, WrittenPage } from './record'

/** Raise this when an older app could not read what a newer one writes, and teach `readFile` the older shape. */
const VERSION = 1

export interface Child {
  id: string
  /** What the child is called on this device. It never leaves the device except in a backup a grown-up makes. */
  name: string
  addedOn: Day
  /** The grades their wood shows. Without it, every grade. Empty only while the letters are on: then the letter garden shows by itself. */
  grades?: readonly Grade[]
  /** The grades whose stories "More stories" lists in their treehouse. Without it, every grade. */
  storyGrades?: readonly Grade[]
  record: ReadingRecord
}

export interface SavedFile {
  children: Child[]
  /** The child who played last. */
  current?: string
  /** The grades whose reading sheets a grown-up wants to see. Without it, every grade. */
  sheetGrades?: readonly Grade[]
}

export type FileProblem = 'damaged' | 'from a newer app'

export function writeFile(file: SavedFile): string {
  return JSON.stringify({ app: 'storywood', version: VERSION, ...file })
}

/** Reads a saved or backup file. Anything of the wrong shape makes the whole file damaged: it is never half read. */
export function readFile(text: string): { file: SavedFile } | { problem: FileProblem } {
  try {
    const raw = object(JSON.parse(text))
    if (raw.app !== 'storywood' || !isCount(raw.version)) return { problem: 'damaged' }
    if (raw.version > VERSION) return { problem: 'from a newer app' }
    const children = list(raw.children).map(child)
    if (new Set(children.map((c) => c.id)).size !== children.length) return { problem: 'damaged' }
    const current = children.find((c) => c.id === raw.current)?.id
    const sheetGrades = grades(raw.sheetGrades)
    return { file: { children, ...(current && { current }), ...(sheetGrades && { sheetGrades }) } }
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof WrongShape) return { problem: 'damaged' }
    throw error
  }
}

/**
 * Moves any day after today back to today. A device clock set ahead and then put right would otherwise leave checks
 * waiting for a day that is months away.
 */
export function settleDays(record: ReadingRecord, today: Day): ReadingRecord {
  const settle = (day: Day) => earlier(day, today)
  const settleOptional = <K extends string>(key: K, day: Day | undefined) =>
    (day === undefined ? {} : { [key]: settle(day) }) as { [P in K]?: Day }
  const settleAsked = (asked: AskedRecord): AskedRecord => ({ ...asked, on: settle(asked.on), ...settleOptional('missedOn', asked.missedOn) })
  return {
    ...record,
    ...settleOptional('startingCheckOn', record.startingCheckOn),
    patterns: mapValues(record.patterns, (p) => ({
      ...p,
      metOn: settle(p.metOn),
      gapFrom: settle(p.gapFrom),
      ...settleOptional('finishedOn', p.finishedOn),
      ...settleOptional('practicedOn', p.practicedOn),
      ...settleOptional('checkedOn', p.checkedOn),
      ...settleOptional('mixedOn', p.mixedOn),
      ...settleOptional('broughtBackOn', p.broughtBackOn),
      ...settleOptional('knownOn', p.knownOn),
    })),
    sentences: mapValues(record.sentences, (s) => ({
      lastReadOn: settle(s.lastReadOn),
      ...settleOptional('rightOn', s.rightOn),
    })),
    stories: mapValues(record.stories, (s) => ({ ...s, finishedOn: settle(s.finishedOn), lastReadOn: settle(s.lastReadOn) })),
    trickyWords: mapValues(record.trickyWords, settle),
    ...(record.trickyWordChecks && {
      trickyWordChecks: mapValues(record.trickyWordChecks, (word) => ({
        ...word,
        gapFrom: settle(word.gapFrom),
        ...settleOptional('checkedOn', word.checkedOn),
        ...settleOptional('practicedOn', word.practicedOn),
      })),
    }),
    ...(record.wordsMade && { wordsMade: mapValues(record.wordsMade, settle) }),
    ...(record.pagesWritten && { pagesWritten: record.pagesWritten.map((page) => ({ ...page, on: settle(page.on) })) }),
    ...(record.checksInARow && { checksInARow: { ...record.checksInARow, on: settle(record.checksInARow.on) } }),
    ...(record.readToMe && { readToMe: mapValues(record.readToMe, (one) => ({ ...one, on: settle(one.on) })) }),
    ...(record.letters && {
      letters: {
        ...(record.letters.chosen && { chosen: { ...record.letters.chosen, on: settle(record.letters.chosen.on) } }),
        found: mapValues(record.letters.found, settle),
        finished: mapValues(record.letters.finished, settle),
        ...(record.letters.playedOn && { playedOn: mapValues(record.letters.playedOn, settle) }),
        ...(record.letters.asked && { asked: mapValues(record.letters.asked, settleAsked) }),
        ...(record.letters.reading && { reading: settleAsked(record.letters.reading) }),
      },
    }),
  }
}

class WrongShape extends Error {}

type Raw = Record<string, unknown>

function child(value: unknown): Child {
  const raw = object(value)
  const shown = grades(raw.grades)
  const storyGrades = grades(raw.storyGrades)
  return { id: text(raw.id), name: text(raw.name), addedOn: day(raw.addedOn), ...(shown && { grades: shown }), ...(storyGrades && { storyGrades }), record: readingRecord(raw.record) }
}

/** Only a choice of what to show, so a grade this app does not know is passed over. An empty choice was made on purpose. */
function grades(value: unknown): Grade[] | undefined {
  if (value === undefined) return undefined
  const written = list(value).map(text)
  const known = GRADES.filter((grade) => written.includes(grade))
  return known.length > 0 || written.length === 0 ? known : undefined
}

function readingRecord(value: unknown): ReadingRecord {
  const raw = object(value)
  return {
    ...optionalDay(raw, 'startingCheckOn'),
    patterns: mapValues(object(raw.patterns), patternRecord),
    sentences: mapValues(object(raw.sentences), sentenceRecord),
    stories: mapValues(object(raw.stories), storyRecord),
    bookmarks: object(raw.bookmarks),
    trickyWords: mapValues(object(raw.trickyWords), day),
    ...(raw.trickyWordChecks !== undefined && { trickyWordChecks: mapValues(object(raw.trickyWordChecks), trickyWordRecord) }),
    ...(raw.wordsMade !== undefined && { wordsMade: mapValues(object(raw.wordsMade), day) }),
    ...(raw.pagesWritten !== undefined && { pagesWritten: list(raw.pagesWritten).map(writtenPage) }),
    ...(raw.readAtPond !== undefined && { readAtPond: mapValues(object(raw.readAtPond), count) }),
    ...(raw.checksInARow !== undefined && { checksInARow: checksInARow(raw.checksInARow) }),
    ...(raw.letters !== undefined && { letters: lettersRecord(raw.letters) }),
    ...(raw.readToMe !== undefined && { readToMe: mapValues(object(raw.readToMe), heardRecord) }),
  }
}

/** Words and not a choice of them, because a newer app may know places and words that this one does not. */
function writtenPage(value: unknown): WrittenPage {
  const raw = object(value)
  return { id: text(raw.id), who: text(raw.who), relation: text(raw.relation), place: text(raw.place), on: day(raw.on) }
}

function lettersRecord(value: unknown): LettersRecord {
  const raw = object(value)
  return {
    ...(raw.chosen !== undefined && { chosen: choice(raw.chosen) }),
    found: mapValues(object(raw.found), day),
    finished: mapValues(object(raw.finished), day),
    ...(raw.playedOn !== undefined && { playedOn: mapValues(object(raw.playedOn), day) }),
    ...(raw.asked !== undefined && { asked: mapValues(object(raw.asked), askedRecord) }),
    ...(raw.reading !== undefined && { reading: askedRecord(raw.reading) }),
  }
}

function heardRecord(value: unknown): HeardRecord {
  const raw = object(value)
  if (raw.heard !== 'nothing' && raw.heard !== 'words' && raw.heard !== 'all') throw new WrongShape()
  return { on: day(raw.on), heard: raw.heard, hard: list(raw.hard).map(text) }
}

function askedRecord(value: unknown): AskedRecord {
  const raw = object(value)
  return { on: day(raw.on), misses: count(raw.misses), ...optionalDay(raw, 'missedOn') }
}

function choice(value: unknown): LettersRecord['chosen'] {
  const raw = object(value)
  return { on: day(raw.on), learning: yesOrNo(raw.learning) }
}

function checksInARow(value: unknown): ChecksInARow {
  const raw = object(value)
  return { on: day(raw.on), count: count(raw.count) }
}

function trickyWordRecord(value: unknown): TrickyWordRecord {
  const raw = object(value)
  return {
    steps: count(raw.steps),
    gapFrom: day(raw.gapFrom),
    ...optionalDay(raw, 'checkedOn'),
    ...optionalDay(raw, 'practicedOn'),
    wantsPractice: yesOrNo(raw.wantsPractice),
  }
}

function patternRecord(value: unknown): PatternRecord {
  const raw = object(value)
  if (raw.metBy !== 'lesson' && raw.metBy !== 'starting check') throw new WrongShape()
  return {
    metOn: day(raw.metOn),
    metBy: raw.metBy,
    ...optionalDay(raw, 'finishedOn'),
    ...optionalDay(raw, 'practicedOn'),
    ...optionalDay(raw, 'checkedOn'),
    ...optionalDay(raw, 'mixedOn'),
    ...optionalDay(raw, 'broughtBackOn'),
    steps: count(raw.steps),
    gapFrom: day(raw.gapFrom),
    passedCheck: yesOrNo(raw.passedCheck),
    ...optionalDay(raw, 'knownOn'),
    ...(raw.checks !== undefined && { checks: count(raw.checks) }),
    ...(raw.missedChecks !== undefined && { missedChecks: count(raw.missedChecks) }),
    ...(raw.missedInLesson !== undefined && { missedInLesson: list(raw.missedInLesson).map(text) }),
    ...(raw.alikesMet !== undefined && { alikesMet: list(raw.alikesMet).map(text) }),
    ...(raw.place !== undefined && { place: place(raw.place) }),
    wantsPractice: yesOrNo(raw.wantsPractice),
    readings: list(raw.readings).map(text),
    misreadings: count(raw.misreadings),
  }
}

function place(value: unknown): PatternRecord['place'] {
  const raw = object(value)
  return { on: day(raw.on), stepsDone: count(raw.stepsDone), ...(raw.chains !== undefined && { chains: list(raw.chains).map(count) }), ...(raw.twoMoves !== undefined && { twoMoves: list(raw.twoMoves).map(count) }), ...(raw.soundAlikes !== undefined && { soundAlikes: list(raw.soundAlikes).map(count) }), ...(raw.misses !== undefined && { misses: misses(raw.misses) }), ...(raw.missed !== undefined && { missed: list(raw.missed).map(text) }) }
}

function misses(value: unknown): Misses {
  const raw = object(value)
  return { pair: count(raw.pair), chain: count(raw.chain) }
}

function sentenceRecord(value: unknown): SentenceRecord {
  const raw = object(value)
  return { lastReadOn: day(raw.lastReadOn), ...optionalDay(raw, 'rightOn') }
}

function storyRecord(value: unknown): StoryRecord {
  const raw = object(value)
  return { finishedOn: day(raw.finishedOn), lastReadOn: day(raw.lastReadOn), ...(raw.broughtBack !== undefined && { broughtBack: list(raw.broughtBack).map(text) }) }
}

const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) >= 0

function expect<T>(value: unknown, test: (value: unknown) => value is T): T {
  if (!test(value)) throw new WrongShape()
  return value
}

const object = (value: unknown) =>
  expect(value, (v): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v))
const list = (value: unknown) => expect(value, (v): v is unknown[] => Array.isArray(v))
const text = (value: unknown) => expect(value, (v): v is string => typeof v === 'string')
const yesOrNo = (value: unknown) => expect(value, (v): v is boolean => typeof v === 'boolean')
const count = (value: unknown) => expect(value, isCount)
const day = (value: unknown) => expect(value, isDay)

function optionalDay<K extends string>(raw: Raw, key: K): { [P in K]?: Day } {
  return (raw[key] === undefined ? {} : { [key]: day(raw[key]) }) as { [P in K]?: Day }
}

function mapValues<T, U>(from: Record<string, T>, change: (value: T) => U): Record<string, U> {
  return Object.fromEntries(Object.entries(from).map(([key, value]) => [key, change(value)]))
}
