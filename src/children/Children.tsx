import { useState } from 'react'
import type { Route } from '../app/route'
import { saving, useSaving } from '../app/saving'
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
        <h1>Who is reading?</h1>
        <AddChild onAdded={() => onGo({ place: 'starting-check' })} />
        <div className="row">
          {children.length > 0 && (
            <button type="button" className="quiet-button" onClick={() => setAdding(false)}>
              Go back
            </button>
          )}
          <GrownUps onGo={onGo} />
        </div>
        <SavingNotice />
      </main>
    )
  }

  return (
    <main className="screen">
      <h1>Who is reading?</h1>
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
        <button type="button" className="quiet-button" onClick={() => setAdding(true)}>
          Add a child
        </button>
        <GrownUps onGo={onGo} />
      </div>
      <SavingNotice />
    </main>
  )
}

function GrownUps({ onGo }: { onGo: (route: Route) => void }) {
  return (
    <button type="button" className="quiet-button" onClick={() => onGo({ place: 'grown-ups' })}>
      For grown-ups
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
        Name
        <input value={name} maxLength={30} autoComplete="off" onChange={(event) => setName(event.target.value)} />
      </label>
      <button type="submit" className="big-button">
        Start
      </button>
    </form>
  )
}
