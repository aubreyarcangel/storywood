import { Fragment, useRef, useState } from 'react'
import type { Route } from '../app/route'
import { saving } from '../app/saving'
import { canTheyRead, letterStartLines } from '../content/letter-start'
import { showsLetters } from '../content/letters'
import { childrenLines, skipLines } from '../content/lines'
import './children.css'

/**
 * A name, and whether the child reads yet, which says where they begin. The new child is then the one who is reading.
 * A site without the letters has Start in place of the question.
 */
export function AddChildForm({ onGo }: { onGo: (route: Route) => void }) {
  const [name, setName] = useState('')
  const field = useRef<HTMLInputElement>(null)

  function begin(reads: boolean) {
    saving.addChild(name.trim())
    if (!reads) saving.record({ type: 'letters chosen', learning: true })
    onGo({ place: reads ? 'starting-check' : 'letter-check' })
  }

  /** Nothing is asked, neither words nor letters. The starting check can still be had from the page for grown-ups. */
  function skip() {
    saving.addChild(name.trim())
    onGo({ place: 'wood' })
  }

  return (
    <form
      className="add-child"
      onSubmit={(event) => {
        event.preventDefault()
        // The keyboard's own Go cannot answer the question. It puts the keyboard away, so that the answers show.
        if (showsLetters) field.current?.blur()
        else begin(true)
      }}
    >
      <label>
        {childrenLines.name}
        <input ref={field} value={name} maxLength={30} autoComplete="off" onChange={(event) => setName(event.target.value)} />
      </label>
      {showsLetters ? (
        <div className="can-they-read" role="group" aria-labelledby="can-they-read">
          <p id="can-they-read">{canTheyRead(name.trim()).map((piece, i) => (i % 2 ? <b key={i}>{piece}</b> : <Fragment key={i}>{piece}</Fragment>))}</p>
          <div className="row">
            <button type="button" className="big-button" onClick={() => begin(false)}>
              {letterStartLines.notYet}
            </button>
            <button type="button" className="big-button" onClick={() => begin(true)}>
              {letterStartLines.yes}
            </button>
            <button type="button" className="big-button" onClick={() => begin(false)}>
              {letterStartLines.notSure}
            </button>
          </div>
        </div>
      ) : (
        <button type="submit" className="big-button">
          {childrenLines.start}
        </button>
      )}
      {skipLines && (
        <button type="button" className="quiet-button" onClick={skip}>
          {skipLines.toWood}
        </button>
      )}
    </form>
  )
}
