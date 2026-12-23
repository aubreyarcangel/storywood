import type { Route } from '../app/route'
import { useSaving } from '../app/saving'
import { nameOf } from './nameOf'
import { SavingNotice } from './SavingNotice'
import './children.css'

/** Sits over the wood: whose wood this is, and the way to change child. */
export function WhoIsReading({ onGo }: { onGo: (route: Route) => void }) {
  const { current } = useSaving()
  return (
    <>
      <button type="button" className="who-is-reading" onClick={() => onGo({ place: 'children' })}>
        <span className="visually-hidden">Change child: </span>
        {current ? nameOf(current) : 'Who is reading?'}
      </button>
      <div className="notice-over-wood">
        <SavingNotice />
      </div>
    </>
  )
}
