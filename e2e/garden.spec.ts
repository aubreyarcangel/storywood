import { expect, test, type Locator, type Page } from '@playwright/test'
import { arrived } from './arrived'
import { addChild, reopen } from './children'
import { giveVoice } from './fakeVoice'
import { button } from './play'
import { tapEverythingTwice, tapTwice } from './tapTwice'

const letters = (page: Page) => button(page, 'Letters')
const arch = (page: Page) => button(page, 'Letter garden')
const nest = (page: Page, name: string) => button(page, `Letters ${name}`)

/** Changes what is saved of the child's letters, and opens the app as from the home screen, in a page of its own. */
async function openWith(page: Page, saved: object) {
  await page.evaluate((change) => {
    const file = JSON.parse(localStorage.getItem('storywood')!)
    file.children[0].record.letters = change
    localStorage.setItem('storywood', JSON.stringify(file))
  }, saved)
  return reopen(page, '/')
}
const LESSONS = ['a-m', 's-t', 'p-i', 'n-f', 'o-h', 'd-u', 'c-r', 'g-l', 'b-e', 'j-w', 'k-v', 'y-z']
const learning = { on: '2026-01-01', learning: true }

const GRADES = ['Kindergarten', 'First grade', 'Second grade']
const clearings = (page: Page) => page.locator('.wood-deep')
const onButtons = (page: Page) => page.getByRole('group', { name: 'Grades to show' }).locator('[aria-pressed="true"]').allTextContents()

/** Turns the letters on and every grade off, in the wood. */
async function onlyLetters(page: Page) {
  await letters(page).click()
  await expect(arch(page)).toBeVisible()
  for (const grade of GRADES) await button(page, grade).click()
  await expect(nest(page, 'a and m')).toBeVisible()
}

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

test('turning the abc button on does not leave the wood, when the app was opened with no address', async ({ page: first }) => {
  await giveVoice(first)
  await addChild(first, 'Ada')
  const { page } = await reopen(first, '/')
  await letters(page).click()
  await expect(arch(page)).toBeVisible()
})

test('a child who learns letters opens the app in the garden, and the arch goes both ways', async ({ page: first }, info) => {
  await giveVoice(first)
  await addChild(first, 'Ada')
  const { page, voice } = await openWith(first, { chosen: learning, found: {}, finished: {} })
  await expect(page.locator('.tap[aria-label^="Letters "]')).toHaveCount(12)
  await expect(page.getByTestId('pointer')).toBeVisible()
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
  await expect(page.getByRole('img', { name: '0 of 10 steps done' })).toBeVisible()
  await button(page, 'Back to the garden').click()
  await expect(nest(page, 's and t')).toBeVisible()
  await arrived(page)
  await button(page, 'Back to the wood').click()
  await expect(arch(page)).toBeVisible()
  await arrived(page)
  await arch(page).click()
  await expect(nest(page, 's and t')).toBeVisible()
})

