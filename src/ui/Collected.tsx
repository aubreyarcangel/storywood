import type { CSSProperties } from 'react'
import { wordsIn } from '../content'
import { collectedLine } from '../content/lines'
import type { PatternId } from '../content/types'
import { hasMade, type ReadingRecord } from '../record'
import './collected.css'

/** How many of a pattern's words the child has made, with a line of thread that is sewn a little further for each. */
export function Collected({ pattern, record }: { pattern: PatternId; record: ReadingRecord }) {
  const all = wordsIn(pattern)
  const made = all.filter(({ text }) => hasMade(record, text)).length
  return (
    <span className="collected" data-full={made === all.length || undefined}>
      <span>{collectedLine(made, all.length)}</span>
      <span className="collected-thread" style={{ '--share': made / all.length } as CSSProperties} aria-hidden="true" />
    </span>
  )
}
