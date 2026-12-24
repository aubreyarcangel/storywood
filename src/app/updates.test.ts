import { expect, it, vi } from 'vitest'

vi.mock('./saving', () => ({ saving: {} }))
const { isNewer } = await import('./updates')

const page = (script: string) => `<!doctype html><script type="module" crossorigin src="${script}"></script>`

it('knows a new version by the name of its script', () => {
  expect(isNewer(page('/assets/index-new_1.js'), '/assets/index-old-1.js')).toBe(true)
  expect(isNewer(page('/assets/index-old-1.js'), '/assets/index-old-1.js')).toBe(false)
})

it('does not take a sign-in or error page for a new version', () => {
  expect(isNewer('<h1>Sign in to the Wi-Fi</h1>', '/assets/index-old-1.js')).toBe(false)
})
