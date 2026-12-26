import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { stopIfNotReady } from './scripts/drafts.ts'

const live = process.env.VERCEL_ENV === 'production'
if (live) stopIfNotReady()

export default defineConfig({
  plugins: [react()],
  define: {
    // Content the owner has not approved is left out of the site children use. It shows everywhere else: on this
    // machine, in tests and in Vercel previews.
    __SHOW_DRAFTS__: JSON.stringify(!live),
  },
  // iPads that no longer get updates stop at older versions of Safari.
  build: {
    target: 'safari15',
    // The app, and the privacy policy, a page of its own at /privacy.
    rolldownOptions: { input: ['index.html', 'privacy.html'] },
  },
  test: { include: ['{src,tools,scripts}/**/*.test.ts'] },
})
