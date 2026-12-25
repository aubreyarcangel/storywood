import { readdirSync, readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { arrived } from './arrived'
import { giveVoice } from './fakeVoice'
import { expectReadable } from './readable'
import { tapEverythingTwice, tapTwice } from './tapTwice'

interface PatternFile {
  id: string
  order: number
  sentences: { id: string; text: string; trickyWords: string[] }[]
}
const files = readdirSync('content/patterns').map((file) => JSON.parse(readFileSync(`content/patterns/${file}`, 'utf8')) as PatternFile)
const all = files.find(({ id }) => id === 'all')!
const sentences = [all, ...files].flatMap((file) => file.sentences)

const DAY = '2026-01-01'

/** A child who has met everything up to *all*, or up to another place in the order, and every tricky word, so that only sentences come. `read` is how many of them were read at this pond. */
async function openPond(page: Page, readAtPond = 0, at = 'all', upTo = all.order) {
  const met = { metOn: DAY, metBy: 'lesson', finishedOn: DAY, practicedOn: DAY, steps: 0, gapFrom: DAY, passedCheck: false, wantsPractice: false, readings: [], misreadings: 0 }
  // Every word was asked for today, so none comes back between the sentences.
  const today = new Date().toLocaleDateString('en-CA')
  const words = [...new Set(sentences.flatMap(({ trickyWords }) => trickyWords))]
  const record = {
    patterns: Object.fromEntries(files.filter(({ order }) => order <= upTo).map(({ id }) => [id, met])),
    sentences: {}, stories: {}, bookmarks: {},
    trickyWords: Object.fromEntries(words.map((word) => [word, today])),
    readAtPond: { [at]: readAtPond },
  }
  const file = { app: 'storywood', version: 1, current: 'x', children: [{ id: 'x', name: 'Ada', addedOn: DAY, record }] }
  await page.addInitScript((text) => localStorage.getItem('storywood') ?? localStorage.setItem('storywood', text), JSON.stringify(file))
  await page.goto('/#/sentences/all')
  await arrived(page)
}

const next = (page: Page) => page.getByRole('button', { name: 'Next', exact: true })
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const dots = (page: Page) => page.locator('.trail li[data-done]')

/** Reads or builds the sentence on the screen, wrong at first or not, and says which one it was. */
async function answer(page: Page, missFirst = false): Promise<string> {
  const ready = button(page, 'I read it!').or(page.locator('.word-tray'))
  const card = page.locator('.tricky-word')
  await expect(ready.or(card).first()).toBeVisible()
  // A word that is new in this sentence is taught first.
  if (await card.isVisible()) await next(page).click()
  await expect(ready).toBeVisible()
  if (await page.locator('.word-tray').isVisible()) {
    const tray = (await page.locator('.word-tray .tile').allTextContents()).sort()
    // One word is extra.
    const { id, text } = sentences.find((one) => {
      const left = [...tray]
      const words = one.text.replace('.', '').split(' ')
      return words.length === tray.length - 1 && words.every((word) => left.includes(word) && left.splice(left.indexOf(word), 1))
    })!
    await arrived(page)
    for (const [i, word] of text.replace('.', '').split(' ').entries()) {
      await page.locator('.word-tray .tile:not([data-gone])').filter({ hasText: new RegExp(`^${word}$`) }).first().click()
      await expect(page.locator('.placed-word').or(page.locator('.sentence-line .sounded-word')).nth(i)).toBeVisible()
    }
    await expect(next(page)).toBeVisible()
    return id
  }
  const text = (await page.locator('.sentence-line .sounded-word').allTextContents()).join(' ')
  await button(page, 'I read it!').click()
  if (missFirst) await page.locator(`.picture:not([aria-label="${text}"])`).first().click()
  await button(page, text).click()
  await expect(next(page)).toBeVisible()
  return sentences.find((one) => one.text === text)!.id
}

test('sentences come five at a time, and playing again brings the other five', async ({ page }) => {
  test.setTimeout(180_000)
  const voice = await giveVoice(page)
  await openPond(page)
  const read: string[] = []
  for (let set = 1; set <= 2; set++) {
    for (let i = 0; i < 5; i++) {
      await expect(dots(page)).toHaveCount(i)
      read.push(await answer(page, set === 2))
      await expect(dots(page)).toHaveCount(i + 1)
      // A child who taps everything twice.
      await tapTwice(next(page))
    }
    // A silly sentence is the last thing. The double tap did not go through it.
    await expect(page.locator('.silly-sentence')).toBeVisible()
    await expect(button(page, 'Back to reading')).toHaveCount(0)
    await expect(next(page)).toBeInViewport({ ratio: 1 })
    await page.waitForTimeout(600)
    if (set === 1) {
      while ((await page.locator('.word-tile').count()) > 0) {
        // The words change and Next moves, so the second tap of a double tap could come to it.
        await page.locator('.word-tile').first().evaluate(async (word) => {
          ;(word as HTMLElement).click()
          await new Promise((done) => setTimeout(done, 150))
          document.querySelector<HTMLElement>('.next-button')!.click()
        })
        await expect(page.locator('.silly-sentence')).toBeVisible()
        await page.waitForTimeout(600)
      }
      await expect(button(page, 'Make another')).toBeVisible()
      await expect(next(page)).toBeInViewport({ ratio: 1 })
    }
    await tapTwice(next(page))
    await expect(page.getByRole('heading', { name: 'You did it!' })).toBeVisible()
    await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('You did it!')
    // One for reading a sentence right, and one for each set.
    await expect(page.locator('.end-pond .lily')).toHaveCount(1 + set)
    await expectReadable(page)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && scrollY === 0)).toBe(true)
    await expect(button(page, 'Play again')).toBeInViewport({ ratio: 1 })
    await arrived(page)
    if (set === 1) await tapTwice(button(page, 'Play again'))
  }
  expect([...read].sort()).toEqual(all.sentences.map(({ id }) => id).sort())

  await page.locator('.end-choices').getByRole('button', { name: 'Back to the wood' }).click()
  await expect(page.locator('.wood-inside .lily')).toHaveCount(3)
  await page.reload()
  await expect(page.locator('.wood-inside .lily')).toHaveCount(3)
})

