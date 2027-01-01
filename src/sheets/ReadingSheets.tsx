import { useLayoutEffect, useMemo } from 'react'
import type { Route } from '../app/route'
import { patterns } from '../content'
import { mixedSheetFile, sheetLines } from '../content/lines'
import type { Grade } from '../content/types'
import { BackToWood } from '../ui/BackToWood'
import { GradeButtons } from '../wood/GradeButtons'
import { gradesOn } from '../wood/grades'
import { layOut } from './layout'
import { pdfOf } from './pdf'
import { PrintRow } from './PrintRow'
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

function OneSheet({ id, sheet, onGo }: { id: string; sheet: ReadingSheet; onGo: (route: Route) => void }) {
  return (
    <>
      <PrintRow name={id} pdf={() => pdfOf(layOut(sheet))}>
        <button type="button" className="quiet-button" onClick={() => onGo({ place: 'sheets' })}>
          {sheetLines.all}
        </button>
      </PrintRow>
      <SheetPage marks={layOut(sheet)} name={`${sheetLines.title}: ${[sheet.label, sheet.example].filter(Boolean).join(', ')}`} />
    </>
  )
}
