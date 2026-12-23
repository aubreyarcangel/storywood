import { allPatterns, allSentences } from './patterns'
import { allPieces, piecesApproved } from './pieces'
import type { Approval, Pattern, PatternId, Pieces, Sentence, SentenceId, Word } from './types'

const visible = (content: { approval: Approval }) => __SHOW_DRAFTS__ || content.approval === 'approved'

/** What a child can see here, with patterns in the order they are taught. */
export const patterns = allPatterns.filter(visible)
export const sentences = allSentences.filter(visible)

export const findPattern = (id: PatternId): Pattern | undefined => patterns.find((pattern) => pattern.id === id)
export const findSentence = (id: SentenceId): Sentence | undefined => sentences.find((sentence) => sentence.id === id)

export const pieces: Pieces = __SHOW_DRAFTS__ || piecesApproved ? allPieces : { who: [], places: [] }

/** The patterns these words use, in teaching order. */
export const patternsOf = (words: readonly Word[]): PatternId[] =>
  patterns.filter(({ sounds }) => words.some(({ parts }) => parts.some(({ sound }) => sounds.includes(sound)))).map(({ id }) => id)
