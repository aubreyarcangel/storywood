import { progressLine } from '../content/lines'
import './trail.css'

/** How far along the child is: one dot for each step, with no numbers to read. */
export function Trail({ done, of, name }: { done: number; of: number; name: 'steps' | 'questions' }) {
  return (
    <ol className="trail" role="img" aria-label={progressLine(name, Math.min(done, of), of)}>
      {Array.from({ length: of }, (_, i) => (
        <li key={i} data-done={i < done || undefined} data-now={i === done || undefined} />
      ))}
    </ol>
  )
}
