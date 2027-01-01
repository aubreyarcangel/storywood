import type { Catalog, PatternId } from './catalog'
import type { Answer } from './record'

/** However many patterns there are, the check ends here with what it has found by then. */
export const MOST_STARTING_QUESTIONS = 16
/** A word is never asked twice, so no pattern is asked about more often than it has words. */
export const MOST_ABOUT_ONE_PATTERN = 3
/**
 * How often a child gets a pattern right without having it. A blind guess among four words is right one time in four, and
 * hearing the first and last sounds helps a little even with close-sounding words. Lower, and more beginners start too far
 * ahead. Higher, and more strong readers start too early.
 */
const GUESSED_RIGHT = 0.35
/** How often a child misses a pattern they do have. */
const SLIPPED = 0.08
/**
 * How sure to be that a child has a pattern before calling it found, and of their place before ending early. Too low, and
 * lessons they need are skipped.
 */
const SURE_ENOUGH = 0.85
/**
 * How sure to be before a find is saved partway. What is saved is never taken back, so a few lucky guesses in a row must
 * not be enough. The later answers can still correct everything else.
 */
const SURE_ENOUGH_TO_SAVE = 0.98
/** After this many misses the check ends, unless the child has more right than missed. So a beginner is done soon. */
const MISSES_TO_STOP = 5
/** Sound that fails this often ends the check instead of asking for ever. */
const UNHEARD_TO_STOP = 3

export interface StartingCheckAnswer {
  pattern: PatternId
  answer: Answer
}

interface Finds {
  /** What the child has, as far as the answers so far can tell. A later answer can take one back. */
  found: PatternId[]
  /** Those of `found` that are sure enough to save at once. None is ever taken back. */
  certain: PatternId[]
}

export type StartingCheckStep = Finds &
  /** Ask a question on this pattern. `question` counts from 0 within the pattern, so each can be a different one. */
  ({ done: false; ask: PatternId; question: number } | { done: true })

/**
 * What the starting check does next, and what it has found so far. A child who leaves early keeps that. It is worked out
 * from every first answer so far, in order.
 *
 * Patterns are taught in order, so a child has a place in that order: they have what comes before it and not what comes
 * after. Every answer makes some places likelier, and the next question is about the pattern in the middle of those left.
 */
export function nextInStartingCheck(catalog: Catalog, answers: readonly StartingCheckAnswer[]): StartingCheckStep {
  const ids = catalog.patterns.filter(({ soundAlikes }) => !soundAlikes).map(({ id }) => id)
  const heard = answers.filter(({ answer }) => answer !== 'unheard')

  // Counted again after each answer, so that none is ever taken back.
  const everCertain = new Set(heard.flatMap((_, i) => foundIn(ids, heard.slice(0, i + 1), SURE_ENOUGH_TO_SAVE)))
  const nowFound = new Set(foundIn(ids, heard, SURE_ENOUGH))
  const certain = ids.filter((id) => everCertain.has(id))
  const found = ids.filter((id) => everCertain.has(id) || nowFound.has(id))

  const misses = heard.filter(({ answer }) => answer === 'missed').length
  const mostlyMissed = misses >= MISSES_TO_STOP && misses * 2 >= heard.length
  const outOfQuestions =
    mostlyMissed || heard.length >= MOST_STARTING_QUESTIONS || answers.length - heard.length >= UNHEARD_TO_STOP
  const left = withoutGap(ids, heard)
  const places = placesAfter(left, heard)
  if (outOfQuestions || settledPlace(places) !== undefined) return { done: true, found, certain }

  const askedAbout = (id: PatternId) => answers.filter(({ pattern }) => pattern === id).length
  // It starts at the first pattern and goes only so far past the last right answer, so a beginner meets nothing hard.
  const [furthest = -1] = rightPlaces(left, heard)
  const open = left.slice(0, furthest * 2 + 3).filter((id) => askedAbout(id) < MOST_ABOUT_ONE_PATTERN)
  // The answer that tells the most is on the pattern the child is as likely to have as not.
  const doubt = (id: PatternId) => Math.abs(chanceOf(places, left.indexOf(id)) - 0.5)
  const [ask] = open.sort((a, b) => doubt(a) - doubt(b))
  return ask === undefined ? { done: true, found, certain } : { done: false, ask, question: askedAbout(ask), found, certain }
}

/**
 * The patterns to place the child among. When their place is settled at a pattern they missed, that one may be only a gap,
 * so it is set aside and the check looks past it. It does this once.
 */
function withoutGap(ids: readonly PatternId[], heard: readonly StartingCheckAnswer[]): readonly PatternId[] {
  const place = settledPlace(placesAfter(ids, heard))
  const next = place === undefined ? undefined : ids[place]
  return next !== undefined && isMissed(next, heard) ? ids.filter((id) => id !== next) : ids
}

function settledPlace(places: readonly number[]): number | undefined {
  const place = places.findIndex((chance) => chance >= SURE_ENOUGH)
  return place === -1 ? undefined : place
}

/** Missed more often than not. */
function isMissed(id: PatternId, heard: readonly StartingCheckAnswer[]): boolean {
  const mine = heard.filter(({ pattern }) => pattern === id)
  return mine.filter(({ answer }) => answer === 'missed').length * 2 > mine.length
}

/** How likely each place is, from 0 for a child who has no pattern to the last for one who has them all. */
function placesAfter(ids: readonly PatternId[], heard: readonly StartingCheckAnswer[]): number[] {
  const about = heard.filter(({ pattern }) => ids.includes(pattern))
  const weights = Array.from({ length: ids.length + 1 }, (_, place) =>
    about.reduce((weight, { pattern, answer }) => {
      const right = ids.indexOf(pattern) < place ? 1 - SLIPPED : GUESSED_RIGHT
      return weight * (answer === 'right' ? right : 1 - right)
    }, 1),
  )
  const total = weights.reduce((sum, weight) => sum + weight, 0)
  return weights.map((weight) => weight / total)
}

/** How likely it is that the child has the pattern at `at`. */
const chanceOf = (places: readonly number[], at: number) => places.slice(at + 1).reduce((sum, chance) => sum + chance, 0)

/** Where the right answers are, furthest first. */
const rightPlaces = (ids: readonly PatternId[], heard: readonly StartingCheckAnswer[]) =>
  heard
    .filter(({ pattern, answer }) => answer === 'right' && ids.includes(pattern))
    .map(({ pattern }) => ids.indexOf(pattern))
    .sort((a, b) => b - a)

/**
 * Every pattern the child very likely has, most of them without being asked. Two right answers must be at a pattern or
 * beyond it, so one lucky guess finds nothing.
 */
function foundIn(all: readonly PatternId[], heard: readonly StartingCheckAnswer[], sureness: number): PatternId[] {
  const ids = withoutGap(all, heard)
  const places = placesAfter(ids, heard)
  const [, second = -1] = rightPlaces(ids, heard)
  return ids.filter((id, at) => at <= second && chanceOf(places, at) >= sureness && !isMissed(id, heard))
}
