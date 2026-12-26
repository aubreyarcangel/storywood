import { availableParallelism } from 'node:os'
import { defineConfig, devices } from '@playwright/test'

// `npm run e2e` plays in Chrome's engine. SAFARI=1 plays in Safari's as well, which needs
// `npx playwright install --with-deps webkit`. `npm run ready` does both, and needs Chrome's engine installed already.

// On some processors the software that draws for Safari's engine crashes the page ("Page crashed"). Keeping it to older instructions
// stops that. Browsers take this from the test run.
process.env.GALLIUM_OVERRIDE_CPU_CAPS ??= 'sse4.1'

// A test that writes down today and plays past midnight finds a new day, and words that were not due come back. So a run always starts at
// 8 in the morning, in whichever time zone that is. The tests' own processes read this file again, and keep the first answer.
process.env.PLAY_TIME_ZONE ??= whereItIsEight(new Date().getUTCHours())
process.env.TZ = process.env.PLAY_TIME_ZONE

function whereItIsEight(hourInUtc: number): string {
  const ahead = ((8 - hourInUtc + 35) % 24) - 11
  // These names count the other way: Etc/GMT-3 is three hours ahead.
  return ahead === 0 ? 'Etc/GMT' : `Etc/GMT${ahead > 0 ? '-' : '+'}${Math.abs(ahead)}`
}

// In Chrome's engine the tests mostly wait, for a voice or a button to settle, so three can share a processor. In Safari's engine drawing
// fills the processor, and more of those at once only make each other slower. Its three devices have a limit each, so 4 processors play up
// to 6 of its tests at a time.
const processors = availableParallelism()
const workers = processors * 3
const safariWorkers = Math.max(1, Math.floor(processors / 2))

const safari = [
  { name: 'ipad-safari', workers: safariWorkers, use: devices['iPad (gen 7) landscape'] },
  { name: 'old-ipad-safari', workers: safariWorkers, use: devices['iPad Mini'] },
  { name: 'phone-safari', workers: safariWorkers, use: devices['iPhone 13'] },
]

const chromium = { browserName: 'chromium', defaultBrowserType: 'chromium' } as const

export default defineConfig({
  testDir: 'e2e',
  // Every test starts from an empty browser of its own, so those in one file need not wait for each other.
  fullyParallel: true,
  workers,
  // Only to stop a test that hangs, and the one limit for all of them. The longest take over a minute and a half in Safari's engine on a
  // machine without a graphics card, and more when it is busy. Nothing here times the app: e2e/speed.spec.ts holds what makes it slow.
  timeout: 300_000,
  // A run in both engines takes about 20 minutes on 4 processors. One in which many tests hang stops here.
  globalTimeout: 90 * 60_000,
  forbidOnly: !!process.env.CI,
  use: { baseURL: 'http://localhost:4173', trace: 'off', timezoneId: process.env.PLAY_TIME_ZONE },
  webServer: { command: 'npm run build && npm run preview -- --port 4173 --strictPort', port: 4173, reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'ipad', use: { ...devices['iPad (gen 7) landscape'], ...chromium } },
    { name: 'phone', use: { ...devices['iPhone 13'], ...chromium } },
    ...(process.env.SAFARI ? safari : []),
  ],
})
