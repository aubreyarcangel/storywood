import { defineConfig, devices } from '@playwright/test'

const chromium = { browserName: 'chromium', defaultBrowserType: 'chromium' } as const

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  use: { baseURL: 'http://localhost:4173', trace: 'off' },
  webServer: { command: 'npm run build && npm run preview -- --port 4173 --strictPort', port: 4173, reuseExistingServer: !process.env.CI },
  projects: [
    { name: 'ipad', use: { ...devices['iPad (gen 7) landscape'], ...chromium } },
    { name: 'phone', use: { ...devices['iPhone 13'], ...chromium } },
  ],
})
