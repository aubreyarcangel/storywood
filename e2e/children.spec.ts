import { readdirSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { addChild } from './children'
import { arrived } from './arrived'
import { giveVoice } from './fakeVoice'
import { expectReadable } from './readable'
import { tapTwice } from './tapTwice'
import written from '../content/lines.json' with { type: 'json' }
import { MOST_STARTING_QUESTIONS } from '../src/record/starting-check'

const WELCOME = written.checks.startingBegin

const savedChildren = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('storywood') ?? '{"children":[]}').children)

test('a new child answers the starting check by ear, and it finds what they have', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/children')
  await page.getByLabel('Name').fill('Ada')
  await page.getByRole('button', { name: 'Yes' }).click()
  const patterns = readdirSync('content/patterns').length
  const thanks = page.getByRole('heading', { name: 'Now I know where we can start.' })
  for (let asked = 1; asked <= MOST_STARTING_QUESTIONS && !(await thanks.isVisible()); asked++) {
    await expect.poll(async () => (await voice.spoken()).length, { intervals: [50] }).toBe(asked + 1)
    // The welcome comes once, before the first word.
    expect((await voice.spoken()).lastIndexOf(WELCOME)).toBe(0)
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
  // The questions can stop a little short of the last of many patterns.
  expect(Object.keys(found).length).toBeGreaterThan(patterns * 0.9)
  expect(found['short-a'].metBy).toBe('starting check')
})

test('a few lucky answers in the starting check are not saved before the misses that follow', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/children')
  await page.getByRole('button', { name: 'Yes' }).click()
  const thanks = page.getByRole('heading', { name: 'Now I know where we can start.' })
  const choices = page.locator('.word-choice')
  for (let asked = 1; asked <= MOST_STARTING_QUESTIONS && !(await thanks.isVisible()); asked++) {
    await expect.poll(async () => (await voice.spoken()).length, { intervals: [50] }).toBe(asked + 1)
    if (await thanks.isVisible()) break
    const word = (await voice.spoken()).at(-1)!.replace(/^Tap (.*)\.$/, '$1')
    const words = await choices.allTextContents()
    await choices.nth(asked <= 6 ? words.indexOf(word) : words.findIndex((other) => other !== word)).click()
  }
  await expect(thanks).toBeVisible()
  // After six right answers the check guessed that about thirty patterns were known. The misses then took a third of them back. What is left
  // grows a little with every set of lessons: 14 of 60, 19 of 105 and 20 of 117.
  const { patterns: found } = (await savedChildren(page))[0].record
  expect(Object.keys(found).length).toBeGreaterThan(5)
  expect(Object.keys(found).length).toBeLessThan(readdirSync('content/patterns').length / 5)
})

test('on a phone on its side, the next question of the starting check opens at its top', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.setViewportSize({ width: 568, height: 320 })
  await page.goto('/#/children')
  await page.getByRole('button', { name: 'Yes' }).click()
  const choice = page.locator('.word-choice').last()
  await expect.poll(voice.spoken).toHaveLength(2)
  await choice.scrollIntoViewIfNeeded()
  expect(await page.evaluate(() => scrollY)).toBeGreaterThan(0)
  await choice.click()
  await expect.poll(voice.spoken).toHaveLength(3)
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0)
})

test('the welcome is said once: hearing it again repeats only the question', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/children')
  await voice.hold(true)
  await page.getByRole('button', { name: 'Yes' }).dblclick()
  await expect.poll(voice.spoken).toEqual([WELCOME])
  // The words wait for the question, and not only for the welcome.
  await expect(page.locator('.word-choice').first()).toBeDisabled()
  await arrived(page)
  const again = page.getByRole('button', { name: 'Hear it again' })
  await again.click()
  await expect.poll(voice.spoken).toEqual([WELCOME, expect.stringMatching(/^Tap \w+\.$/)])
  await expect(page.locator('.word-choice').first()).toBeDisabled()
  await voice.hold(false)
  await expect(page.locator('.word-choice').first()).toBeEnabled()
  await again.click()
  await expect.poll(async () => (await voice.spoken()).length).toBe(3)
  const [, asked, repeated] = await voice.spoken()
  expect(repeated).toBe(asked)
})

