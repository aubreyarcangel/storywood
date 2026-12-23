import type { Answer, ReadingRecord } from '../record/types'

/** What every activity is given. An activity never touches the reading record or the wood by itself. */
export interface ActivityProps {
  /** The child may arrive from anywhere, so work out what is ready from this. */
  record: ReadingRecord
  /** Report the first answer to a question the child could hear. */
  onAnswer(answer: Answer): void
  /** The child reached the end. The activity can stay on screen until they leave. */
  onFinish(): void
  /** Back to the wood. Nothing is lost by leaving early. */
  onLeave(): void
}
