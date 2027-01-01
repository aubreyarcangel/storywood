import { expect, test } from '@playwright/test'
import written from '../content/sound-alikes.json' with { type: 'json' }
import { arrived } from './arrived'
import { giveVoice } from './fakeVoice'
import { button } from './play'
import { expectReadable } from './readable'
import { tapTwice } from './tapTwice'

const all = written.pairs.flatMap(({ words }) => words.map((one) => ({ ...one, other: words.find((two) => two !== one)! })))

test('a child meets each pair, and then chooses the spelling that fits each sentence', async ({ page }, info) => {
  const voice = await giveVoice(page)
  await page.goto('/#/sound-alikes')
  for (const { words } of written.pairs) {
    for (const { word, means } of words) {
      await expect(page.locator('.next-button')).toHaveCount(0)
      await button(page, word).click()
      await expect.poll(async () => (await voice.spoken()).at(-1)).toBe(means)
      await expect(button(page, word)).toHaveAttribute('data-found')
    }
    await arrived(page)
    await page.evaluate(() => Promise.all([...document.images].map((image) => image.decode())))
    await expectReadable(page, 'a pair')
    await page.screenshot({ path: info.outputPath(`pair-${words[0]!.word}.png`) })
    await expect(button(page, 'Next')).toBeInViewport({ ratio: 1 })
    await button(page, 'Next').click()
  }

  // A right word stands in the gap only while the voice says yes, which the test's voice does in no time.
  await page.evaluate(() => {
    const filled = ((window as unknown as { filled: string[] }).filled = [])
    new MutationObserver(() => {
      const word = document.querySelector('.gap[data-filled]')?.textContent
      if (word && filled.at(-1) !== word) filled.push(word as never)
    }).observe(document.body, { childList: true, subtree: true, attributes: true, characterData: true })
  })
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
      expect((await voice.spoken()).slice(-2)).toEqual([written.begin, one.sentence])
      await button(page, one.other.word).click()
      await expect.poll(async () => (await voice.spoken()).slice(-3)).toEqual([one.other.means, written.hint, one.sentence])
      await expect(button(page, one.word)).toHaveAttribute('data-hinted')
      await expectReadable(page, 'a gap')
      await page.screenshot({ path: info.outputPath('gap-missed.png') })
      await button(page, one.word).click()
    } else {
      await arrived(page)
      await tapTwice(button(page, one.word))
    }
  }
  await expect(page.locator('.done')).toBeVisible()
  expect(await page.evaluate(() => (window as unknown as { filled: string[] }).filled)).toEqual(asked)
  expect(asked.at(-1)).toBe(asked[0])
  expect((await voice.spoken()).filter((said) => said === written.begin)).toHaveLength(1)
  expect(new Set(asked).size).toBe(all.length)
  await button(page, 'Play again').click()
  await expect(button(page, written.pairs[0]!.words[0]!.word)).toBeVisible()
})
