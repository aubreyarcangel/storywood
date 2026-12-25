import type { Route } from '../app/route'
import { useSaving } from '../app/saving'
import { childrenLines } from '../content/lines'
import { SwitchIcon } from '../ui/icons'
import { nameOf } from './nameOf'
import { SavingNotice } from './SavingNotice'
import './children.css'

/** Sits over the wood: whose wood this is, and the way to change child. */
export function WhoIsReading({ onGo }: { onGo: (route: Route) => void }) {
  const { current } = useSaving()
  return (
    <>
      <button type="button" className="who-is-reading" onClick={() => onGo({ place: 'children' })}>
        <span className="visually-hidden">{childrenLines.change}: </span>
        <span className="name">{current ? nameOf(current) : childrenLines.whoIsReading}</span>
        <SwitchIcon />
      </button>
      <div className="notice-over-wood">
        <SavingNotice />
      </div>
    </>
  )
}
