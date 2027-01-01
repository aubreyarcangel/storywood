import { readdirSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'

// Git leaves these where two branches changed the same line. In a page or a word list, nothing else would notice them.
it('has no marks left over from joining two branches', () => {
  const files = ['docs', 'content'].flatMap((folder) => readdirSync(folder, { recursive: true, encoding: 'utf8' }).map((file) => `${folder}/${file}`)).filter((file) => /\.(md|json|mjs)$/.test(file))
  expect(files.length).toBeGreaterThan(100)
  expect(files.filter((file) => /^(<{7}|>{7}) /m.test(readFileSync(file, 'utf8')))).toEqual([])
})
