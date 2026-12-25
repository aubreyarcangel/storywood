import { defineConfig, devices } from '@playwright/test'

// `npm run e2e` plays in Chrome's engine. SAFARI=1 plays in Safari's as well, which needs
// `npx playwright install --with-deps webkit`. `npm run ready` does both, and needs Chrome's engine installed already.

// On some processors the software that draws for Safari's engine crashes the page ("Page crashed"). Keeping it to older instructions
// stops that. Browsers take this from the test run.
process.env.GALLIUM_OVERRIDE_CPU_CAPS ??= 'sse4.1'

const safari = [
  { name: 'ipad-safari', use: devices['iPad (gen 7) landscape'] },
  { name: 'old-ipad-safari', use: devices['iPad Mini'] },
  { name: 'phone-safari', use: devices['iPhone 13'] },
]

const chromium = { browserName: 'chromium', defaultBrowserType: 'chromium' } as const

export default defineConfig({
  testDir: 'e2e',
  // Only to stop a test that hangs, and the one limit for all of them. The longest take over a minute and a half in Safari's engine on a
  // machine without a graphics card, and more when it is busy. Nothing here times the app: e2e/speed.spec.ts holds what makes it slow.
  timeout: 300_000,
  // A run takes about 35 minutes. One in which many tests hang stops here.
  globalTimeout: 90 * 60_000,
  forbidOnly: !!process.env.CI,
  use: { baseURL: 'http://localhost:4173', trace: 'off' },
  webServer: { command: 'npm run build && npm run preview -- --port 4173 --strictPort', port: 4173, reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'ipad', use: { ...devices['iPad (gen 7) landscape'], ...chromium } },
    { name: 'phone', use: { ...devices['iPhone 13'], ...chromium } },
    ...(process.env.SAFARI ? safari : []),
  ],
})
