import type { ClearingId } from '../content/types'
import { clearingPicture } from '../wood/pictures'
import letterGarden from './pictures/letter-garden.webp'

/** A clearing in the wood, or the garden where a child learns the letters. */
export type Place = ClearingId | 'letter-garden'

/** A clearing, filling the screen behind what the child is doing. */
export function ClearingBehind({ clearing }: { clearing: Place }) {
  const picture = clearing === 'letter-garden' ? letterGarden : clearingPicture(clearing)
  return <div className="clearing-behind" style={{ backgroundImage: `url("${picture}")` }} />
}
