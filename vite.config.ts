import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  define: {
    // Content the owner has not approved is left out of the site children use. It shows everywhere else: on this
    // machine, in tests and in Vercel previews.
    __SHOW_DRAFTS__: JSON.stringify(process.env.VERCEL_ENV !== 'production'),
  },
  // iPads that no longer get updates stop at older versions of Safari.
  build: { target: 'safari15' },
  test: { include: ['{src,tools}/**/*.test.ts'] },
})
