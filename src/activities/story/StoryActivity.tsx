import { BackToWood } from '../../ui/BackToWood'
import type { ActivityProps } from '../types'

/** PLACEHOLDER. The story activity is being built separately. */
export function StoryActivity({ onLeave }: ActivityProps) {
  return (
    <main className="placeholder">
      <BackToWood onLeave={onLeave} />
      <h1>The stories are not here yet</h1>
    </main>
  )
}
