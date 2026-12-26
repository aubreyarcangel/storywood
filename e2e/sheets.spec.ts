import { readdirSync, readFileSync } from 'node:fs'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { addChild, reopen } from './children'
import { giveVoice } from './fakeVoice'
import { expectReadable } from './readable'

const patternIds = readdirSync('content/patterns').map((name) => name.replace('.json', ''))
const mixed: { id: string; patterns: string[]; headings?: Record<string, string> }[] = JSON.parse(readFileSync('content/mixed-sheets.json', 'utf8')).sheets
const ids = [...patternIds, ...mixed.map(({ id }) => id)]
const written = (id: string) => JSON.parse(readFileSync(`content/patterns/${id}.json`, 'utf8'))
const openSheet = async (page: Page, id: string) => {
  const mix = mixed.find((sheet) => sheet.id === id)
  const name = mix ? mix.patterns.map((one) => mix.headings?.[one] ?? written(one).label).join(' ') : `${written(id).label}, ${written(id).example}`
  await page.goto(`/#/sheets/${id}`)
  await expect(page.locator('.sheet')).toHaveAccessibleName(`Reading sheets: ${name}`)
  await expect(page.getByRole('button', { name: 'Print', exact: true })).toBeEnabled()
}

test('a grown-up finds a sheet and prints it', async ({ page }) => {
  await giveVoice(page)
  await page.addInitScript(() => {
    window.print = () => document.body.setAttribute('data-printed', 'yes')
  })
  await addChild(page, 'Ada')
  await page.goto('/#/grown-ups')
  await page.getByRole('button', { name: 'See the sheets' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(ids.length)
  await expectReadable(page)
  await page.getByRole('button', { name: 'sh ship' }).click()
  await expect(page.locator('.sheet')).toContainText('The dog can dash to the shed.')
  await page.getByRole('button', { name: 'Print', exact: true }).click()
  await expect(page.locator('body')).toHaveAttribute('data-printed', 'yes')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('the list shows only the sheets of the grades that are on, and remembers them', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.goto('/#/sheets')
  const grades = page.getByRole('group', { name: 'Grades to show' })
  const sheet = (name: string) => page.getByRole('listitem').getByRole('button', { name, exact: true })
  await expect(grades.getByRole('button')).toHaveText(['K', '1st', '2nd'])
  await expect(page.getByRole('listitem')).toHaveCount(ids.length)

  await grades.getByRole('button', { name: 'First grade' }).click()
  await grades.getByRole('button', { name: 'Second grade' }).click()
  const kindergarten = patternIds.filter((id) => written(id).grade === 'K')
  // Its own sheets, and the one mixed sheet that has nothing from a later grade.
  await expect(page.getByRole('listitem')).toHaveCount(kindergarten.length + 1)
  await expect(sheet('sh ship')).toBeVisible()
  await expect(sheet('sh ch th ng nk qu')).toHaveCount(0)
  await expectReadable(page)
  // The last one stays on.
  await grades.getByRole('button', { name: 'Kindergarten' }).click()
  await expect(grades.getByRole('button', { name: 'Kindergarten' })).toHaveAttribute('aria-pressed', 'true')

  // The choice is still there after looking at a sheet, and after opening the app again.
  await sheet('sh ship').click()
  await page.getByRole('button', { name: 'All sheets' }).click()
  await expect(page.getByRole('listitem')).toHaveCount(kindergarten.length + 1)
  await page.goto('/#/')
  // It leaves the child's wood as it was.
  await expect(page.getByRole('button', { name: 'Second grade' })).toHaveAttribute('aria-pressed', 'true')
  const { page: again } = await reopen(page, '/#/sheets')
  await expect(again.getByRole('listitem')).toHaveCount(kindergarten.length + 1)
})

test('the list and each sheet open at the top, however far down the button was', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.goto('/#/grown-ups')
  // So short that every page here has to scroll.
  await page.setViewportSize({ width: page.viewportSize()!.width, height: 400 })
  const scrolled = () => page.evaluate(() => scrollY)
  const tapFarDown = async (button: Locator) => {
    await button.evaluate((one) => one.scrollIntoView({ block: 'end' }))
    expect(await scrolled()).toBeGreaterThan(100)
    await button.click()
  }
  await tapFarDown(page.getByRole('button', { name: 'See the sheets' }))
  await expect(page.getByRole('heading', { name: 'Reading sheets' })).toBeInViewport()
  expect(await scrolled()).toBe(0)
  await tapFarDown(page.getByRole('listitem').last().getByRole('button'))
  await expect(page.getByRole('button', { name: 'Print', exact: true })).toBeInViewport()
  expect(await scrolled()).toBe(0)
})

test('every sheet keeps its words apart and inside the page', async ({ page }) => {
  await giveVoice(page)
  for (const id of ids) {
    await openSheet(page, id)
    const wrong = await page.locator('.sheet').evaluate((sheet: SVGSVGElement) => {
      const { width, height } = sheet.viewBox.baseVal
      const boxes = [...sheet.querySelectorAll('text')].map((text) => ({ says: text.textContent, size: text.getAttribute('font-size'), box: text.getBBox() }))
      // A line of type is taller than its letters, so only its middle has to be clear of the next.
      const meet = (a: DOMRect, b: DOMRect) => a.x < b.x + b.width + 6 && b.x < a.x + a.width + 6 && Math.abs(a.y + a.height / 2 - b.y - b.height / 2) < 12
      // Less than two spaces between a row's words, and *snowball* and *lunchbox* look like one.
      const words = boxes.filter(({ size }) => size === '40')
      const close = words.filter(({ box }, i) => words[i - 1]?.box.y === box.y && box.x - words[i - 1]!.box.x - words[i - 1]!.box.width < 24)
      return [
        ...close.map(({ says }) => `${says} is too close to the word before it`),
        ...boxes.filter(({ box }) => box.x < 0 || box.x + box.width > width || box.y + box.height > height + 4).map(({ says }) => `${says} runs off`),
        ...boxes.flatMap((a, i) => boxes.slice(i + 1).filter((b) => meet(a.box, b.box)).map((b) => `${a.says} meets ${b.says}`)),
      ]
    })
    expect.soft(wrong, id).toEqual([])
  }
})

test('every sheet prints on one page, whatever the margins', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium', 'Only Chrome can print from a test')
  await giveVoice(page)
  for (const id of ids) {
    await openSheet(page, id)
    const pdf = await page.pdf({ format: 'Letter', preferCSSPageSize: false })
    expect.soft(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g), id).toHaveLength(1)
  }
  for (const margin of ['0in', '0.25in', '1in']) {
    // The page's own margin wins over the one asked for, so it is changed there.
    await page.addStyleTag({ content: `@page { margin: ${margin} !important }` })
    expect.soft((await page.pdf({ format: 'Letter' })).toString('latin1').match(/\/Type\s*\/Page\b/g), margin).toHaveLength(1)
  }
})

