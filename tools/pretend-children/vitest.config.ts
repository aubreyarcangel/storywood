import { defineConfig } from 'vitest/config'

/** `npm run pretend-children`. By itself, because `npm test` need not play a year each time. */
export default defineConfig({
  define: { __SHOW_DRAFTS__: 'true' },
  test: { include: ['tools/pretend-children/year.ts'], disableConsoleIntercept: true, testTimeout: 600_000 },
})
