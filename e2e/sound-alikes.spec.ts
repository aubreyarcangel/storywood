import { expect, test } from '@playwright/test'
import written from '../content/patterns/same.json' with { type: 'json' }
import { arrived } from './arrived'
import { giveVoice } from './fakeVoice'
import { button } from './play'
import { expectReadable } from './readable'
import { tapTwice } from './tapTwice'

const { begin, hint, pairs } = written.soundAlikes
const firstTwo = pairs.slice(0, 2)
const all = firstTwo.flatMap((pair) => pair.map((one) => ({ ...one, other: pair.find((two) => two !== one)! })))

test('a child meets two pairs that sound the same, and then chooses the spelling that fits each sentence', async ({ page }, info) => {
  const voice = await giveVoice(page)
  await page.goto('/#/pattern/same')
  for (const pair of firstTwo) {
    for (const { word, means } of pair) {
      await expect(page.locator('.next-button')).toHaveCount(0)
      await button(page, word).click()
      await expect.poll(async () => (await voice.spoken()).at(-1)).toBe(means)
      await expect(button(page, word)).toHaveAttribute('data-found')
    }
    await arrived(page)
    await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())))
    await expectReadable(page, 'a pair')
    await page.screenshot({ path: info.outputPath(`pair-${pair[0]!.word}.png`) })
    await expect(button(page, 'Next')).toBeInViewport({ ratio: 1 })
    await button(page, 'Next').click()
  }

  const asked: string[] = []
  // The first is missed, so it comes back once at the end.
  for (let turn = 0; turn < all.length + 1; turn++) {
    let one = all[0]!
    await expect.poll(async () => {
      const spoken = await voice.spoken()
      one = all.find(({ sentence }) => sentence === spoken.at(-1))!
      return one && spoken.filter((said) => said.startsWith('Yes!')).length
    }).toBe(turn)
    asked.push(one.word)
    await expect(page.locator('.gap')).toHaveText('')
    await expect(button(page, one.word)).toHaveAttribute('aria-disabled', 'false')
    if (turn === 0) {
      expect((await voice.spoken()).slice(-2)).toEqual([begin, one.sentence])
      await button(page, one.other.word).click()
      await expect.poll(async () => (await voice.spoken()).slice(-3)).toEqual([one.other.means, hint, one.sentence])
      await expect(button(page, one.word)).toHaveAttribute('data-hinted')
      await expectReadable(page, 'a gap')
      await page.screenshot({ path: info.outputPath('gap-missed.png') })
      await button(page, one.word).click()
    } else {
      await arrived(page)
      await tapTwice(button(page, one.word))
    }
  }
  expect(asked.at(-1)).toBe(asked[0])
  expect(new Set(asked).size).toBe(all.length)
  // Three more pairs to meet.
  await expect(button(page, pairs[2]![0]!.word)).toBeVisible()
  expect((await voice.spoken()).filter((said) => said === begin)).toHaveLength(1)
})
