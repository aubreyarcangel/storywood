import { sentences as standInSentences } from './stand-in/sentences'
import { shortA } from './stand-in/short-a'
import type { Approval, Pattern, PatternId, Sentence, Pieces, SentenceId, Word } from './types'
import { piecesApproval, writtenPieces, writtenSentences } from './written'

const visible = (content: { approval: Approval }) => __SHOW_DRAFTS__ || content.approval === 'approved'

/** Everything written so far, drafts too, with patterns in the order they are taught. */
export const allPatterns: readonly Pattern[] = [shortA]
export const allSentences: readonly Sentence[] = [...writtenSentences, ...standInSentences]

/** What a child can see here. */
export const patterns = allPatterns.filter(visible)
export const sentences = allSentences.filter(visible)

export const findPattern = (id: PatternId): Pattern | undefined => patterns.find((pattern) => pattern.id === id)
export const findSentence = (id: SentenceId): Sentence | undefined => sentences.find((sentence) => sentence.id === id)
export const allPieces: Pieces = writtenPieces

/** What pictures and silly sentences are made of. */
export const pieces: Pieces = visible({ approval: piecesApproval }) ? writtenPieces : { who: [], places: [] }

/** The patterns these words use, in teaching order. */
export const patternsOf = (words: readonly Word[]): PatternId[] =>
  patterns.filter(({ sounds }) => words.some(({ parts }) => parts.some(({ sound }) => sounds.includes(sound)))).map(({ id }) => id)