test('leaving during the welcome says nothing more, and the check can be had later', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/children')
  await voice.hold(true)
  await page.getByRole('button', { name: 'Yes' }).click()
  await expect.poll(voice.spoken).toEqual([WELCOME])
  await page.getByRole('button', { name: 'Back to the wood' }).click()
  await expect(page.getByRole('button', { name: /^Change child/ })).toBeVisible()
  await voice.hold(false)
  await page.waitForTimeout(300)
  expect(await voice.spoken()).toEqual([WELCOME])
  expect((await savedChildren(page))[0].record.startingCheckOn).toBeUndefined()
  await page.goto('/#/starting-check')
  await expect.poll(voice.spoken).toEqual([WELCOME, WELCOME, expect.stringMatching(/^Tap \w+\.$/)])
})

test('after the iPad is locked during the welcome, only the question is asked', async ({ page }) => {
  const voice = await giveVoice(page)
  const hide = (hidden: boolean) =>
    page.evaluate((hidden) => {
      Object.defineProperty(document, 'hidden', { value: hidden, configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
    }, hidden)
  await page.goto('/#/children')
  await voice.hold(true)
  await page.getByRole('button', { name: 'Yes' }).click()
  await expect.poll(voice.spoken).toEqual([WELCOME])
  await hide(true)
  await voice.hold(false)
  await hide(false)
  await expect(page.locator('.word-choice').first()).toBeEnabled()
  expect(await voice.spoken()).toEqual([WELCOME, expect.stringMatching(/^Tap \w+\.$/)])
})

test('a welcome that cannot be played does not hold up the question', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/children')
  await voice.silence('lets-find-a-good-place')
  await page.getByRole('button', { name: 'Yes' }).click()
  await expect(page.locator('.word-choice').first()).toBeEnabled()
  expect(await voice.spoken()).toEqual([expect.stringMatching(/^Tap \w+\.$/)])
})

for (const way of ['the button', 'a word']) {
  test(`the starting check waits when there is no sound, and asks again when ${way} is tapped`, async ({ page }) => {
    const voice = await giveVoice(page)
    await page.goto('/#/children')
    await voice.silence(true)
    await page.getByRole('button', { name: 'Yes' }).click()
    await expect(page.getByRole('alert')).toContainText('No sound')
    await expect(page.locator('.word-choice').first()).toBeDisabled()
    await voice.silence(false)
    await arrived(page)
    // The button is glowing, so it never stands still.
    await (way === 'the button' ? page.getByRole('button', { name: 'Hear it again' }) : page.locator('.word-choice').first()).click({ force: true })
    await expect(page.locator('.word-choice').first()).toBeEnabled()
    await expect(page.locator('.word-choice[aria-pressed=true]')).toHaveCount(0)
    // Nothing had sounded, so the welcome was still to come.
    expect(await voice.spoken()).toEqual([WELCOME, expect.stringMatching(/^Tap \w+\.$/)])
  })
}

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
  await expect(page.locator('.children > li')).toHaveCount(1)
  expect((await savedChildren(page)).map((c: { name: string }) => c.name)).toEqual(['Ada B'])
})

