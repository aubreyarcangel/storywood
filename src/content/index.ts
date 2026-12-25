import { lessonLinesApproved, splittingLinesApproved } from './lines'
import { wordsToMake } from './made-words'
import { allPatterns, allSentences } from './patterns'
import { allPieces, piecesApproved } from './pieces'
import { patternsShown } from './ready'
import type { Approval, Pattern, PatternId, Pieces, Word } from './types'

export { allPatterns, allSentences }
export { inKindOrder } from './made-words'

const isApproved = ({ approval }: { approval: Approval }) => approval === 'approved'
const visible = (content: { approval: Approval }) => __SHOW_DRAFTS__ || isApproved(content)

/** A pattern without the parts of it that are still drafts. */
export function withoutDraftParts(pattern: Pattern): Pattern {
  const { closeWords, teaching, splitting } = pattern
  return {
    ...pattern,
    closeWords: isApproved(closeWords) ? closeWords : { ...closeWords, sets: [] },
    teaching: teaching && isApproved(teaching) && lessonLinesApproved ? teaching : undefined,
    splitting: splitting && isApproved(splitting) && splittingLinesApproved ? splitting : undefined,
  }
}

/** What a child can see here, with patterns in the order they are taught. */
export const patterns: readonly Pattern[] = __SHOW_DRAFTS__ ? allPatterns : patternsShown(allPatterns, false).map(withoutDraftParts)
/** A sentence is approved by itself, and shown only with its pattern. */
export const sentences = allSentences.filter((sentence) => visible(sentence) && patterns.some(({ id }) => id === sentence.pattern))

const toMake = new Map(patterns.map((pattern) => [pattern.id, wordsToMake(pattern)]))
/** The words a child can make in this pattern. */
export const wordsIn = (id: PatternId): readonly Word[] => toMake.get(id) ?? []

export const findPattern = (id: PatternId): Pattern | undefined => patterns.find((pattern) => pattern.id === id)

export const pieces: Pieces = __SHOW_DRAFTS__ || piecesApproved ? allPieces : { who: [], places: [] }
