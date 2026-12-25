import { expect, test, type Page } from '@playwright/test'
import lines from '../content/garden-lines.json' with { type: 'json' }
import { arrived } from './arrived'
import { addChild } from './children'
import { giveVoice } from './fakeVoice'
import { button } from './play'
import { tapEverythingTwice } from './tapTwice'

const letters = (page: Page) => button(page, 'Letters')
const arch = (page: Page) => button(page, 'Letter garden')
const nest = (page: Page, name: string) => button(page, `Letters ${name}`)

/** Changes what is saved of the child's letters, and opens the app as from the home screen. */
async function openWith(page: Page, saved: object) {
  await page.evaluate((change) => {
    const file = JSON.parse(localStorage.getItem('storywood')!)
    file.children[0].record.letters = change
    localStorage.setItem('storywood', JSON.stringify(file))
  }, saved)
  await page.goto('about:blank')
  await page.goto('/')
}
const LESSONS = ['a-m', 's-t', 'p-i', 'n-f', 'o-h', 'd-u', 'c-r', 'g-l', 'b-e', 'j-w', 'k-v', 'y-z']
const learning = { on: '2026-01-01', learning: true }

async function look(page: Page, project: string, name: string) {
  if (!process.env.LOOK) return
  await arrived(page)
  await page.screenshot({ path: `${process.env.LOOK}/${project}-garden-${name}.png` })
}

test('the wood has an arch only while the abc button is on, and nothing else moves for it', async ({ page }, info) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await expect(letters(page)).toHaveAttribute('aria-pressed', 'false')
  await expect(arch(page)).toHaveCount(0)
  const places = () => page.locator('.wood-deep .tap').evaluateAll((all) => all.map((one) => `${one.getAttribute('aria-label')} ${one.getAttribute('transform')}`))
  const before = await places()
  await letters(page).click()
  await expect(arch(page)).toBeVisible()
  expect((await places()).filter((one) => !one.startsWith('Letter garden'))).toEqual(before)
  await look(page, info.project.name, 'wood')
  await letters(page).click()
  await expect(arch(page)).toHaveCount(0)
})

test('turning the abc button on does not leave the wood, when the app was opened with no address', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.goto('about:blank')
  await page.goto('/')
  await letters(page).click()
  await expect(arch(page)).toBeVisible()
})

test('a child who learns letters opens the app in the garden, and the arch goes both ways', async ({ page }, info) => {
  const voice = await giveVoice(page)
  await addChild(page, 'Ada')
  await openWith(page, { chosen: learning, found: {}, finished: {} })
  await expect(page.locator('.tap[aria-label^="Letters "]')).toHaveCount(12)
  await expect(page.getByTestId('lantern')).toBeVisible()
  await look(page, info.project.name, 'garden')
  await arrived(page)
  const boxes = await page.locator('.wood-inside .tap').evaluateAll((all) => all.map((one) => (({ x, y, right, bottom }) => ({ x, y, right, bottom }))(one.getBoundingClientRect())))
  const [wayOut, nests] = [boxes.at(-1)!, boxes.slice(0, -1)]
  expect(nests.filter((one) => one.x < wayOut.right && one.right > wayOut.x && one.bottom > wayOut.y + 1), 'nests under the arch').toEqual([])
  // The first tap says the letters' sounds, and the next one opens the lesson.
  await arrived(page)
  await nest(page, 'p and i').click()
  await expect.poll(voice.spoken).toEqual(['/p/', '/i/'])
  await expect(page.locator('.go')).toHaveCount(1)
  // Another nest is chosen first, too.
  await arrived(page)
  await nest(page, 's and t').click()
  await expect(nest(page, 's and t')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.go')).toBeVisible()
  await look(page, info.project.name, 'chosen')
  await arrived(page)
  await nest(page, 's and t').click()
  await expect(page.getByRole('img', { name: '0 of 7 steps done' })).toBeVisible()
  await button(page, 'Back to the garden').click()
  await expect(nest(page, 's and t')).toBeVisible()
  await arrived(page)
  await button(page, 'Back to the wood').click()
  await expect(arch(page)).toBeVisible()
  await arrived(page)
  await arch(page).click()
  await expect(nest(page, 's and t')).toBeVisible()
})

test('after the last lesson the app opens in the wood, and the garden is still there', async ({ page }, info) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await openWith(page, { chosen: learning, found: {}, finished: Object.fromEntries(LESSONS.map((id) => [id, '2026-01-01'])) })
  await expect(arch(page)).toBeVisible()
  await arrived(page)
  await arch(page).click()
  await expect(nest(page, 's and t')).toBeVisible()
  await look(page, info.project.name, 'hatched')
})

test('the grade buttons, with one for letters, leave a long name room', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Bartholomew Alexander')
  const last = (await button(page, 'Second grade').boundingBox())!
  const name = (await page.locator('.who-is-reading').boundingBox())!
  expect(name.x).toBeGreaterThanOrEqual(last.x + last.width)
  expect(name.width).toBeGreaterThanOrEqual(64)
})

test('a child who taps everything twice turns the letters on and goes through the arch once', async ({ page }) => {
  await giveVoice(page)
  const twice = await tapEverythingTwice(page)
  await addChild(page, 'Ada')
  await arrived(page)
  await letters(page).click()
  await twice.hitNothingNew()
  await expect(letters(page)).toHaveAttribute('aria-pressed', 'true')
  await arch(page).click()
  await expect(nest(page, 's and t')).toBeVisible()
  await arrived(page)
  await nest(page, 's and t').click()
  await twice.hitNothingNew()
  await expect(page.locator('.go')).toBeVisible()
})

test('the garden is not there for a child who does not learn letters', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.goto('/#/letter-garden')
  await expect(letters(page)).toBeVisible()
  await expect(page).not.toHaveURL(/letter-garden/)
})
