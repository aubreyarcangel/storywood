import type { ClearingId } from '../content/types'
import { clearingPicture } from '../wood/pictures'

/** A clearing, filling the screen behind what they are doing. */
export function ClearingBehind({ clearing }: { clearing: ClearingId }) {
  return <div className="clearing-behind" style={{ backgroundImage: `url("${clearingPicture(clearing)}")` }} />
}