for (const sound of [true, false]) test(`a child who taps everything twice goes through a set${sound ? '' : ', without sound'}`, async ({ page }) => {
  test.setTimeout(120_000)
  const voice = await giveVoice(page)
  const twice = await tapEverythingTwice(page)
  await openPond(page)
  if (!sound) await voice.silence(true)
  for (let i = 0; i < 5; i++) {
    await expect(dots(page)).toHaveCount(i)
    await answer(page, i === 2)
    await next(page).click()
  }
  const choose = async () => {
    while ((await page.locator('.word-tile').count()) > 0) {
      await expect(page.locator('.silly-sentence')).toBeVisible()
      await page.locator('.word-tile').first().click()
      await page.waitForTimeout(200)
    }
  }
  await choose()
  // The words close up where "Change" was.
  await page.locator('.change-button').first().click()
  await page.waitForTimeout(200)
  await choose()
  await next(page).click()
  await expect(page.getByRole('heading', { name: 'You did it!' })).toBeVisible()
  await button(page, 'Play again').click()
  await expect(dots(page)).toHaveCount(0)
  await twice.hitNothingNew()
})

test('a child who leaves partway through a set goes on from there', async ({ page }) => {
  await giveVoice(page)
  await openPond(page)
  const first = await answer(page)
  await button(page, 'Back to the wood').click()
  await expect(page.locator('.wood-inside')).toBeVisible()
  await page.goto('/#/sentences/all')
  await arrived(page)
  await expect(dots(page)).toHaveCount(1)
  expect(await answer(page)).not.toBe(first)
  await expect(dots(page)).toHaveCount(2)
})

test('a child who leaves at the silly sentence has finished the set', async ({ page }) => {
  await giveVoice(page)
  await openPond(page, 4)
  await expect(dots(page)).toHaveCount(4)
  await answer(page)
  await next(page).click()
  await expect(page.locator('.silly-sentence')).toBeVisible()
  await button(page, 'Back to the wood').click()
  await expect(page.locator('.wood-inside .lily')).toHaveCount(2)
  await page.goto('/#/sentences/all')
  await expect(dots(page)).toHaveCount(0)
})

test('a full pond stays full', async ({ page }) => {
  await giveVoice(page)
  await openPond(page, 5 * 9 + 4)
  await answer(page)
  await next(page).click()
  await page.waitForTimeout(600)
  await next(page).click()
  await expect(page.locator('.end-pond .lily')).toHaveCount(7)
  await expect(page.locator('.end-pond .creature-changed')).toHaveCount(0)
})

test('a set begun on one lesson goes on when the pond opens on another, and turning a grade off takes no lily away', async ({ page }) => {
  await giveVoice(page)
  // Seven read while the pond was open on a first grade pattern: one lily, and two toward the next.
  await openPond(page, 7, 'ff')
  await page.goto('/#/')
  await arrived(page)
  const seeLilies = async () => {
    await page.goto('/#/clearing/short-vowels')
    await expect(page.locator('.wood-inside .lily')).toHaveCount(1)
  }
  await seeLilies()
  await page.goto('/#/')
  await arrived(page)
  await page.getByRole('button', { name: 'First grade' }).click()
  await seeLilies()
  await expect(page.getByRole('button', { name: 'f f, l l, s s and z z.' })).toHaveCount(0)
  await arrived(page)
  await page.getByRole('button', { name: 'Sentences' }).click()
  await expect(dots(page)).toHaveCount(2)
})

test('a beginner who has read everything gets the ones read longest ago, also after leaving and coming back that day', async ({ page }) => {
  test.setTimeout(180_000)
  await giveVoice(page)
  await openPond(page, 0, 'short-a', files.find(({ id }) => id === 'short-a')!.order)
  const visits: string[][] = []
  for (let visit = 0; visit < 4; visit++) {
    await page.goto('/#/sentences/short-a')
    await arrived(page)
    const read: string[] = []
    for (let i = 0; i < 5; i++) {
      read.push(await answer(page))
      await next(page).click()
    }
    visits.push(read)
    await button(page, 'Back to the wood').click()
    await expect(page.locator('.wood-inside')).toBeVisible()
  }
  expect(new Set(visits.slice(0, 2).flat()).size).toBe(10)
  expect(visits.slice(2)).toEqual(visits.slice(0, 2))
})

test('the way on after a finished silly sentence shows on a short phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 553 })
  await giveVoice(page)
  await openPond(page, 4)
  await answer(page)
  await next(page).click()
  await page.waitForTimeout(600)
  while ((await page.locator('.word-tile').count()) > 0) {
    await page.locator('.word-tile').first().click()
    await page.waitForTimeout(600)
  }
  await expect(button(page, 'Make another')).toBeVisible()
  await expect(next(page)).toBeInViewport({ ratio: 1 })
  await next(page).click()
  await expect(button(page, 'Play again')).toBeVisible()
  await expect(button(page, 'Play again')).toBeInViewport({ ratio: 1 })
})
