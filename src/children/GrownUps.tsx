import { useEffect, useState } from 'react'
import { addressOf, type Route } from '../app/route'
import { Heard } from '../activities/read-to-me/Heard'
import { saving, useSaving } from '../app/saving'
import { helping } from '../content/helping'
import { homepage } from '../content/homepage'
import { letterStartLines } from '../content/letter-start'
import { showsLetters } from '../content/letters'
import { childrenLines, sheetLines, showSheets } from '../content/lines'
import { readToMeChecks, readToMeLines } from '../content/read-to-me'
import { areLettersOn, type Child, hasMet, knowsLetters, own } from '../record'
import { BackToWood } from '../ui/BackToWood'
import { giveFile } from '../ui/giveFile'
import { AddChildForm } from './AddChildForm'
import { HowItIsGoing } from './HowItIsGoing'
import { nameOf } from './nameOf'
import { SavingNotice } from './SavingNotice'
import './children.css'

/** How each child is doing, names, adding and removing a child, and the backup file. */
export function GrownUps({ onLeave, onGo, back }: { onLeave: () => void; onGo: (route: Route) => void; back?: string | undefined }) {
  const { children } = useSaving()
  const [adding, setAdding] = useState(false)
  const [formsTurned, setFormsTurned] = useState(0)
  // It opens at its top, however far down the screen before was.
  useEffect(() => {
    scrollTo(0, 0)
  }, [])
  // The buttons below move when a form opens or closes or a child goes, so they wait as new ones do, or a double tap on Cancel would press one.
  const moved = `${adding} ${formsTurned} ${children.length}`
  return (
    <main className="screen grown-ups">
      <BackToWood onLeave={onLeave} name={back} />
      <h1>For grown-ups</h1>
      <SavingNotice />
      <section>
        <h2>Children</h2>
        {children.length === 0 && <p>No children yet.</p>}
        <ul className="children">
          {children.map((child) => (
            <ChildRow key={child.id} child={child} moved={moved} onFormTurned={() => setFormsTurned((turned) => turned + 1)} onGo={onGo} />
          ))}
        </ul>
        {adding ? (
          <div className="another-child">
            <AddChildForm onGo={onGo} />
            <button type="button" className="quiet-button" onClick={() => setAdding(false)}>
              Cancel
            </button>
          </div>
        ) : (
          <button type="button" data-showing={moved} className="quiet-button another-child" onClick={() => setAdding(true)}>
            {childrenLines.add}
          </button>
        )}
      </section>
      {helping && (
        <section>
          <h2>{helping.title}</h2>
          <ul className="helping">
            {helping.tips.map((tip) => (
              <li key={tip.do}>
                <strong>{tip.do}</strong> {tip.how}
              </li>
            ))}
          </ul>
        </section>
      )}
      {showSheets && (
        <section>
          <h2>{sheetLines.title}</h2>
          <p>{sheetLines.about}</p>
          <button type="button" data-showing={moved} className="quiet-button" onClick={() => onGo({ place: 'sheets' })}>
            {sheetLines.open}
          </button>
        </section>
      )}
      <Backup hasChildren={children.length > 0} moved={moved} />
      <section className="row">
        {homepage && (
          <a className="quiet-link" data-showing={moved} href={addressOf({ place: 'about' })}>
            {homepage.about}
          </a>
        )}
        <a className="quiet-link" data-showing={moved} href="/privacy">
          Privacy policy
        </a>
      </section>
    </main>
  )
}

function ChildRow({ child, moved, onFormTurned, onGo }: { child: Child; moved: string; onFormTurned: () => void; onGo: (route: Route) => void }) {
  const [doing, setDoing] = useState<'nothing' | 'renaming' | 'removing'>('nothing')
  const turnTo = (next: typeof doing) => {
    setDoing(next)
    onFormTurned()
  }
  const close = () => turnTo('nothing')
  return (
    <li>
      <h3>{nameOf(child)}</h3>
      <Listen child={child} moved={moved} onGo={onGo} />
      <HowItIsGoing child={child} />
      <div className="row">
        <button type="button" data-showing={moved} className="quiet-button" onClick={() => turnTo('renaming')}>
          Rename
        </button>
        <button type="button" data-showing={moved} className="quiet-button" onClick={() => turnTo('removing')}>
          Remove
        </button>
        {!child.record.startingCheckOn && (
          <button
            type="button"
            data-showing={moved}
            className="quiet-button"
            onClick={() => {
              saving.chooseChild(child.id)
              onGo({ place: 'starting-check' })
            }}
          >
            Find where to start
          </button>
        )}
        {showsLetters && <Letters child={child} onGo={onGo} />}
      </div>
      {doing === 'renaming' && <Rename child={child} onClose={close} />}
      {doing === 'removing' && <Remove child={child} onClose={close} />}
    </li>
  )
}