test('a sheet as wide as the paper is shorter than the paper', async ({ page }) => {
  await giveVoice(page)
  await openSheet(page, 'sh')
  await page.emulateMedia({ media: 'print' })
  // US Letter inside margins of an inch, half an inch and none, in CSS pixels.
  for (const [width, height] of [[624, 864], [720, 960], [816, 1056]] as const) {
    await page.setViewportSize({ width, height })
    // Safari's engine now and then says the page has its new size before the sheet is laid out at it.
    await expect.poll(() => page.locator('.sheet').evaluate((sheet) => sheet.getBoundingClientRect().width)).toBe(width)
    const { tall, others } = await page.evaluate(() => {
      const { height } = document.querySelector('.sheet')!.getBoundingClientRect()
      return { tall: height, others: document.body.scrollHeight - height }
    })
    expect(tall).toBeLessThan(height)
    expect(others).toBeLessThan(2)
  }
})

test('the home screen app, which cannot print, shares a PDF', async ({ page }) => {
  await giveVoice(page)
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'standalone', { value: true })
    navigator.canShare = () => true
    navigator.share = async ({ files }: ShareData = {}) => {
      const [file] = files!
      document.body.setAttribute('data-shared', `${file!.name} ${file!.type} ${(await file!.text()).slice(0, 5)}`)
    }
  })
  await openSheet(page, 'sh')
  await expect(page.getByText('Choose Print')).toBeVisible()
  await page.getByRole('button', { name: 'Print', exact: true }).click()
  await expect(page.locator('body')).toHaveAttribute('data-shared', 'storywood-sh.pdf application/pdf %PDF-')
})
