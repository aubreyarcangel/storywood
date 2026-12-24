import { expect, type Page } from '@playwright/test'

/**
 * Waits until a new screen takes taps. Playwright's own clicks wait by themselves. Forced clicks, drags with the mouse and
 * questions about what is under a finger do not.
 */
export const arrived = (page: Page) => expect(page.locator('.arriving')).toHaveCount(0)
