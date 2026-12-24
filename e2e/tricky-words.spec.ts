import { expect, test, type Page } from '@playwright/test'
import { giveVoice } from './fakeVoice'
import { button } from './play'
import { expectReadable } from './readable'

/** A child taught these tricky words, and every one a first sentence or story uses, long ago. `how` is how one word has gone. */
async function seed(page: Page, word: string, how?: object, metPattern = true) {
  await page.addInitScript(({ word, how, metPattern }) => {
    if (localStorage.getItem('storywood')) return
    const day = '2026-01-01'
    const now = new Date()
    const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
    const shortA = {
      metOn: day, metBy: 'lesson', finishedOn: day, practicedOn: today, steps: 0, gapFrom: day,
      passedCheck: false, wantsPractice: false, readings: [], misreadings: 0,
    }
    // Taught today, so that only the one word is due.
    const trickyWords = Object.fromEntries(['the', 'a', 'and', 'is', 'his', 'has', 'to', 'I', 'was', 'said', 'of', 'you', 'no', 'in', 'on'].map((one) => [one, today]))
    const record = {
      patterns: metPattern ? { 'short-a': shortA } : {}, sentences: {}, stories: {}, bookmarks: {},
      trickyWords: { ...trickyWords, [word]: day }, ...(how && { trickyWordChecks: { [word]: how } }),
    }
    const children = [{ id: 'x', name: 'Ada', addedOn: day, record }]
    localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children, current: 'x' }))
  }, { word, how, metPattern })
}

/** Built once already, so finding it comes next. */
const built = { steps: 1, gapFrom: '2026-01-02', checkedOn: '2026-01-02', wantsPractice: false }

const saved = (page: Page, word: string) =>
  page.evaluate((one) => JSON.parse(localStorage.getItem('storywood')!).children[0].record.trickyWordChecks?.[one], word)

const look = (page: Page, project: string, name: string) =>
  process.env.LOOK ? page.screenshot({ path: `${process.env.LOOK}/${project}-${name}.png` }) : undefined

/** Each one is whole on the screen. */
async function expectAllInView(page: Page, selector: string) {
  const { width, height } = page.viewportSize()!
  for (const one of await page.locator(selector).all()) {
    const box = (await one.boundingBox())!
    expect(box.x).toBeGreaterThanOrEqual(0)
    expect(box.y).toBeGreaterThanOrEqual(0)
    expect(box.x + box.width).toBeLessThanOrEqual(width)
    expect(box.y + box.height).toBeLessThanOrEqual(height)
  }
}

test('the time after it is built, a tricky word is found among four, before a sentence', async ({ page }, info) => {
  const voice = await giveVoice(page)
  await seed(page, 'said', built)
  await page.goto('/#/sentences/short-a')
  await expect.poll(voice.spoken).toContain('Tap said.')
  await expect(page.locator('.word-card')).toHaveCount(4)
  await expectAllInView(page, '.word-card')
  await expectReadable(page)
  await look(page, info.project.name, 'find')
  await button(page, 'said').click()
  await expect.poll(voice.spoken).toContain('Yes! said.')
  await expect(page.getByRole('button', { name: 'I read it!' })).toBeVisible()
  expect(await saved(page, 'said')).toMatchObject({ steps: 2, wantsPractice: false })
})

test('a word tapped by mistake is named, and the right one can still be found', async ({ page }, info) => {
  const voice = await giveVoice(page)
  await seed(page, 'said', built)
  await page.goto('/#/sentences/short-a')
  await expect(button(page, 'sit')).toHaveAttribute('aria-disabled', 'false')
  await button(page, 'sit').click()
  await expect.poll(voice.spoken).toContain('That one is sit. Listen.')
  await expect(page.locator('[data-wrong]')).toHaveCount(1)
  await look(page, info.project.name, 'miss')
  await button(page, 'said').click()
  await expect(page.getByRole('button', { name: 'I read it!' })).toBeVisible()
  expect(await saved(page, 'said')).toMatchObject({ steps: 1, wantsPractice: true })
})

async function build(page: Page, word: string) {
  for (const letter of word) await page.locator('.tile:not([data-gone])', { hasText: letter }).first().click()
}