/** What was heard the last time, and the next check that is ready. Each is offered once, because its words are new only once. */
function Listen({ child, moved, onGo }: { child: Child; moved: string; onGo: (route: Route) => void }) {
  const { readToMe = {}, trickyWords } = child.record
  const heard = readToMeChecks.filter(({ id }) => own(readToMe, id)).sort((a, b) => (readToMe[a.id]!.on < readToMe[b.id]!.on ? 1 : -1))[0]
  const next = readToMeChecks.find((check) => !own(readToMe, check.id) && check.patterns.every((id) => hasMet(child.record, id)) && check.trickyWords.every((word) => own(trickyWords, word)))
  if (!heard && !next) return null
  return (
    <section className="listen">
      <h4>{readToMeLines.title}</h4>
      {heard && <Heard check={heard} record={child.record} />}
      {next && (
        <>
          <p>{readToMeLines.about}</p>
          <button
            type="button"
            data-showing={moved}
            className="quiet-button"
            onClick={() => {
              saving.chooseChild(child.id)
              onGo({ place: 'read-to-me', id: next.id })
            }}
          >
            {readToMeLines.open}
          </button>
        </>
      )}
    </section>
  )
}

/** Turns learning letters on or off later. Nothing the child has done is lost either way. */
function Letters({ child, onGo }: { child: Child; onGo: (route: Route) => void }) {
  // The same as the abc button in the wood goes by, so that the two always agree.
  const learning = areLettersOn(child.record)
  const known = knowsLetters(child.record)
  return (
    <button
      type="button"
      className="quiet-button"
      onClick={() => {
        saving.chooseChild(child.id)
        saving.record({ type: 'letters chosen', learning: !learning })
        onGo(learning ? { place: 'wood' } : { place: known ? 'letter-garden' : 'letter-check' })
      }}
    >
      {learning ? letterStartLines.stop : letterStartLines.start}
    </button>
  )
}

function Rename({ child, onClose }: { child: Child; onClose: () => void }) {
  const [name, setName] = useState(child.name)
  return (
    <form
      className="row"
      onSubmit={(event) => {
        event.preventDefault()
        saving.renameChild(child.id, name.trim())
        onClose()
      }}
    >
      <label>
        New name
        <input value={name} maxLength={30} autoComplete="off" onChange={(event) => setName(event.target.value)} />
      </label>
      <button type="submit" className="quiet-button">
        Save name
      </button>
      <button type="button" className="quiet-button" onClick={onClose}>
        Cancel
      </button>
    </form>
  )
}

/** Typing a word first keeps a curious child from removing someone's progress with two taps. */
function Remove({ child, onClose }: { child: Child; onClose: () => void }) {
  const [typed, setTyped] = useState('')
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        saving.removeChild(child.id)
      }}
    >
      <p>
        This removes everything {nameOf(child)} has learned and earned on this device. It can only come back from a backup, so
        save one first.
      </p>
      <div className="row">
        <label>
          Type “remove” to go on
          <input value={typed} autoComplete="off" autoCapitalize="none" onChange={(event) => setTyped(event.target.value)} />
        </label>
        <button type="submit" className="quiet-button" disabled={typed.trim().toLowerCase() !== 'remove'}>
          Remove {nameOf(child)}
        </button>
        <button type="button" className="quiet-button" onClick={onClose}>
          Cancel
        </button>
      </div>
    </form>
  )
}

const REFUSED = {
  damaged: 'That file is not a Storywood backup, or it is damaged. Nothing was changed.',
  'from a newer app':
    'That backup was made by a newer version of Storywood. Close Storywood, open it again, and try once more. Nothing was changed.',
}

function Backup({ hasChildren, moved }: { hasChildren: boolean; moved: string }) {
  const [message, setMessage] = useState('')

  async function restore(file: File) {
    const result = saving.restoreBackup(await file.text())
    if ('problem' in result) setMessage(REFUSED[result.problem])
    else setMessage(`Restored ${result.restored} ${result.restored === 1 ? 'child' : 'children'}.`)
  }

  return (
    <section>
      <h2>Backup</h2>
      <p>
        Progress is kept only on this device. A backup is a file with every child’s name and progress. Keep it somewhere
        private.
      </p>
      <div className="row">
        <button
          type="button"
          data-showing={moved}
          className="quiet-button"
          disabled={!hasChildren}
          onClick={async () => {
            const { filename, text } = saving.makeBackup()
            const result = await giveFile(new File([text], filename, { type: 'application/json' }))
            setMessage(result === 'given' ? 'Your backup file is ready.' : '')
          }}
        >
          Save a backup
        </button>
        <label data-showing={moved} className="quiet-button file-button">
          Restore a backup
          <input
            type="file"
            accept=".json,application/json"
            onChange={(event) => {
              const file = event.target.files?.[0]
              // Cleared, so choosing the same file again still counts as a change.
              event.target.value = ''
              if (file) void restore(file)
            }}
          />
        </label>
      </div>
      <p>Restoring adds to what is here. It never takes progress away.</p>
      <p role="status">{message}</p>
      <h2>Keep progress safe on an iPad</h2>
      <p>
        Add Storywood to the home screen and always open it from there. Safari can delete a website’s saved progress when it
        has not been visited for a while.
      </p>
      <p>
        The home screen app keeps its own progress and cannot see what was learned in Safari. To bring it along, save a backup
        in Safari first, then restore it in the home screen app.
      </p>
    </section>
  )
}
