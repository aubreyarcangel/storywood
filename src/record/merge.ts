import { earlier, later, type Day } from './day'
import { missesInARow, own, type AskedRecord, type ChecksInARow, type HeardRecord, type LettersRecord, type PatternRecord, type ReadingRecord, type TrickyWordRecord, type WrittenPage } from './record'

/**
 * Joins two copies of one child's record, such as this device's and a backup's. Everything earned in either is kept.
 * The order of the two makes no difference to what is earned.
 */
export function mergeRecords(a: ReadingRecord, b: ReadingRecord): ReadingRecord {
  const startingCheckOn = pick(earlier, a.startingCheckOn, b.startingCheckOn)
  return {
    ...(startingCheckOn && { startingCheckOn }),
    patterns: mergeEach(a.patterns, b.patterns, mergePatterns),
    sentences: mergeSentences(a.sentences, b.sentences),
    stories: mergeEach(a.stories, b.stories, (x, y) => ({
      // What a reading brought back goes with that reading.
      ...(y.lastReadOn > x.lastReadOn ? y : x),
      finishedOn: earlier(x.finishedOn, y.finishedOn),
    })),
    bookmarks: { ...b.bookmarks, ...a.bookmarks },
    trickyWords: mergeEach(a.trickyWords, b.trickyWords, earlier),
    ...((a.trickyWordChecks || b.trickyWordChecks) && {
      trickyWordChecks: mergeEach(a.trickyWordChecks ?? {}, b.trickyWordChecks ?? {}, mergeTrickyWords),
    }),
    ...((a.wordsMade || b.wordsMade) && { wordsMade: mergeEach(a.wordsMade ?? {}, b.wordsMade ?? {}, earlier) }),
    ...((a.pagesWritten || b.pagesWritten) && { pagesWritten: mergePages(a.pagesWritten ?? [], b.pagesWritten ?? []) }),
    ...((a.readAtPond || b.readAtPond) && { readAtPond: mergeEach(a.readAtPond ?? {}, b.readAtPond ?? {}, Math.max) }),
    ...((a.checksInARow || b.checksInARow) && { checksInARow: latestChecks(a.checksInARow, b.checksInARow) }),
    ...((a.letters || b.letters) && { letters: mergeLetters(a.letters, b.letters) }),
    ...((a.readToMe || b.readToMe) && { readToMe: mergeEach(a.readToMe ?? {}, b.readToMe ?? {}, latestHeard) }),
  }
}

/** Every page of both, oldest first. Those of one day keep the order each copy has them in. */
function mergePages(a: readonly WrittenPage[], b: readonly WrittenPage[]): readonly WrittenPage[] {
  const inA = new Set(a.map(({ id }) => id))
  return [...a, ...b.filter(({ id }) => !inA.has(id))].sort((x, y) => (x.on < y.on ? -1 : x.on > y.on ? 1 : 0))
}

/** The one read more lately says when, and its place in the order says what was read after what that day. */
function mergeSentences(a: ReadingRecord['sentences'], b: ReadingRecord['sentences']): ReadingRecord['sentences'] {
  const merged = mergeEach(a, b, (x, y) => {
    const rightOn = pick(earlier, x.rightOn, y.rightOn)
    return { lastReadOn: later(x.lastReadOn, y.lastReadOn), ...(rightOn && { rightOn }) }
  })
  const placeIn = (sentences: ReadingRecord['sentences']) => new Map(Object.keys(sentences).map((id, place) => [id, place]))
  const [inA, inB] = [placeIn(a), placeIn(b)]
  const place = (id: string) => {
    const [x, y] = [own(a, id), own(b, id)]
    if (x && y && x.lastReadOn === y.lastReadOn) return Math.max(inA.get(id)!, inB.get(id)!)
    return x && (!y || x.lastReadOn > y.lastReadOn) ? inA.get(id)! : inB.get(id)!
  }
  return Object.fromEntries(
    Object.entries(merged).sort(([p, x], [q, y]) => (x.lastReadOn < y.lastReadOn ? -1 : x.lastReadOn > y.lastReadOn ? 1 : place(p) - place(q))),
  )
}

function mergeLetters(a?: LettersRecord, b?: LettersRecord): LettersRecord {
  const chosen = latestChoice(a?.chosen, b?.chosen)
  return {
    ...(chosen && { chosen }),
    found: mergeEach(a?.found ?? {}, b?.found ?? {}, earlier),
    finished: mergeEach(a?.finished ?? {}, b?.finished ?? {}, earlier),
    ...((a?.playedOn || b?.playedOn) && { playedOn: mergeEach(a?.playedOn ?? {}, b?.playedOn ?? {}, later) }),
    ...((a?.asked || b?.asked) && { asked: mergeEach(a?.asked ?? {}, b?.asked ?? {}, latestAsked) }),
    ...((a?.reading || b?.reading) && { reading: a?.reading && b?.reading ? latestAsked(a.reading, b.reading) : (a?.reading ?? b?.reading)! }),
  }
}

/** The one heard last. Of two on one day, the one with more hard words, so that none is lost. */
const latestHeard = (a: HeardRecord, b: HeardRecord): HeardRecord => (b.on > a.on || (b.on === a.on && (b.hard.length > a.hard.length || (b.hard.length === a.hard.length && b.hard.join() > a.hard.join()))) ? b : a)

/** The one asked last knows how it stands. Of two on one day, the one with more misses, so that the child gets help. */
const latestAsked = (a: AskedRecord, b: AskedRecord): AskedRecord => (b.on > a.on || (b.on === a.on && missesInARow(b) > missesInARow(a)) ? b : a)

