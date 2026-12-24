import { readdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { addChild } from './children'
import { giveVoice } from './fakeVoice'
import { expectReadable } from './readable'
import { MOST_STARTING_QUESTIONS, nextInStartingCheck, type StartingCheckAnswer } from '../src/record/starting-check'

const savedChildren = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('storywood') ?? '{"children":[]}').children)

/** How many patterns a child who misses nothing is found to have. With many patterns, twelve questions stop a little short of the last. */
function mostFound(patterns: number) {
  const catalog = { patterns: Array.from({ length: patterns }, (_, i) => ({ id: `${i}` })), sentences: [], stories: [] }
  const answers: StartingCheckAnswer[] = []
  for (;;) {
    const step = nextInStartingCheck(catalog, answers)
    if (step.done) return step.found.length
    answers.push({ pattern: step.ask, answer: 'right' })
  }
}

test('a new child answers the starting check by ear, and it finds what they have', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/')
  await page.getByLabel('Name').fill('Ada')
  await page.getByRole('button', { name: 'Start' }).click()
  const patterns = readdirSync('content/patterns').length
  const thanks = page.getByRole('heading', { name: 'Now I know where we can start.' })
  for (let asked = 1; asked <= MOST_STARTING_QUESTIONS && !(await thanks.isVisible()); asked++) {
    await expect.poll(async () => (await voice.spoken()).length, { intervals: [50] }).toBe(asked)
    // The last answer is thanked in place of another question.
    if (await thanks.isVisible()) break
    const word = (await voice.spoken()).at(-1)!.replace(/^Tap (.*)\.$/, '$1')
    await page.getByRole('button', { name: word, exact: true }).click()
  }
  await expect(thanks).toBeVisible()
  await expectReadable(page)
  await page.locator('.big-button').click()
  await expect(page.getByRole('button', { name: 'Change child: Ada' })).toBeVisible()
  const { patterns: found } = (await savedChildren(page))[0].record
  expect(Object.keys(found)).toHaveLength(mostFound(patterns))
  expect(found['short-a'].metBy).toBe('starting check')
})

test('the starting check waits when there is no sound', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/')
  await voice.silence(true)
  await page.getByRole('button', { name: 'Start' }).click()
  await expect(page.getByRole('alert')).toContainText('No sound')
  await expect(page.locator('.word-choice').first()).toBeDisabled()
  await voice.silence(false)
  // The button is glowing, so it never stands still.
  await page.getByRole('button', { name: 'Hear it again' }).click({ force: true })
  await expect(page.locator('.word-choice').first()).toBeEnabled()
})

test('two children share a device, and a grown-up renames and removes one', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await addChild(page, 'Ben')
  await page.getByRole('button', { name: 'Change child: Ben' }).click()
  await page.getByRole('button', { name: 'Ada' }).click()
  await page.getByRole('button', { name: 'Change child: Ada' }).click()
  await page.getByRole('button', { name: 'For grown-ups' }).click()

  const ada = page.getByRole('listitem').filter({ hasText: 'Ada' })
  await ada.getByRole('button', { name: 'Rename' }).click()
  await page.getByLabel('New name').fill('Ada B')
  await page.getByRole('button', { name: 'Save name' }).click()
  await page.getByRole('listitem').filter({ hasText: 'Ben' }).getByRole('button', { name: 'Remove' }).click()
  await expect(page.getByRole('button', { name: 'Remove Ben' })).toBeDisabled()
  await page.getByLabel('Type “remove”').fill('Remove')
  await page.getByRole('button', { name: 'Remove Ben' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(1)
  expect((await savedChildren(page)).map((c: { name: string }) => c.name)).toEqual(['Ada B'])
})

test('a backup brings a child back, and a wrong file changes nothing', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.goto('/#/grown-ups')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Save a backup' }).click()
  const path = await (await download).path()

  await page.evaluate(() => localStorage.clear())
  await page.reload()
  await page.getByLabel('Restore a backup').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('no') })
  await expect(page.getByRole('status')).toContainText('not a Storywood backup')
  await page.getByLabel('Restore a backup').setInputFiles(path)
  await expect(page.getByRole('status')).toHaveText('Restored 1 child.')
  await page.getByRole('button', { name: 'Back to the wood' }).click()
  await expect(page.getByRole('button', { name: 'Change child: Ada' })).toBeVisible()
})

test('a grown-up is told when the device will not save, and play goes on', async ({ page }) => {
  await giveVoice(page)
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError')
    }
  })
  await addChild(page, 'Ada')
  await expect(page.getByRole('alert')).toContainText('not saving progress')
  await expectReadable(page)
  await expect(page.getByRole('button', { name: 'Short vowels' })).toBeVisible()
})

test('a grown-up sees what each child knows and what to practice', async ({ page }, info) => {
  await giveVoice(page)
  await page.addInitScript(() => {
    const day = '2026-01-01'
    const met = (more: object) => ({
      metOn: day, metBy: 'lesson', finishedOn: day, steps: 0, gapFrom: day, passedCheck: false, wantsPractice: false, readings: [], misreadings: 0, ...more,
    })
    const known = { steps: 3, passedCheck: true, knownOn: day }
    const patterns = {
      'short-a': met(known), 'short-vowels': met(known), sh: met(known), a_e: met({ wantsPractice: true, steps: 1 }), o_e: met({}), ou: met({}),
    }
    const story = { finishedOn: day, lastReadOn: day }
    const sentences = Object.fromEntries(['short-a-1', 'short-a-2', 'sh-1'].map((id) => [id, { lastReadOn: day, rightOn: day }]))
    const empty = { patterns: {}, sentences: {}, stories: {}, bookmarks: {}, trickyWords: {} }
    const children = [
      { id: 'x', name: 'Ada', addedOn: day, record: { ...empty, startingCheckOn: day, patterns, sentences, stories: { one: story } } },
      { id: 'y', name: 'Ben', addedOn: day, record: empty },
    ]
    localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children, current: 'x' }))
  })
  await page.goto('/#/grown-ups')
  const child = (name: string) => page.locator('.children > li').filter({ has: page.getByRole('heading', { name }) })
  const lessons = (title: string) => child('Ada').locator('section').filter({ has: page.getByRole('heading', { name: title }) }).getByRole('listitem')
  await expect(lessons('Good to practice')).toHaveText(['a_e cake'])
  await expect(lessons('Knows well')).toHaveText(['a cat', 'e i o u pig', 'sh ship'])
  // The short vowels one at a time are counted once the lesson that mixes them is finished, and each still needs its check.
  await expect(lessons('Still learning')).toHaveText(['i pig', 'o pot', 'u sun', 'e bed', 'o_e hope', 'ou ow cloud'])
  await expect(child('Ada')).toContainText('Read so far: 1 story and 3 sentences.')
  await expect(child('Ben')).toContainText('Lessons will show here once they begin.')
  await expectReadable(page)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-grown-ups.png`, fullPage: true })
})