test('after the last lesson the app opens in the wood, and the garden is still there', async ({ page: first }, info) => {
  await giveVoice(first)
  await addChild(first, 'Ada')
  const { page } = await openWith(first, { chosen: learning, found: {}, finished: Object.fromEntries(LESSONS.map((id) => [id, '2026-01-01'])) })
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

test('with every grade off and abc on, the letter garden is there by itself, and any grade brings the wood back', async ({ page: first }, info) => {
  await giveVoice(first)
  await addChild(first, 'Ada')
  await onlyLetters(first)
  await expect.poll(() => onButtons(first)).toEqual(['abc'])
  await expect(clearings(first)).toHaveCount(0)
  // There is no wood to go to, so there is no arch.
  await expect(button(first, 'Back to the wood')).toHaveCount(0)
  await arrived(first)
  const boxes = (all: Element[]) => all.map((one) => (({ x, y, right, bottom }) => ({ x, y, right, bottom }))(one.getBoundingClientRect()))
  const nests = await first.locator('.wood-inside .tap').evaluateAll(boxes)
  const over = await first.locator('.grade-buttons button, .who-is-reading').evaluateAll(boxes)
  expect(nests).toHaveLength(12)
  expect(over).toHaveLength(5)
  for (const one of over) expect(nests.filter((at) => at.x < one.right && at.right > one.x && at.y < one.bottom && at.bottom > one.y), 'nests under a button').toEqual([])
  await look(first, info.project.name, 'only-letters')
  // The last button on stays on.
  await letters(first).click()
  await expect(letters(first)).toHaveClass(/wobble/)
  await expect(nest(first, 'a and m')).toBeVisible()

  // It is kept when the app opens again, and a lesson comes back to it.
  const { page } = await reopen(first, '/#/')
  await expect.poll(() => onButtons(page)).toEqual(['abc'])
  await arrived(page)
  await nest(page, 'a and m').click()
  await arrived(page)
  await nest(page, 'a and m').click()
  await button(page, 'Back to the garden').click()
  await expect.poll(() => onButtons(page)).toEqual(['abc'])
  await arrived(page)
  await button(page, 'First grade').click()
  await expect(clearings(page)).toBeVisible()
  await expect(arch(page)).toBeVisible()
  await expect(nest(page, 'a and m'), 'the garden is gone').toHaveCount(0)
  expect(await onButtons(page)).toEqual(['abc', '1st'])
})

test('a double tap on the last grade opens the garden and stays there, and one in the garden opens the wood and stays there', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await letters(page).click()
  await button(page, 'First grade').click()
  await button(page, 'Second grade').click()
  await tapTwice(button(page, 'Kindergarten'))
  await page.waitForTimeout(300)
  expect(await onButtons(page)).toEqual(['abc'])
  await expect(nest(page, 'a and m')).toBeVisible()
  await tapTwice(button(page, 'Kindergarten'))
  await page.waitForTimeout(300)
  expect(await onButtons(page)).toEqual(['abc', 'K'])
  await expect(clearings(page)).toBeVisible()
})

test('a child who sees only letters and has done them all goes through the arch to a wood with every grade', async ({ page: first }, info) => {
  await giveVoice(first)
  await addChild(first, 'Ada')
  await onlyLetters(first)
  const { page } = await openWith(first, { chosen: learning, found: {}, finished: Object.fromEntries(LESSONS.map((id) => [id, '2026-01-01'])) })
  await expect(nest(page, 'a and m')).toBeVisible()
  await arrived(page)
  // The arrow is beside the arch, below the last row of nests.
  const top = async (one: Locator) => (await one.boundingBox())!.y
  expect(await top(page.getByTestId('pointer'))).toBeGreaterThan(await top(button(page, 'Back to the wood')))
  await look(page, info.project.name, 'only-letters-done')
  await arrived(page)
  await button(page, 'Back to the wood').click()
  await expect(clearings(page)).toBeVisible()
  expect(await onButtons(page)).toEqual(['abc', 'K', '1st', '2nd'])
  await expect(page.getByTestId('pointer')).toBeVisible()
  await look(page, info.project.name, 'wood-after-letters')
})

test('moving on to words, on the page for grown-ups, brings the wood back for a child who saw only letters', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await onlyLetters(page)
  await page.goto('/#/grown-ups')
  await button(page, 'Move on to words').click()
  await expect(clearings(page)).toBeVisible()
  expect(await onButtons(page)).toEqual(['K', '1st', '2nd'])
})

test('stories cannot be reached with only letters on, not even with Back, and the way out names the garden', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await letters(page).click()
  await button(page, 'Treehouse').click()
  await expect(page).toHaveURL(/treehouse/)
  await button(page, 'Back to the wood').click()
  for (const grade of GRADES) await button(page, grade).click()
  await expect(nest(page, 'a and m')).toBeVisible()
  await page.goBack()
  await expect(page).not.toHaveURL(/treehouse/)
  await expect(nest(page, 'a and m')).toBeVisible()
  await page.goto('/#/grown-ups')
  await button(page, 'Back to the garden').click()
  await expect(nest(page, 'a and m')).toBeVisible()
})
