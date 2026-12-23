import type { ReadingRecord, RecordEvent } from '../record'

/** What every activity is given. An activity never touches the reading record or the wood by itself. */
export interface ActivityProps {
  /** The child may arrive from anywhere, so work out what is ready from this. */
  record: ReadingRecord
  /** Report what happened, as it happens. `RecordEvent` says what to send and when. */
  report(event: RecordEvent): void
  /** Back to the wood. Nothing is lost by leaving early. */
  onLeave(): void
}
