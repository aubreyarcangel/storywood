import { readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

const isLive = process.env.VERCEL_ENV === 'production'

/** Lines and tricky words belong to no single pattern or story, so they cannot be left out. The live site waits for them. */
const SHARED_CONTENT = ['content/lines.json', 'content/sentence-lines.json', 'content/tricky-words.json', 'content/stories/lines.json']
if (isLive) {
  const drafts = SHARED_CONTENT.filter((file) => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8')).approval !== 'approved')
  if (drafts.length > 0) throw new Error(`The live site cannot be built until the owner approves: ${drafts.join(', ')}`)
}

export default defineConfig({
  plugins: [react()],
  define: {
    // Content the owner has not approved is left out of the site children use. It shows everywhere else: on this
    // machine, in tests and in Vercel previews.
    __SHOW_DRAFTS__: JSON.stringify(!isLive),
  },
  // iPads that no longer get updates stop at older versions of Safari.
  build: { target: 'safari15' },
  test: { include: ['{src,tools}/**/*.test.ts'] },
})
