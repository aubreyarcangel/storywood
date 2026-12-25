import { useState } from 'react'
import type { Route } from '../app/route'
import { saving, useSaving } from '../app/saving'
import { childrenLines } from '../content/lines'
import { nameOf } from './nameOf'
import { SavingNotice } from './SavingNotice'
import './children.css'

/** Who is reading? The first thing on a new device, and the way to change child after that. */
export function Children({ onGo }: { onGo: (route: Route) => void }) {
  const { children, current } = useSaving()
  const [adding, setAdding] = useState(false)

  if (adding || children.length === 0) {
    return (
      <main className="screen">
        <h1>{childrenLines.whoIsReading}</h1>
        <AddChild onAdded={() => onGo({ place: 'starting-check' })} />
        <div className="row">
          {children.length > 0 && (
            // The keys keep "Add a child" and this from being one button to React, which the second tap of a double tap would press.
            <button type="button" key="back" className="quiet-button" onClick={() => setAdding(false)}>
              {childrenLines.goBack}
            </button>
          )}
          <GrownUps key="adding" onGo={onGo} />
        </div>
        <SavingNotice />
        {/* Before play starts, because the browser and the home screen keep separate progress. */}
        {children.length === 0 && !matchMedia('(display-mode: standalone)').matches && <p>{childrenLines.keepSafe}</p>}
      </main>
    )
  }

  return (
    <main className="screen">
      <h1>{childrenLines.whoIsReading}</h1>
      <div className="row">
        {children.map((child) => (
          <button
            type="button"
            key={child.id}
            className="child-button"
            aria-current={child.id === current?.id}
            onClick={() => {
              saving.chooseChild(child.id)
              onGo({ place: 'wood' })
            }}
          >
            {nameOf(child)}
          </button>
        ))}
      </div>
      <div className="row">
        <button type="button" key="add" className="quiet-button" onClick={() => setAdding(true)}>
          {childrenLines.add}
        </button>
        <GrownUps key="choosing" onGo={onGo} />
      </div>
      <SavingNotice />
    </main>
  )
}

function GrownUps({ onGo }: { onGo: (route: Route) => void }) {
  return (
    <button type="button" className="quiet-button" onClick={() => onGo({ place: 'grown-ups' })}>
      {childrenLines.grownUps}
    </button>
  )
}

function AddChild({ onAdded }: { onAdded: () => void }) {
  const [name, setName] = useState('')
  return (
    <form
      className="add-child"
      onSubmit={(event) => {
        event.preventDefault()
        saving.addChild(name.trim())
        onAdded()
      }}
    >
      <label>
        {childrenLines.name}
        <input value={name} maxLength={30} autoComplete="off" onChange={(event) => setName(event.target.value)} />
      </label>
      <button type="submit" className="big-button">
        {childrenLines.start}
      </button>
    </form>
  )
}
