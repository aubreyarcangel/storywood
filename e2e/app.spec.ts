import { readdirSync, readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { addChild } from './children'
import { giveVoice } from './fakeVoice'
import starts from '../src/voice/smooth.json' with { type: 'json' }
import { makeWords } from './play'

test('the app opens on an iPad that stops at Safari 15', async ({ page }) => {
  await giveVoice(page)
  await page.addInitScript(() => {
    for (const name of ['toSorted', 'toReversed', 'toSpliced', 'with', 'findLast', 'findLastIndex']) Reflect.deleteProperty(Array.prototype, name)
  })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Who is reading?' })).toBeVisible()
})

test('the wood shows only the grades that are on, and remembers them for each child', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  const grade = (name: string) => page.getByRole('button', { name })
  await expect(page.getByRole('group', { name: 'Grades to show' }).getByRole('button')).toHaveText(['K', '1st', '2nd'])
  await grade('Kindergarten').click()
  await grade('First grade').click()
  await expect(grade('Kindergarten')).toHaveAttribute('aria-pressed', 'false')
  await expect(page.getByRole('button', { name: 'Two letters, one sound' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Vowels with r' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Treehouse' })).toBeVisible()
  // The last one stays on.
  await grade('Second grade').click()
  await expect(grade('Second grade')).toHaveAttribute('aria-pressed', 'true')

  await page.reload()
  await page.getByRole('button', { name: 'Other vowel sounds' }).click()
  await expect(page.getByTestId('lantern')).toBeVisible()
  await page.getByRole('button', { name: 'Back to the wood' }).click()

  // The address of a hidden clearing leads to the wood, and turning its grade on does not open it.
  await page.goto('/#/clearing/two-letters-one-sound')
  await expect(page).toHaveURL(/#\/$/)
  await grade('Kindergarten').click()
  await expect(page.getByRole('button', { name: 'Two letters, one sound' })).toBeVisible()

  await addChild(page, 'Ben')
  await expect(page.getByRole('button', { name: 'Two letters, one sound' })).toBeVisible()
})

test('every sign holds its letters, its picture beside them, and clears the sign next to it', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  const patterns = readdirSync('content/patterns').map((file) => JSON.parse(readFileSync(`content/patterns/${file}`, 'utf8')) as { clearing: string })
  for (const clearing of new Set(patterns.map((pattern) => pattern.clearing))) {
    await page.goto(`/#/clearing/${clearing}`)
    await expect(page.locator('.wood-inside .tile-label')).toHaveCount(patterns.filter((pattern) => pattern.clearing === clearing).length)
    const wrong = await page.locator('.wood-inside .tile-label').evaluateAll((labels) => {
      const signs = labels.map((label) => {
        const box = (element: Element | null | undefined) => element?.getBoundingClientRect()
        const inside = label.parentElement!
        return { name: label.textContent, letters: box(label)!, picture: box(inside.querySelector('image')), sign: box(inside.parentElement!.querySelector(':scope > .ring:has(+ g > .tile-label)'))! }
      })
      return signs.flatMap(({ name, letters, picture, sign }, i) => [
        ...(letters.left < sign.left || letters.right > sign.right ? [`${name} runs off its sign`] : []),
        ...(picture && (picture.left < sign.left || picture.right > letters.left) ? [`${name} touches its picture`] : []),
        ...signs.slice(i + 1).flatMap((other) =>
          sign.left < other.sign.right && other.sign.left < sign.right && sign.top < other.sign.bottom && other.sign.top < sign.bottom ? [`${name} overlaps ${other.name}`] : [],
        ),
      ])
    })
    expect(wrong, clearing).toEqual([])
  }
})

test('a child goes from the wood to a pattern, taps its word and comes back', async ({ page }) => {
  const voice = await giveVoice(page)
  await addChild(page, 'Ada')
  await page.getByRole('button', { name: 'Short vowels' }).click()
  await expect(page.getByTestId('lantern')).toBeVisible()
  const nest = page.getByRole('button', { name: 'Short a.' })
  const other = page.getByRole('button', { name: 'Short e, i, o and u.' })
  // The first tap says its name and an example. Only a second tap on the same nest opens it.
  await nest.click()
  await expect.poll(async () => (await voice.spoken()).slice(-2)).toEqual(['Short a.', 'hat'])
  await other.click()
  await expect.poll(async () => (await voice.spoken()).slice(-2)).toEqual(['Short e, i, o and u.', 'bug'])
  await expect(other).toHaveAttribute('aria-pressed', 'true')
  await expect(nest).toHaveAttribute('aria-pressed', 'false')
  // A double tap only says the name.
  await nest.dblclick()
  await expect(page).toHaveURL(/#\/clearing\/short-vowels/)
  await page.waitForTimeout(500)
  await nest.click()
  await makeWords(page)
  await page.getByRole('button', { name: 'cat', exact: true }).click()
  await expect.poll(async () => (await voice.spoken()).slice(-2)).toEqual(['/k-a-t/', 'cat'])
  await page.getByRole('button', { name: 'Back to the wood' }).click()
  await expect(page.getByRole('heading', { name: 'Short vowels' })).toBeVisible()
  await page.getByRole('button', { name: 'Back to the wood' }).click()
  await expect(page.getByRole('heading', { name: 'Storywood' })).toBeVisible()
})

test('letters light as their sounds start, and stay lit', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/#/pattern/a_e')
  const word = page.locator('.lesson-words').getByRole('button', { name: 'cake', exact: true })
  const lit = async () => (await word.locator('[data-sounding]').allTextContents()).join('')
  const [, vowel = 0, last = 0] = starts['smooth/k-ay-k']!
  await makeWords(page)

  await voice.stopAt(0)
  await word.click()
  await expect.poll(lit).toBe('c')
  // The quiet e lights with the a, before the k.
  await voice.stopAt(vowel + 10)
  await expect.poll(lit).toBe('cae')
  await voice.stopAt(last + 10)
  await expect.poll(lit).toBe('cake')
  await voice.stopAt(null)
  await expect.poll(lit).toBe('')
  expect((await voice.spoken()).slice(-2)).toEqual(['/k-ay-k/', 'cake'])
})
