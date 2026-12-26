import { expect, test, type Page } from '@playwright/test'
import written from '../content/homepage.json' with { type: 'json' }
import { addChild, reopen } from './children'
import { giveVoice } from './fakeVoice'
import { expectReadable } from './readable'
import { tapTwice } from './tapTwice'

const title = (page: Page) => page.getByRole('heading', { level: 1, name: written.opening.title })
const start = (page: Page) => page.getByRole('link', { name: written.start })
const whoIsReading = (page: Page) => page.getByRole('heading', { name: 'Who is reading?' })

test('someone sent the link sees what Storywood is, and starts from its first or last button', async ({ page }) => {
  await giveVoice(page)
  await page.goto('/')
  await expect(title(page)).toBeVisible()
  await expect(start(page).first()).toBeInViewport({ ratio: 1 })
  await start(page).first().click()
  await expect(whoIsReading(page)).toBeVisible()
  await page.goBack()
  await expect(title(page)).toBeVisible()
  await start(page).last().click()
  await expect(whoIsReading(page)).toBeVisible()
  // The homepage was read to its end, and the next screen begins at its top.
  expect(await page.evaluate(() => scrollY)).toBe(0)
})

test('a fast double tap on Start reading only opens the next screen', async ({ page }) => {
  await giveVoice(page)
  await page.goto('/')
  await expect(start(page).first()).not.toHaveAttribute('data-arriving')
  await tapTwice(start(page).first())
  await expect(whoIsReading(page)).toBeVisible()
  await expect(page).toHaveURL(/#\/children$/)
})

test('a device with a child on it opens in the wood, and the page for grown-ups leads to the homepage and back', async ({ page: first }) => {
  await giveVoice(first)
  await addChild(first, 'Ada')
  const { page } = await reopen(first, '/')
  await expect(page.getByRole('button', { name: 'Change child: Ada' })).toBeVisible()
  await page.goto('/#/grown-ups')
  await page.getByRole('link', { name: written.about }).click()
  await expect(title(page)).toBeInViewport()
  await start(page).first().click()
  await expect(page.getByRole('button', { name: 'Change child: Ada' })).toBeVisible()
})

test('the app on a home screen asks who is reading, not what Storywood is', async ({ page }) => {
  await giveVoice(page)
  await page.addInitScript(() => {
    const real = window.matchMedia.bind(window)
    window.matchMedia = (query) => (query === '(display-mode: standalone)' ? { ...real('all'), matches: true } : real(query))
  })
  await page.goto('/')
  await expect(whoIsReading(page)).toBeVisible()
})

test('progress that could not be opened is told to a grown-up, not hidden behind the homepage', async ({ page }) => {
  await giveVoice(page)
  await page.addInitScript(() => localStorage.setItem('storywood', 'not what was saved'))
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('could not be read')
})

test('the h goes in and comes out again, and the voice says what changed', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/')
  await page.getByRole('button', { name: written.opening.how }).click()
  await expect(page.getByRole('heading', { name: written.problem.title })).toBeInViewport()
  const word = page.locator('.home-board')
  await expect(word).toHaveAccessibleName('sip')
  await page.getByRole('button', { name: written.try.before.button }).click()
  await expect(word).toHaveAccessibleName('ship')
  await expect.poll(voice.spoken).toEqual(['s and h together say shhh, like a whisper: ship.'])
  await page.getByRole('button', { name: written.try.after.button }).click()
  await expect(word).toHaveAccessibleName('sip')
  await expect.poll(voice.spoken).toEqual(['s and h together say shhh, like a whisper: ship.', 'sip'])
})

test('it can be read at every size, and nothing is wider than the screen', async ({ page }, info) => {
  test.skip(!/^(ipad|ipad-safari)$/.test(info.project.name), 'It sets its own sizes, so once in each engine is enough')
  await giveVoice(page)
  await page.goto('/')
  await expect(page.getByText(/^\d+ lessons on words and \d+ stories so far/)).toBeAttached()
  await expect(page.getByText(/[{}]/)).toHaveCount(0)
  for (const [name, width, height] of [['computer', 1440, 900], ['iPad', 1080, 810], ['iPad upright', 810, 1080], ['small phone', 320, 568]] as const) {
    await page.setViewportSize({ width, height })
    expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), name).toBeLessThanOrEqual(0)
    await expectReadable(page, `the homepage on a ${name}`)
    if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-home-${name.replace(' ', '-')}.png`, fullPage: true })
  }
})

test('it links to the page for grown-ups and to the privacy policy', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'For grown-ups' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'For grown-ups' })).toBeVisible()
  await page.goto('/#/about')
  await page.getByRole('link', { name: written.ending.privacy }).click()
  await expect(page).toHaveURL(/\/privacy$/)
})
