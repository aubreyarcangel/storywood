import type { PatternId, Sentence } from '../../content/types'

export interface NextSentenceInput {
  sentences: readonly Sentence[]
  /** The pattern to practice first. */
  pattern: PatternId
  met: ReadonlySet<PatternId>
  /** When each sentence was last read, by id. Any number that grows with time. */
  lastRead: ReadonlyMap<string, number>
}

export interface NextSentence {
  sentence: Sentence
  /** False when the child has not met everything in it, so it is offered for reading with a grown-up. */
  ready: boolean
}

export function isReady(sentence: Sentence, met: ReadonlySet<PatternId>): boolean {
  return [sentence.pattern, ...sentence.needs].every((pattern) => met.has(pattern))
}

/** Unread from the pattern, then unread from any other, then whichever was read longest ago. */
export function nextSentence({ sentences, pattern, met, lastRead }: NextSentenceInput): NextSentence | undefined {
  const unread = (sentence: Sentence) => !lastRead.has(sentence.id)
  const longestAgo = (list: readonly Sentence[]) =>
    list.find(unread) ?? [...list].sort((a, b) => lastRead.get(a.id)! - lastRead.get(b.id)!)[0]

  const inPattern = sentences.filter((sentence) => sentence.pattern === pattern)
  const ready = sentences.filter((sentence) => isReady(sentence, met))
  const readyInPattern = ready.filter((sentence) => sentence.pattern === pattern)

  if (inPattern.length > 0 && readyInPattern.length === 0) {
    return { sentence: longestAgo(inPattern)!, ready: false }
  }
  const sentence = readyInPattern.find(unread) ?? longestAgo(ready)
  return sentence && { sentence, ready: true }
}
