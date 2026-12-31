import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { WORDS_IN_A_ROW } from '../src/content/apart'
import { addChild } from './children'
import { giveVoice } from './fakeVoice'
import { button, playToTheEnd } from './play'
import { expectReadable } from './readable'
import { tapTwice } from './tapTwice'

const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('storywood')!).children[0].record)

/** Saves a child's progress before the first page opens. Leaving a page that has only just opened, to save it there, now and then breaks Safari's engine. */
async function saveFirst(page: Page, record: object) {
  await page.addInitScript((text) => localStorage.getItem('storywood') ?? localStorage.setItem('storywood', text), fileOf(record))
}

const fileOf = (record: object) => JSON.stringify({ app: 'storywood', version: 1, current: 'a', children: [{ id: 'a', name: 'Ada', addedOn: '2026-01-01', record }] })

async function expectNoWider(page: Page) {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0)
}

test('the words a child makes in a lesson are in their book, today and after the app is closed', async ({ page }) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  const voice = await giveVoice(page)
  await addChild(page, 'Ada')

  await button(page, 'Treehouse').click()
  await button(page, 'My words').click()
  await expect(page.getByText('Make a word and it will live here.')).toBeVisible()
  await expectReadable(page)

  await page.goto('/#/pattern/short-a')
  await playToTheEnd(page, voice.spoken, async () => {})
  // Every word the voice asked to be made or spelled, and none that was only tapped.
  const asked = new Set((await voice.spoken()).flatMap((said) => /^(?:Make|Spell) (\w+)\.$/.exec(said)?.[1] ?? []))
  const made = Object.keys((await saved(page)).wordsMade)
  expect([...asked].filter((word) => !made.includes(word))).toEqual([])
  expect(made.filter((word) => !asked.has(word)).length, 'only the word made in the lesson besides').toBeLessThanOrEqual(1)

  const count = page.locator('.end-words')
  await expect(count).toContainText(`${made.length} of 15 words`)
  await expectReadable(page)
  await expectNoWider(page)
  await count.click()
  await expect(page.locator('.word-page .sounded-word')).toHaveText(made)
  await expectReadable(page)
  await expectNoWider(page)
  await expect(page.locator('.word-page')).toBeVisible()
  await button(page, made[0]!).click()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe(made[0])

  // Another address starts the app again.
  await page.goto('/?again#/treehouse')
  await page.getByRole('button', { name: `My words ${made.length} words` }).click()
  await page.locator('.word-page-card').click()
  await expect(page.locator('.word-page .sounded-word')).toHaveText(made)
  expect(problems).toEqual([])
})

test('long words stay in their columns, and a tall creature keeps its head', async ({ page }) => {
  await giveVoice(page)
  const grown = { metOn: '2026-01-01', metBy: 'lesson', finishedOn: '2026-01-01', steps: 3, gapFrom: '2026-01-10', passedCheck: true, knownOn: '2026-01-10', wantsPractice: false, readings: [], misreadings: 0 }
  const words = ['motion', 'invention', 'collection', 'connection', 'subtraction', 'inspection', 'action', 'caption']
  await saveFirst(page, { patterns: { tion: grown }, sentences: {}, stories: {}, bookmarks: {}, trickyWords: {}, wordsMade: Object.fromEntries(words.map((word) => [word, '2026-01-01'])) })
  await page.goto('/#/words/tion')
  await expect(page.locator('.word-page .sounded-word')).toHaveCount(words.length)
  const over = await page.locator('.word-page > li').evaluateAll((items) =>
    items.filter((item) => item.firstElementChild!.getBoundingClientRect().width > item.getBoundingClientRect().width + 1).map((item) => item.textContent),
  )
  expect(over).toEqual([])
  const cut = await page.locator('.word-creature').evaluate((svg) => {
    const top = svg.getBoundingClientRect().top
    return [...svg.querySelectorAll('image')].filter((image) => image.getBoundingClientRect().top < top - 1).length
  })
  expect(cut, 'pictures that start above the page they are in').toBe(0)
  await expectNoWider(page)
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/word-book-${test.info().project.name}.png` })
})

test('a child turns the pages, and progress saved before there was a book is kept', async ({ page }) => {
  await giveVoice(page)
  const pattern = { metOn: '2026-01-01', metBy: 'lesson', finishedOn: '2026-01-01', steps: 3, gapFrom: '2026-01-10', passedCheck: true, knownOn: '2026-01-10', wantsPractice: false, readings: [], misreadings: 0 }
  const record = { patterns: { 'short-a': pattern }, sentences: {}, stories: {}, bookmarks: {}, trickyWords: {} }
  await saveFirst(page, record)
  await page.goto('/#/words')
  await expect(page.getByText('Make a word and it will live here.')).toBeVisible()
  expect(await saved(page)).toEqual(record)

  // A word that has left the lessons since is kept, and not shown. *Cat* is also a word of c or k, which this child has not met.
  const patterns = { 'short-a': pattern, sh: pattern, es_end: pattern }
  const later = { ...record, patterns, wordsMade: { cat: '2026-01-01', ship: '2026-01-02', glasses: '2026-01-03', zebra: '2026-01-03' } }
  await page.evaluate((text) => localStorage.setItem('storywood', text), fileOf(later))
  await page.goto('/?again#/words')
  await expect(page.locator('.word-page-card')).toHaveCount(3)
  await page.locator('.word-page-card').first().click()
  await expect(button(page, 'Back')).toBeHidden()
  // A double tap turns one page.
  await tapTwice(button(page, 'Next'))
  await page.waitForTimeout(600)
  await expect(button(page, 'ship')).toBeVisible()
  await button(page, 'Next').click()
  await expect(button(page, 'glasses')).toBeVisible()
  // The order that keeps some words apart goes by this many in a row.
  const inARow = await page.locator('.word-page').evaluate((list) => getComputedStyle(list).gridTemplateColumns.split(' ').length)
  expect(inARow).toBe(page.viewportSize()!.width <= 600 ? WORDS_IN_A_ROW[0] : WORDS_IN_A_ROW[1])
  await expectNoWider(page)
  await expect(button(page, 'Next')).toBeHidden()
  await button(page, 'All my words').click()
  await expect(page.locator('.word-page-card')).toHaveCount(3)
  await page.goto('/#/treehouse')
  await expect(button(page, 'My words 3 words')).toBeVisible()
})

test('a lesson stopped partway goes on with the chain it was about to ask, not the one just made', async ({ page }) => {
  const voice = await giveVoice(page)
  const { chains } = JSON.parse(readFileSync('content/patterns/sh.json', 'utf8')) as { chains: { steps: { word: string }[] }[] }
  // The pairs, the second chain and its reading are done, so the first chain comes now.
  const now = new Date()
  const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-')
  const sh = { metOn: today, metBy: 'lesson', steps: 0, gapFrom: today, passedCheck: false, place: { on: today, stepsDone: 3, chains: [1, 0] }, wantsPractice: false, readings: [], misreadings: 0 }
  const wordsMade = Object.fromEntries(chains[1]!.steps.map(({ word }) => [word, today]))
  await saveFirst(page, { patterns: { sh }, sentences: {}, stories: {}, bookmarks: {}, trickyWords: {}, wordsMade })
  await page.goto('/#/pattern/sh')
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe(`Make ${chains[0]!.steps[0]!.word}.`)
})
