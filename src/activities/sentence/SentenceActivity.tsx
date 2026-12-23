import { BackToWood } from '../../ui/BackToWood'
import type { ActivityProps } from '../types'

/** PLACEHOLDER. The sentence activity is being built separately. */
export function SentenceActivity({ onLeave }: ActivityProps) {
  return (
    <main className="placeholder">
      <BackToWood onLeave={onLeave} />
      <h1>The sentences are not here yet</h1>
    </main>
  )
}
