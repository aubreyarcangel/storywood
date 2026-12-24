import { readdirSync, readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { addChild } from './children'
import { giveVoice } from './fakeVoice'
import { expectReadable } from './readable'

const ids = readdirSync('content/patterns').map((name) => name.replace('.json', ''))
const openSheet = async (page: Page, id: string) => {
  const { label, example } = JSON.parse(readFileSync(`content/patterns/${id}.json`, 'utf8'))
  await page.goto(`/#/sheets/${id}`)
  await expect(page.locator('.sheet')).toHaveAccessibleName(`Reading sheets: ${label}, ${example}`)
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
    // Safari's engine now and then takes a moment to lay the page out at its new size.
    await page.waitForFunction((wanted) => document.documentElement.clientWidth === wanted, width)
    const { tall, wide, others } = await page.evaluate(() => {
      const { height, width } = document.querySelector('.sheet')!.getBoundingClientRect()
      return { tall: height, wide: width, others: document.body.scrollHeight - height }
    })
    expect(wide).toBe(width)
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
