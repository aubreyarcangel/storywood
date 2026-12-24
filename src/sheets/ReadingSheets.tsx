import { useEffect, useMemo, useState } from 'react'
import type { Route } from '../app/route'
import { patterns } from '../content'
import { sheetLines } from '../content/lines'
import type { Pattern } from '../content/types'
import { BackToWood } from '../ui/BackToWood'
import { giveFile } from '../ui/giveFile'
import { pdfOf } from './pdf'
import { Sheet } from './Sheet'
import { sheetFor } from './sheet'
import './sheets.css'

/** The list of reading sheets, or one of them with its Print button. For a grown-up. */
export function ReadingSheets({ pattern, onGo }: { pattern: Pattern | undefined; onGo: (route: Route) => void }) {
  return (
    <main className="screen sheets">
      <BackToWood onLeave={() => onGo({ place: 'wood' })} />
      {pattern ? <OneSheet key={pattern.id} pattern={pattern} onGo={onGo} /> : <AllSheets onGo={onGo} />}
    </main>
  )
}

function AllSheets({ onGo }: { onGo: (route: Route) => void }) {
  return (
    <>
      <h1>{sheetLines.title}</h1>
      <p>{sheetLines.about}</p>
      <ul>
        {patterns.map(({ id, label, example }) => (
          <li key={id}>
            <button type="button" className="quiet-button" onClick={() => onGo({ place: 'sheets', id })}>
              <span>
                <b>{label}</b> {example.text}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

const inHomeScreenApp = () => matchMedia('(display-mode: standalone)').matches

function OneSheet({ pattern, onGo }: { pattern: Pattern; onGo: (route: Route) => void }) {
  const sheet = useMemo(() => sheetFor(pattern), [pattern])
  const ready = useReadingFont()
  const shares = inHomeScreenApp()
  const print = () => {
    if (shares) void giveFile(new File([pdfOf(sheet)], `storywood-${pattern.id}.pdf`, { type: 'application/pdf' }))
    else window.print()
  }
  return (
    <>
      <div className="row">
        <button type="button" className="quiet-button" disabled={!ready} onClick={print}>
          {sheetLines.print}
        </button>
        <button type="button" className="quiet-button" onClick={() => onGo({ place: 'sheets' })}>
          {sheetLines.all}
        </button>
      </div>
      {shares && <p>{sheetLines.shareThenPrint}</p>}
      <Sheet sheet={sheet} name={`${sheetLines.title}: ${pattern.label}, ${pattern.example.text}`} />
    </>
  )
}

/** Whether the reading font is here. A sheet printed without it would have letters a child does not know, such as another *a*. */
function useReadingFont(): boolean {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let here = true
    const done = () => here && setReady(true)
    // Without a connection the font may never come, and another one is better than no sheet.
    void Promise.all(['400', '700'].map((weight) => document.fonts.load(`${weight} 40px Andika`))).then(done, done)
    return () => {
      here = false
    }
  }, [])
  return ready
}
