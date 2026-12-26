import { expect, test, type Page } from '@playwright/test'
import { arrived } from './arrived'
import { giveVoice } from './fakeVoice'
import { button, playToTheEnd } from './play'
import { expectReadable } from './readable'
import { tapTwice } from './tapTwice'

const saved = (page: Page) => page.evaluate(() => localStorage.getItem('storywood'))

test('a child finishes the lesson on sh, and reads three of its words to someone', async ({ page }, info) => {
  const problems: string[] = []
  page.on('pageerror', (error) => problems.push(error.message))
  const voice = await giveVoice(page)
  const look = async (name: string) => {
    if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-${name}.png` })
  }
  await page.goto('/#/pattern/sh')
  await playToTheEnd(page, voice.spoken, async () => {})
  await arrived(page)
  await expectReadable(page)
  await look('sh-end')
  const before = await saved(page)

  // The second tap of a double tap must not land on a word, or on the way out.
  await tapTwice(button(page, 'Read to someone'))
  await expect(page.getByRole('heading', { name: 'Read to someone!' })).toBeVisible()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Read to someone!')
  const words = page.locator('.sounded-word')
  await expect(words).toHaveText(['fish', 'shop', 'shell'])
  await arrived(page)
  await expectReadable(page)
  await look('sh-read-to-someone')

  // Everything is on the screen without scrolling, on whatever device this is, and on its side.
  const { width, height } = page.viewportSize()!
  for (const size of [{ width, height }, { width: height, height: width }]) {
    await page.setViewportSize(size)
    for (const shown of [page.getByRole('heading'), ...(await words.all()), button(page, 'Back to the wood').last()]) await expect(shown).toBeInViewport({ ratio: 1 })
  }

  await words.nth(1).click()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('shop')
  expect(await saved(page), 'it saves nothing').toBe(before)

  await button(page, 'Back to the wood').last().click()
  await expect(page).toHaveURL(/#\/(clearing\/.*)?$/)
  expect(problems).toEqual([])
})
