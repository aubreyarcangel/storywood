import { GRADES, type Grade, type Pattern } from '../content/types'
import type { Catalog } from '../record'

type Graded = Pick<Pattern, 'id' | 'grade'>

/** The grades that have a pattern, in school order. */
export const gradesIn = (patterns: readonly Graded[]): Grade[] => GRADES.filter((grade) => patterns.some((pattern) => pattern.grade === grade))

/** The grades to show. With nothing chosen, or nothing left of the choice, that is all of them, so the wood is never empty. */
export function gradesOn(patterns: readonly Graded[], chosen: readonly Grade[] | undefined): Grade[] {
  const all = gradesIn(patterns)
  const on = all.filter((grade) => chosen?.includes(grade))
  return on.length > 0 ? on : all
}

/** The choice after a tap on one grade, or `'last one'` when it is the only one showing and so stays. */
export function tapGrade(patterns: readonly Graded[], chosen: readonly Grade[] | undefined, tapped: Grade): Grade[] | undefined | 'last one' {
  const all = gradesIn(patterns)
  const before = gradesOn(patterns, chosen)
  const after = all.filter((grade) => before.includes(grade) !== (grade === tapped))
  if (after.length === 0) return 'last one'
  // Every grade is kept as no choice, so a grade added later shows too.
  return after.length === all.length ? undefined : after
}

/** What the lantern may suggest: only patterns that show, and their sentences. Stories always show. */
export const catalogShowing = (catalog: Catalog, shown: readonly Graded[]): Catalog => {
  const ids = new Set(shown.map(({ id }) => id))
  return { ...catalog, patterns: catalog.patterns.filter(({ id }) => ids.has(id)), sentences: catalog.sentences.filter(({ home }) => ids.has(home)) }
}
