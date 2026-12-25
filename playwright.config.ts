import { defineConfig, devices } from '@playwright/test'

// `npm run e2e` plays in Chrome's engine. SAFARI=1 plays in Safari's as well, which needs
// `npx playwright install --with-deps webkit`. `npm run ready` does both, and needs Chrome's engine installed already.
const safari = [
  { name: 'ipad-safari', use: devices['iPad (gen 7) landscape'] },
  { name: 'old-ipad-safari', use: devices['iPad Mini'] },
  { name: 'phone-safari', use: devices['iPhone 13'] },
]

const chromium = { browserName: 'chromium', defaultBrowserType: 'chromium' } as const

export default defineConfig({
  testDir: 'e2e',
  // Only to stop a test that hangs. Safari's engine takes up to twice as long as Chrome's on a machine without a graphics card.
  timeout: 60_000,
  forbidOnly: !!process.env.CI,
  use: { baseURL: 'http://localhost:4173', trace: 'off' },
  webServer: { command: 'npm run build && npm run preview -- --port 4173 --strictPort', port: 4173, reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'ipad', use: { ...devices['iPad (gen 7) landscape'], ...chromium } },
    { name: 'phone', use: { ...devices['iPhone 13'], ...chromium } },
    ...(process.env.SAFARI ? safari : []),
  ],
})
