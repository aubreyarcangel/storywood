import { sentences as standInSentences } from './stand-in/sentences'
import { shortA } from './stand-in/short-a'
import type { Approval, Pattern, PatternId, Sentence, SentenceId } from './types'

const visible = (content: { approval: Approval }) => __SHOW_DRAFTS__ || content.approval === 'approved'

/** Everything written so far, drafts too, with patterns in the order they are taught. */
export const allPatterns: readonly Pattern[] = [shortA]
export const allSentences: readonly Sentence[] = standInSentences

/** What a child can see here. */
export const patterns = allPatterns.filter(visible)
export const sentences = allSentences.filter(visible)

export const findPattern = (id: PatternId): Pattern | undefined => patterns.find((pattern) => pattern.id === id)
export const findSentence = (id: SentenceId): Sentence | undefined => sentences.find((sentence) => sentence.id === id)
