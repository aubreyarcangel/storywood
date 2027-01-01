import { expect, type Page } from '@playwright/test'

/**
 * Waits until a new screen takes taps and has stopped moving into place. The wood and its clearings open a little larger than the screen,
 * so for that moment a button measures as off its side. Playwright's own clicks wait by themselves. Forced clicks, drags with the mouse
 * and questions about what is under a finger do not.
 *
 * It also waits until a button that was just missed can be missed again. Before that, a tap on it is the second of a double tap.
 */
export const arrived = async (page: Page) => {
  await expect(page.locator('[data-arriving], [data-just-missed]')).toHaveCount(0)
  await expect.poll(() => page.evaluate(() => document.querySelector('.wood')?.getAnimations().length ?? 0)).toBe(0)
}
