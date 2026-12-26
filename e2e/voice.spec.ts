import { expect, test, type Page } from '@playwright/test'
import { madeEveryShortA } from './play'

declare global {
  interface Window {
    sounds: { source: string; waited: number }[]
  }
}

/** Notes what each recording that begins to sound was played from, and how long that took. The recordings are the real ones. */
async function listen(page: Page) {
  await page.addInitScript(() => {
    window.sounds = []
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      const source = this.src
      const asked = performance.now()
      if (!source.startsWith('data:')) this.addEventListener('playing', () => this.src === source && window.sounds.push({ source, waited: performance.now() - asked }), { once: true })
      return play.call(this)
    }
  })
}

const sounds = (page: Page) => page.evaluate(() => window.sounds)

/** Opens a sentence. Its words can be tapped, and nothing is said until then. */
async function openSentence(page: Page) {
  await listen(page)
  await madeEveryShortA(page)
  await page.goto('/#/sentences/short-a')
  // A new child is first shown the tricky words.
  const readIt = page.getByRole('button', { name: 'I read it!' })
  await expect(async () => {
    if (!(await readIt.isVisible())) await page.getByRole('button', { name: 'Next' }).click({ timeout: 300 })
    await expect(readIt).toBeVisible({ timeout: 100 })
  }).toPass()
}

test('a word is fetched before it is tapped, so it is heard without waiting for the network', async ({ page }) => {
  const came: string[] = []
  page.on('requestfinished', (request) => void (request.url().includes('/voice/') && came.push(request.url())))
  await openSentence(page)
  const word = page.locator('.sentence-line .sounded-word').last()
  const text = (await word.getAttribute('aria-label'))!
  await expect.poll(() => came.some((url) => url.includes(`/word/${text.toLowerCase()}.`))).toBe(true)
  await page.waitForTimeout(600)
  const before = (await sounds(page)).length
  // From here on nothing can be fetched.
  await page.route('**/voice/**', (route) => route.abort())
  await word.click()
  await expect.poll(async () => (await sounds(page)).length).toBe(before + 2)
  for (const { source } of (await sounds(page)).slice(before)) expect(source).toMatch(/^blob:/)
})

test('a fetched copy that will not play gives way to the recording itself', async ({ page }) => {
  await page.addInitScript(() => {
    URL.createObjectURL = () => 'blob:nothing-here'
  })
  await openSentence(page)
  await page.waitForTimeout(1000)
  const before = (await sounds(page)).length
  await page.locator('.sentence-line .sounded-word').last().click()
  await expect.poll(async () => (await sounds(page)).length).toBe(before + 2)
  for (const { source } of (await sounds(page)).slice(before)) expect(source).toContain('/voice/')
})

test('nothing is fetched ahead while the line being said is still on its way', async ({ page }) => {
  await page.addInitScript(() => {
    const happened: string[] = []
    Object.assign(window, { happened })
    const { fetch } = window
    window.fetch = (what, how) => {
      if (String(what).includes('/voice/')) happened.push('fetched ahead')
      return fetch(what, how)
    }
    const play = HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play = function () {
      if (this.src.includes('/voice/') && !this.src.startsWith('blob:')) {
        happened.push('asked for')
        this.addEventListener('canplaythrough', () => happened.push('here'), { once: true, capture: true })
      }
      return play.call(this)
    }
  })
  await madeEveryShortA(page)
  await page.goto('/#/')
  // The tap lets the browser make sound, as on an iPad.
  await page.mouse.click(5, 5)
  await page.goto('/#/pattern/ck')
  const happened = () => page.evaluate(() => (window as unknown as { happened: string[] }).happened)
  await expect.poll(async () => (await happened()).filter((one) => one === 'fetched ahead').length).toBeGreaterThan(1)
  const order = await happened()
  expect(order[0]).toBe('asked for')
  for (const [i, one] of order.entries()) if (one === 'asked for' && i + 1 < order.length) expect(order[i + 1]).toBe('here')
})

for (const { what, trouble, next } of [
  { what: 'a copy that is refused until a tap is kept', trouble: 'refused', next: /^blob:/ },
  { what: 'a copy that never starts is not tried again', trouble: 'never starts', next: /\/voice\// },
] as const) {
  test(what, async ({ page }) => {
    await page.addInitScript((trouble) => {
      const play = HTMLMediaElement.prototype.play
      let since: number | undefined
      HTMLMediaElement.prototype.play = function () {
        const isCopy = this.src.startsWith('blob:') && document.querySelector('.sentence-line') !== null
        if (since === undefined && isCopy) since = performance.now()
        // For half a second, so that trying the recording itself is refused as well.
        if (since === undefined || performance.now() - since > 500) return play.call(this)
        document.documentElement.dataset.trouble = 'here'
        return trouble === 'refused' ? Promise.reject(new DOMException('Tap first', 'NotAllowedError')) : new Promise(() => {})
      }
    }, trouble)
    await openSentence(page)
    const word = page.locator('.sentence-line .sounded-word').last()
    // Until a copy has been in trouble. A word that is not here yet plays from its own address.
    await expect(async () => {
      await word.click()
      await expect(page.locator('html[data-trouble]')).toBeAttached({ timeout: 100 })
    }).toPass()
    // Longer than the app waits for a sound to start, and for the whole word after it.
    await page.waitForTimeout(4500)
    const before = (await sounds(page)).length
    await word.click()
    await expect.poll(async () => (await sounds(page)).length).toBeGreaterThan(before)
    expect((await sounds(page))[before]!.source).toMatch(next)
  })
}