test('it is built the first time it comes back, before a story and its invitation', async ({ page }, info) => {
  const voice = await giveVoice(page)
  await seed(page, 'was')
  await page.goto('/#/story/got-you')
  await expect.poll(voice.spoken).toContain('Spell was.')
  await expect(page.getByRole('button', { name: 'I found someone' })).toHaveCount(0)
  await expectAllInView(page, '.tile')
  await expectReadable(page)
  await look(page, info.project.name, 'build')
  await build(page, 'was')
  await expect(page.getByRole('button', { name: 'I found someone' })).toBeVisible()
  expect(await saved(page, 'was')).toMatchObject({ steps: 1 })
})

test('a missed word is looked at and built again first', async ({ page }) => {
  await giveVoice(page)
  await seed(page, 'said', { steps: 1, gapFrom: '2026-01-02', checkedOn: '2026-01-04', wantsPractice: true })
  await page.goto('/#/sentences/short-a')
  await expect(page.getByRole('heading', { name: 'said', exact: true })).toBeVisible()
  await button(page, 'Next').click()
  await build(page, 'said')
  await expect(page.getByRole('button', { name: 'I read it!' })).toBeVisible()
  expect(await saved(page, 'said')).toMatchObject({ steps: 1, wantsPractice: false })
})

test('practice counts as soon as the word is built, even if the child leaves during the praise', async ({ page }) => {
  await giveVoice(page)
  await seed(page, 'said', { steps: 1, gapFrom: '2026-01-02', checkedOn: '2026-01-04', wantsPractice: true })
  await page.goto('/#/sentences/short-a')
  await button(page, 'Next').click()
  await build(page, 'said')
  expect(await saved(page, 'said')).toMatchObject({ steps: 1, wantsPractice: false })
})

test('no word comes back before a sentence to read with a grown-up', async ({ page }) => {
  await giveVoice(page)
  await seed(page, 'said', undefined, false)
  await page.goto('/#/sentences/short-a')
  await expect(page.getByRole('button', { name: 'I read it!' })).toBeVisible()
  expect(await saved(page, 'said')).toBeUndefined()
})

test('having no sound asks nothing, and does not keep a child from reading', async ({ page }) => {
  await giveVoice(page)
  await seed(page, 'said')
  await page.addInitScript(() => Object.assign((window as unknown as { fakeVoice: object }).fakeVoice, { silent: true }))
  await page.goto('/#/sentences/short-a')
  await button(page, 'Next').click()
  await expect(page.getByRole('button', { name: 'I read it!' })).toBeVisible()
  expect(await saved(page, 'said')).toBeUndefined()
})

test('a kid is shown as a baby goat before the first sentence with one, and all of it fits', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/sentences/short-i')
  // The sentence before it, with any picture until the right one.
  const pictures = page.locator('.pictures button')
  await expect(async () => {
    const next = page.getByRole('button', { name: 'Next' })
    if (await next.isVisible()) await next.click({ timeout: 500 })
    // On a busy machine a tap can land and still run out of time, so what counts is that the pictures came.
    await page.getByRole('button', { name: 'I read it!' }).click({ timeout: 300 }).catch(() => {})
    await expect(pictures.first()).toBeVisible({ timeout: 300 })
  }).toPass({ intervals: [50] })
  await expect(async () => {
    for (let i = 0; i < 4; i++) if (await pictures.nth(i).isEnabled({ timeout: 100 })) await pictures.nth(i).click({ timeout: 300 }).catch(() => {})
    await expect(page.getByRole('button', { name: 'Next' })).toBeVisible({ timeout: 300 })
  }).toPass()
  await page.getByRole('button', { name: 'Next' }).click()
  await expect.poll(voice.spoken).toContain('A baby goat is called a kid, too.')
  await expect(page.getByRole('button', { name: 'Next' })).toBeVisible()
  for (const size of [{ width: 1024, height: 672 }, { width: 768, height: 928 }, { width: 390, height: 664 }]) {
    await page.setViewportSize(size)
    await expectAllInView(page, '.word-picture, .tricky-word, .next-place button')
  }
  await page.setViewportSize({ width: 1024, height: 672 })
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/kid.png` })
})
