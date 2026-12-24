import { useSettled } from './useSettled'

/**
 * Covers a screen that has just opened, for the moment a double tap takes. Without it, the second tap lands on whatever is under
 * the finger there: Back in a clearing is where the kindergarten button is in the wood. Give it a new `key` for each screen.
 */
export function Arriving() {
  return useSettled() ? null : <div className="arriving" aria-hidden="true" />
}
