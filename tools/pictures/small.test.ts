import { readdirSync, statSync } from 'node:fs'
import { expect, it } from 'vitest'
import { sets } from './sheets.ts'

// A picture without one still shows, at its full size, so nothing else would tell that the first screen got slow again.
it('has a small copy of every creature and story cover', () => {
  for (const { to, small } of sets) {
    if (!small) continue
    const names = readdirSync(to).filter((file) => file.endsWith('.webp')).map((file) => file.replace('.webp', ''))
    const full = names.filter((name) => small.of.test(name))
    expect(full.length).toBeGreaterThan(0)
    const bytes = (name: string) => (names.includes(name) ? statSync(`${to}/${name}.webp`).size : Infinity)
    expect(full.filter((name) => bytes(`${name}-small`) > bytes(name) / 2), 'run npm run pictures').toEqual([])
  }
})
