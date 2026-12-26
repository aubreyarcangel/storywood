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
  // Notes which recordings the page asks for ahead of a tap. The pretend voice refuses them, so each screen asks again.
  await page.addInitScript(() => {
    const ahead: string[] = []
    Object.assign(window, { ahead })
    const fetchIt = window.fetch
    window.fetch = (what, how) => {
      ahead.push(String(what))
      return fetchIt(what, how)
    }
  })
  const ahead = () => page.evaluate(() => (window as unknown as { ahead: string[] }).ahead)
  const look = async (name: string) => {
    if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-${name}.png` })
  }
  await page.goto('/#/pattern/sh')
  await playToTheEnd(page, voice.spoken, async () => {})
  await arrived(page)
  await expectReadable(page)
  await look('sh-end')
  const before = await saved(page)
  const earlier = (await ahead()).length

  // The second tap of a double tap must not land on a word, or on the way out.
  await tapTwice(button(page, 'Read to someone'))
  await expect(page.getByRole('heading', { name: 'Read to someone!' })).toBeVisible()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Read to someone!')
  // A tap says the sounds first, and then the word. Both are fetched ahead.
  for (const sound of ['smooth/w-i-sh', 'smooth/sh-o-p', 'smooth/sh-e-l', 'word/wish', 'word/shop', 'word/shell'])
    await expect.poll(async () => (await ahead()).slice(earlier).some((url) => url.includes(`/${sound}.`)), sound).toBe(true)
  const words = page.locator('.sounded-word')
  await expect(words).toHaveText(['wish', 'shop', 'shell'])
  await arrived(page)
  await expectReadable(page)
  await look('sh-read-to-someone')

  // Everything is on the screen without scrolling, on whatever device this is, and on its side.
  const { width, height } = page.viewportSize()!
  for (const size of [{ width, height }, { width: height, height: width }, { width: 568, height: 320 }]) {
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