test('no button takes the place of "Add a child" or "Go back" in time for the second tap, and nor does the backup to restore', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.goto('/#/children')
  const back = page.getByRole('button', { name: 'Go back' })
  const add = page.getByRole('button', { name: 'Add a child' })
  const waiting = /.*/
  await add.click()
  await expect(back).toHaveAttribute('data-arriving', waiting)
  await back.click()
  await expect(add).toHaveAttribute('data-arriving', waiting)
  // It moves when the screen changes, so it waits too.
  await expect(page.getByRole('button', { name: 'For grown-ups' })).toHaveAttribute('data-arriving', waiting)
  await page.getByRole('button', { name: 'For grown-ups' }).click()
  const restore = page.locator('label').filter({ hasText: 'Restore a backup' })
  await expect(restore).toHaveAttribute('data-arriving', waiting)
  await expect(restore).not.toHaveAttribute('data-arriving', waiting)
  // Closing a child's form there moves everything under it, and so does closing the form that adds a child.
  await page.getByRole('button', { name: 'Rename' }).click()
  await expect(restore).not.toHaveAttribute('data-arriving', waiting)
  await page.getByRole('button', { name: 'Cancel' }).click()
  await Promise.all([
    expect(add).toHaveAttribute('data-arriving', waiting),
    expect(page.getByRole('button', { name: 'See the sheets' })).toHaveAttribute('data-arriving', waiting),
    expect(restore).toHaveAttribute('data-arriving', waiting),
  ])
  await expect(add).not.toHaveAttribute('data-arriving', waiting)
  await add.click()
  await page.getByRole('button', { name: 'Cancel' }).click()
  await Promise.all([
    expect(page.getByRole('button', { name: 'See the sheets' })).toHaveAttribute('data-arriving', waiting),
    expect(page.getByRole('button', { name: 'Save a backup' })).toHaveAttribute('data-arriving', waiting),
    expect(restore).toHaveAttribute('data-arriving', waiting),
  ])
})

test('a grown-up adds a child from the page for grown-ups, and nobody else changes', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.goto('/#/grown-ups')
  const before = await savedChildren(page)
  const add = page.getByRole('button', { name: 'Add a child' })
  await tapTwice(add)
  // The form closes, and what is below it moves up under the finger.
  await tapTwice(page.getByRole('button', { name: 'Cancel' }))
  await expect(add).toBeVisible()
  await expect(page).toHaveURL(/grown-ups/)
  await tapTwice(add)
  await page.getByLabel('Name').fill('Ben')
  await expectReadable(page)
  await tapTwice(page.getByRole('button', { name: 'Yes', exact: true }))
  await expect(page).toHaveURL(/starting-check/)
  await page.getByRole('button', { name: 'Back to the wood' }).click()
  await expect(page.getByRole('button', { name: 'Change child: Ben' })).toBeVisible()
  const after = await savedChildren(page)
  expect(after.map((c: { name: string }) => c.name)).toEqual(['Ada', 'Ben'])
  expect(after[0]).toEqual(before[0])
})

test('the button that changes child shows its sign, however long the name', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'A very long name for one child')
  const button = page.getByRole('button', { name: /^Change child/ })
  const sign = await button.locator('svg').boundingBox()
  const edge = await button.boundingBox()
  expect(sign!.width).toBeGreaterThanOrEqual(20)
  expect(sign!.x + sign!.width).toBeLessThan(edge!.x + edge!.width)
  expect(edge!.x + edge!.width).toBeLessThanOrEqual(page.viewportSize()!.width)
  // The smallest phone.
  await page.setViewportSize({ width: 320, height: 568 })
  const grade = await page.getByText('2nd', { exact: true }).boundingBox()
  expect((await button.boundingBox())!.x).toBeGreaterThan(grade!.x + grade!.width)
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
  await expect(lessons('Knows well')).toHaveText(['a hat', 'e i o u bug', 'sh ship'])
  // The short vowels one at a time are counted once the lesson that mixes them is finished, and each still needs its check.
  await expect(lessons('Still learning')).toHaveText(['i pig', 'o pot', 'u cup', 'e bed', 'o_e rose', 'ou ow mouse'])
  await expect(child('Ada')).toContainText('Read so far: 1 story and 3 sentences.')
  await expect(child('Ben')).toContainText('Lessons will show here once they begin.')
  await expect(page.locator('section').filter({ has: page.getByRole('heading', { name: 'How to help' }) }).getByRole('listitem')).toHaveCount(4)
  await expectReadable(page)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-grown-ups.png`, fullPage: true })
})
