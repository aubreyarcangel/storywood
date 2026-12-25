import { useState } from 'react'
import { saving } from '../app/saving'
import { childrenLines } from '../content/lines'
import './children.css'

/** A name and Start. The new child is then the one who is reading. */
export function AddChildForm({ onAdded }: { onAdded: () => void }) {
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
