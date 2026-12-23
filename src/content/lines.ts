import type { Approval } from './types'

/**
 * What the voice says outside a lesson or a story.
 *
 * DRAFT until the owner has read every line.
 */
export const approval: Approval = 'draft'

export const lines = {
  startingCheck: 'Tap the word you hear.',
  startingCheckEnd: 'Thank you! Now I know where we can start.',
  check: 'Show me what you remember!',
  checkPassed: 'You remembered!',
  checkMissed: 'Nearly! Let us practice, and try again another day.',
} as const
