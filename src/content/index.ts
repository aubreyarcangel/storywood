import { type Content, onLiveSite } from './live'
import { wordsToMake } from './made-words'
import { allPatterns, allSentences } from './patterns'
import { allPieces } from './pieces'
import type { Pattern, PatternId, Pieces, Word } from './types'

export { allPatterns, allSentences }
export { inKindOrder } from './made-words'

/** Stories have a module of their own, `stories.ts`. */
const written: Content = { patterns: allPatterns, sentences: allSentences, stories: [], pieces: allPieces }
const shown = __SHOW_DRAFTS__ ? written : onLiveSite(written)

/** What a child can see here, with patterns in the order they are taught. */
export const patterns = shown.patterns
export const sentences = shown.sentences
export const pieces: Pieces = shown.pieces

const toMake = new Map(patterns.map((pattern) => [pattern.id, wordsToMake(pattern)]))
/** The words a child can make in this pattern. */
export const wordsIn = (id: PatternId): readonly Word[] => toMake.get(id) ?? []

export const findPattern = (id: PatternId): Pattern | undefined => patterns.find((pattern) => pattern.id === id)
