/** A question waiting to be asked. `again` marks one that has come back after a miss. */
export interface Waiting<Q> {
  question: Q
  again: boolean
}

export const firstAsking = <Q>(questions: readonly Q[]): Waiting<Q>[] =>
  questions.map((question) => ({ question, again: false }))

/** Moves past the question in front. A miss comes back once, after the others. */
export function moveOn<Q>([now, ...rest]: readonly Waiting<Q>[], missed: boolean): Waiting<Q>[] {
  return now && missed && !now.again ? [...rest, { question: now.question, again: true }] : rest
}
