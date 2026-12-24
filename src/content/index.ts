import { lessonLinesApproved, splittingLinesApproved } from './lines'
import { wordsToMake } from './made-words'
import { allPatterns, allSentences } from './patterns'
import { allPieces, piecesApproved } from './pieces'
import type { Approval, Pattern, PatternId, Pieces, Word } from './types'

export { allPatterns, allSentences }
export { inKindOrder } from './made-words'

const visible = (content: { approval: Approval }) => __SHOW_DRAFTS__ || content.approval === 'approved'

/** Every pattern before the first one that is not ready, so that a child never skips a lesson that later ones build on. */
export function withoutGaps<T>(inOrder: readonly T[], isReady: (one: T) => boolean): readonly T[] {
  const gap = inOrder.findIndex((one) => !isReady(one))
  return gap < 0 ? inOrder : inOrder.slice(0, gap)
}

/** What a child can see here, with patterns in the order they are taught. */
export const patterns: readonly Pattern[] = withoutGaps(allPatterns, (pattern) => __SHOW_DRAFTS__ || (visible(pattern) && !pattern.waitsFor))
  .map((pattern) => (visible(pattern.closeWords) ? pattern : { ...pattern, closeWords: { ...pattern.closeWords, sets: [] } }))
  .map((pattern) => (pattern.teaching && visible(pattern.teaching) && (__SHOW_DRAFTS__ || lessonLinesApproved) ? pattern : { ...pattern, teaching: undefined }))
  .map((pattern) => (pattern.splitting && visible(pattern.splitting) && (__SHOW_DRAFTS__ || splittingLinesApproved) ? pattern : { ...pattern, splitting: undefined }))
/** A sentence is approved by itself, and shown only with its pattern. */
export const sentences = allSentences.filter((sentence) => visible(sentence) && patterns.some(({ id }) => id === sentence.pattern))

const toMake = new Map(patterns.map((pattern) => [pattern.id, wordsToMake(pattern)]))
/** The words a child can make in this pattern. */
export const wordsIn = (id: PatternId): readonly Word[] => toMake.get(id) ?? []

export const findPattern = (id: PatternId): Pattern | undefined => patterns.find((pattern) => pattern.id === id)

export const pieces: Pieces = __SHOW_DRAFTS__ || piecesApproved ? allPieces : { who: [], places: [] }
