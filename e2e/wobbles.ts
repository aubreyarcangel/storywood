import type { Page } from '@playwright/test'

export interface Wobbles {
  begun: number
  ended: number
}

/**
 * Counts the wobbles from now on, in `window.wobbles`. One that is tried again must begin again. That is counted and not timed, because a busy
 * machine can take longer over any wait than a whole wobble.
 */
export const countWobbles = (page: Page) =>
  page.evaluate(() => {
    const wobbles: Wobbles = { begun: 0, ended: 0 }
    addEventListener('animationstart', ({ animationName }) => animationName === 'wobble' && wobbles.begun++)
    addEventListener('animationend', ({ animationName }) => animationName === 'wobble' && wobbles.ended++)
    Object.assign(window, { wobbles })
  })