/** What a grown-up said last. Of two on one day, that the child is done with letters, so that a reader is not sent back. */
function latestChoice(a: LettersRecord['chosen'], b: LettersRecord['chosen']): LettersRecord['chosen'] {
  if (!a || !b) return a ?? b
  return b.on > a.on || (b.on === a.on && a.learning) ? b : a
}

/** The later day's, and the longer of two on the same day. */
function latestChecks(a?: ChecksInARow, b?: ChecksInARow): ChecksInARow | undefined {
  if (!a || !b) return a ?? b
  return b.on > a.on || (b.on === a.on && b.count > a.count) ? b : a
}

/** The one with more steps, or with the later last step. */
const furthestOf = <T extends { steps: number; gapFrom: Day }>(a: T, b: T): T =>
  b.steps > a.steps || (b.steps === a.steps && b.gapFrom > a.gapFrom) ? b : a

function mergeTrickyWords(a: TrickyWordRecord, b: TrickyWordRecord): TrickyWordRecord {
  const checkedOn = pick(later, a.checkedOn, b.checkedOn)
  const practicedOn = pick(later, a.practicedOn, b.practicedOn)
  return {
    ...furthestOf(a, b),
    wantsPractice: latestTried(a, b).wantsPractice,
    ...(checkedOn && { checkedOn }),
    ...(practicedOn && { practicedOn }),
  }
}

type Tried = Pick<TrickyWordRecord, 'checkedOn' | 'practicedOn' | 'wantsPractice'> & Pick<PatternRecord, 'broughtBackOn'>

/** The one asked, brought back by misreading, or practiced last. A miss on the same day wins, so that the child sees it again. */
function latestTried<T extends Tried>(a: T, b: T): T {
  const lastTry = ({ checkedOn = '', practicedOn = '', broughtBackOn = '' }: Tried) => [checkedOn, practicedOn, broughtBackOn].sort().at(-1)!
  if (lastTry(a) === lastTry(b)) {
    // The same misses in both, and practice after them in one.
    if (a.checkedOn === b.checkedOn && a.broughtBackOn === b.broughtBackOn && a.practicedOn !== b.practicedOn) return (a.practicedOn ?? '') > (b.practicedOn ?? '') ? a : b
    return a.wantsPractice ? a : b
  }
  return lastTry(a) > lastTry(b) ? a : b
}

/** Found or counted as met, and nothing done with it since. */
const isUntouched = (p: PatternRecord) =>
  p.metBy === 'starting check' && p.steps === 0 && !p.finishedOn && !p.practicedOn && !p.checkedOn && p.readings.length === 0

function mergePatterns(a: PatternRecord, b: PatternRecord): PatternRecord {
  // What the child really did says more than a record that was only made for them, however new that one is.
  const furthest = isUntouched(a) === isUntouched(b) ? furthestOf(a, b) : isUntouched(a) ? b : a
  const finishedOn = pick(earlier, a.finishedOn, b.finishedOn)
  const knownOn = pick(earlier, a.knownOn, b.knownOn)
  const practicedOn = pick(later, a.practicedOn, b.practicedOn)
  const checkedOn = pick(later, a.checkedOn, b.checkedOn)
  const mixedOn = pick(later, a.mixedOn, b.mixedOn)
  const broughtBackOn = pick(later, a.broughtBackOn, b.broughtBackOn)
  // The last check says how many were missed in a row. A pass in it leaves none, and so does reading that stood in for one since.
  const [x, y] = [a.checkedOn ?? '', b.checkedOn ?? '']
  const missedChecks = a.steps !== b.steps && x === y ? furthest.missedChecks : x === y ? Math.max(a.missedChecks ?? 0, b.missedChecks ?? 0) : (x > y ? a : b).missedChecks
  const { missedChecks: _count, missedInLesson: _lesson, ...rest } = furthest
  const missedInLesson = (a.practicedOn ?? '') > (b.practicedOn ?? '') ? a.missedInLesson : (b.practicedOn ?? '') > (a.practicedOn ?? '') ? b.missedInLesson : (a.missedInLesson ?? b.missedInLesson)
  return {
    ...rest,
    ...(missedChecks && { missedChecks }),
    ...(missedInLesson && { missedInLesson }),
    ...((a.alikesMet || b.alikesMet) && { alikesMet: [...new Set([...(a.alikesMet ?? []), ...(b.alikesMet ?? [])])].sort() }),
    // As far along in both, so the last try says whether it wants practice.
    wantsPractice: a.steps === b.steps ? latestTried(a, b).wantsPractice : furthest.wantsPractice,
    metOn: earlier(a.metOn, b.metOn),
    passedCheck: a.passedCheck || b.passedCheck,
    ...(finishedOn && { finishedOn }),
    ...(knownOn && { knownOn }),
    ...(practicedOn && { practicedOn }),
    ...(checkedOn && { checkedOn }),
    ...(mixedOn && { mixedOn }),
    ...(broughtBackOn && { broughtBackOn }),
    ...((a.checks || b.checks) && { checks: Math.max(a.checks ?? 0, b.checks ?? 0) }),
  }
}

function pick(choose: (x: Day, y: Day) => Day, a?: Day, b?: Day): Day | undefined {
  return a && b ? choose(a, b) : (a ?? b)
}

function mergeEach<T>(a: Record<string, T>, b: Record<string, T>, join: (x: T, y: T) => T): Record<string, T> {
  const merged = { ...a }
  for (const [key, value] of Object.entries(b)) {
    const mine = own(a, key)
    merged[key] = mine === undefined ? value : join(mine, value)
  }
  return merged
}
