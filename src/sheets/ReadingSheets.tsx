import { useEffect, useLayoutEffect, useMemo, useState } from 'react'
import type { Route } from '../app/route'
import { patterns } from '../content'
import { mixedSheetFile, sheetLines } from '../content/lines'
import type { Grade } from '../content/types'
import { BackToWood } from '../ui/BackToWood'
import { giveFile } from '../ui/giveFile'
import { GradeButtons } from '../wood/GradeButtons'
import { gradesOn } from '../wood/grades'
import { pdfOf } from './pdf'
import { mixedSheets } from './mixed'
import { SheetPage } from './SheetPage'
import { sheetFor, type ReadingSheet } from './sheet'
import './sheets.css'

interface ReadingSheetsProps {
  id: string | undefined
  /** The grades the list shows. Undefined shows every grade. */
  grades: readonly Grade[] | undefined
  onGrades: (grades: readonly Grade[] | undefined) => void
  onGo: (route: Route) => void
  /** What the way out says, if not the wood. */
  back?: string | undefined
}

/** The list of reading sheets, or one of them with its Print button. For a grown-up. */
export function ReadingSheets({ id, grades, onGrades, onGo, back }: ReadingSheetsProps) {
  const sheet = useMemo(() => sheetCalled(id), [id])
  // The button that led here may have been far down its page, and the grade buttons and Print are at the top of these.
  useLayoutEffect(() => void scrollTo(0, 0), [id])
  return (
    <main className="screen sheets">
      <BackToWood onLeave={() => onGo({ place: 'wood' })} name={back} />
      {id !== undefined && sheet ? <OneSheet key={id} id={id} sheet={sheet} onGo={onGo} /> : <AllSheets grades={grades} onGrades={onGrades} onGo={onGo} />}
    </main>
  )
}

function sheetCalled(id: string | undefined): ReadingSheet | undefined {
  const pattern = patterns.find((one) => one.id === id)
  return pattern ? sheetFor(pattern) : mixedSheets.find((one) => one.id === id)?.sheet
}

function AllSheets({ grades, onGrades, onGo }: Omit<ReadingSheetsProps, 'id' | 'back'>) {
  const on = gradesOn(patterns, grades)
  const shows = ({ grade }: { grade: Grade }) => on.includes(grade)
  const mixed = mixedSheets.filter(shows)
  return (
    <>
      <h1>{sheetLines.title}</h1>
      <p>{sheetLines.about}</p>
      {mixed.length > 0 && <p>{mixedSheetFile.about}</p>}
      <GradeButtons patterns={patterns} chosen={grades} onChoose={onGrades} />
      <ul>
        {patterns.filter(shows).map(({ id, label, example }) => (
          <li key={id}>
            <button type="button" className="quiet-button" onClick={() => onGo({ place: 'sheets', id })}>
              <span>
                <b>{label}</b> {example.text !== label && example.text}
              </span>
            </button>
          </li>
        ))}
        {mixed.map(({ id, sheet }) => (
          <li key={id}>
            <button type="button" className="quiet-button" onClick={() => onGo({ place: 'sheets', id })}>
              <b>{sheet.label}</b>
            </button>
          </li>
        ))}
      </ul>
    </>
  )
}

/** Only an iPhone or iPad has `standalone`. Apps installed on other devices can print by themselves. */
const inHomeScreenApp = () => (navigator as { standalone?: boolean }).standalone === true

function OneSheet({ id, sheet, onGo }: { id: string; sheet: ReadingSheet; onGo: (route: Route) => void }) {
  const ready = useReadingFont()
  const shares = inHomeScreenApp()
  // A second share while the first is open is refused, and would become a download.
  const [sharing, setSharing] = useState(false)
  const print = async () => {
    if (!shares) return window.print()
    setSharing(true)
    try {
      await giveFile(new File([pdfOf(sheet)], `storywood-${id}.pdf`, { type: 'application/pdf' }))
    } finally {
      setSharing(false)
    }
  }
  return (
    <>
      <div className="row">
        <button type="button" className="quiet-button" disabled={!ready || sharing} onClick={() => void print()}>
          {sheetLines.print}
        </button>
        <button type="button" className="quiet-button" onClick={() => onGo({ place: 'sheets' })}>
          {sheetLines.all}
        </button>
      </div>
      {shares && <p>{sheetLines.shareThenPrint}</p>}
      <SheetPage sheet={sheet} name={`${sheetLines.title}: ${[sheet.label, sheet.example].filter(Boolean).join(', ')}`} />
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
