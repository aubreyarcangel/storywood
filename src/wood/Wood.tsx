import type { Route } from '../app/route'
import { patterns } from '../content'
import { hasMet } from '../record/record'
import type { ReadingRecord } from '../record/types'

/** PLACEHOLDER. The wood, its clearings, the lantern and the creatures are being designed separately. */
export function Wood({ record, onGo }: { record: ReadingRecord; onGo: (route: Route) => void }) {
  return (
    <main className="placeholder">
      <h1>Storywood</h1>
      {patterns.map((pattern) => (
        <button type="button" key={pattern.id} onClick={() => onGo({ place: 'pattern', id: pattern.id })}>
          <span className="reading">{pattern.example.text}</span>
          {hasMet(record, pattern.id) && <span className="visually-hidden">, met</span>}
        </button>
      ))}
      <button type="button" onClick={() => onGo({ place: 'treehouse' })}>
        Treehouse
      </button>
    </main>
  )
}
