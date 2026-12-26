import { expect, type Page, test } from '@playwright/test'
import { arrived } from './arrived'
import { addChild } from './children'
import { giveVoice } from './fakeVoice'
import { tapTwice } from './tapTwice'
import starts from '../src/voice/smooth.json' with { type: 'json' }
import { makeWords } from './play'

test('the app opens on an iPad that stops at Safari 15', async ({ page }) => {
  await giveVoice(page)
  await page.addInitScript(() => {
    for (const name of ['toSorted', 'toReversed', 'toSpliced', 'with', 'findLast', 'findLastIndex']) Reflect.deleteProperty(Array.prototype, name)
  })
  await page.goto('/#/children')
  await expect(page.getByRole('heading', { name: 'Who is reading?' })).toBeVisible()
})

test('the wood shows only the grades that are on, and remembers them for each child', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  const grade = (name: string) => page.getByRole('button', { name })
  await expect(page.getByRole('group', { name: 'Grades to show' }).getByRole('button')).toHaveText(['abc', 'K', '1st', '2nd'])
  await grade('First grade').click()
  await grade('Second grade').click()
  await expect(grade('First grade')).toHaveAttribute('aria-pressed', 'false')
  // These have nothing for kindergarten. Every clearing but the treehouse has something for second grade.
  await expect(page.getByRole('button', { name: 'Other vowel sounds' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Vowels with r' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Treehouse' })).toBeVisible()
  // The last one stays on.
  await grade('Kindergarten').click()
  await expect(grade('Kindergarten')).toHaveAttribute('aria-pressed', 'true')

  await page.reload()
  await page.getByRole('button', { name: 'Two letters, one sound' }).click()
  await expect(page.getByTestId('pointer')).toBeVisible()
  await page.getByRole('button', { name: 'Back to the wood' }).click()

  // The address of a hidden clearing leads to the wood, and turning its grade on does not open it.
  await page.goto('/#/clearing/vowels-with-r')
  await expect(page).toHaveURL(/#\/$/)
  await grade('First grade').click()
  await expect(page.getByRole('button', { name: 'Vowels with r' })).toBeVisible()

  await addChild(page, 'Ben')
  await expect(grade('Second grade')).toHaveAttribute('aria-pressed', 'true')
})

test('a check mark says which grades show, and a hidden one has no bright edge that makes it look chosen', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.getByRole('button', { name: 'Second grade' }).click()
  const looks = await page
    .getByRole('group', { name: 'Grades to show' })
    .getByRole('button')
    .evaluateAll((all) =>
      all.map((one) => {
        const mark = getComputedStyle(one, '::after')
        const words = document.createRange()
        words.selectNodeContents(one)
        const inside = one.getBoundingClientRect().bottom - parseFloat(getComputedStyle(one).borderBottomWidth)
        return {
          text: one.textContent,
          checked: mark.backgroundImage.includes('svg'),
          edge: getComputedStyle(one).borderBottomColor !== 'rgba(0, 0, 0, 0)',
          // Text sits in a line with room above and below it, and the letters end about a quarter from its foot.
          clearOfLetters: inside - parseFloat(mark.bottom) - parseFloat(mark.height) >= words.getBoundingClientRect().bottom - words.getBoundingClientRect().height / 4,
        }
      }),
    )
  expect(looks).toEqual([
    { text: 'abc', checked: false, edge: false, clearOfLetters: true },
    { text: 'K', checked: true, edge: true, clearOfLetters: true },
    { text: '1st', checked: true, edge: true, clearOfLetters: true },
    { text: '2nd', checked: false, edge: false, clearOfLetters: true },
  ])
})

for (const standStill of [false, true]) {
  test(`the second tap of a double tap does nothing on the screen that opens${standStill ? ', also when the iPad stands still' : ''}`, async ({ page }) => {
    await giveVoice(page)
    await addChild(page, 'Ada')
    const kindergarten = page.getByRole('button', { name: 'Kindergarten' })
    for (const place of ['Short vowels', 'Treehouse']) {
      await page.getByRole('button', { name: place }).click()
      await tapTwice(page.getByRole('button', { name: 'Back to the wood' }), { standStill })
      await expect(kindergarten).toHaveAttribute('aria-pressed', 'true')
      await page.waitForTimeout(600)
      await expect(kindergarten).toHaveAttribute('aria-pressed', 'true')
    }
    // The clearing opens, and nothing in it is chosen.
    await tapTwice(page.getByRole('button', { name: 'Short vowels' }), { standStill })
    await expect(page).toHaveURL(/#\/clearing\/short-vowels$/)
    await page.waitForTimeout(600)
    await expect(page).toHaveURL(/#\/clearing\/short-vowels$/)
    await expect(page.locator('[aria-pressed="true"]')).toHaveCount(0)
    // A nest says its name, and does not open.
    const nest = page.getByRole('button', { name: 'Short a.' })
    await tapTwice(nest, { standStill })
    await expect(nest).toHaveAttribute('aria-pressed', 'true')
    await page.waitForTimeout(600)
    await expect(page).toHaveURL(/#\/clearing\/short-vowels$/)
    // The same when the child has just been to another nest and back.
    await page.getByRole('button', { name: 'Short e, i, o and u.' }).click()
    await tapTwice(nest, { standStill })
    await page.waitForTimeout(600)
    await expect(page).toHaveURL(/#\/clearing\/short-vowels$/)
    await expect(nest).toHaveAttribute('aria-pressed', 'true')
  })
}

test('Enter pressed twice on a nest says its name and does not open it', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await page.goto('/#/clearing/short-vowels')
  await arrived(page)
  const nest = page.getByRole('button', { name: 'Short a.' })
  await nest.press('Enter')
  await nest.press('Enter')
  await expect(nest).toHaveAttribute('aria-pressed', 'true')
  await arrived(page)
  await expect(page).toHaveURL(/#\/clearing\/short-vowels$/)
  await nest.press('Enter')
  await expect(page).toHaveURL(/#\/pattern\/short-a$/)
})

test('a double tap on a name does nothing in the wood, which can open without a new address', async ({ page }) => {
  await giveVoice(page)
  await addChild(page, 'Ada')
  await addChild(page, 'Ben')
  // Ben goes, so nobody is chosen and the wood asks who is reading.
  await page.goto('/#/grown-ups')
  await page.getByRole('listitem').filter({ hasText: 'Ben' }).getByRole('button', { name: 'Remove' }).click()
  await page.getByLabel('Type “remove”').fill('remove')
  await page.getByRole('button', { name: 'Remove Ben' }).click()
  await page.goto('/#/')
  const waiting = page.locator('[data-arriving]')
  await expect(page.getByRole('button', { name: 'Ada' })).toBeVisible()
  await expect(waiting).toHaveCount(0)
  await page.getByRole('button', { name: 'Ada' }).click()
  await expect(page.getByRole('button', { name: 'Treehouse' })).toBeVisible()
  // Every button of the wood waits, and then none does.
  expect(await waiting.count()).toBe(await page.locator('button, [role="button"]').count())
  await expect(waiting).toHaveCount(0)
})

test('a child goes from the wood to a pattern, taps its word and comes back', async ({ page }) => {
  const voice = await giveVoice(page)
  await addChild(page, 'Ada')
  await page.getByRole('button', { name: 'Short vowels' }).click()
  await expect(page.getByTestId('pointer')).toBeVisible()
  const nest = page.getByRole('button', { name: 'Short a.' })
  const other = page.getByRole('button', { name: 'Short e, i, o and u.' })
  // The first tap says its name and an example. Only a second tap on the same nest opens it.
  await nest.click()
  await expect.poll(async () => (await voice.spoken()).slice(-2)).toEqual(['Short a.', 'hat'])
  // The arrow that marks it goes, because a chosen nest has its own. It is back when another is chosen.
  await expect(page.getByTestId('pointer')).toBeHidden()
  await other.click()
  await expect(page.getByTestId('pointer')).toBeVisible()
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

// Safari's engine sends these messages through the part that loads files. When that part stopped while the app was opening, the screen
// stayed empty for good.
test('the app opens and changes screens when the browser loses the messages a page sends itself', async ({ page }) => {
  await giveVoice(page)
  await page.addInitScript(() => (MessagePort.prototype.postMessage = () => {}))
  await addChild(page, 'Ada')
  await page.goto('/#/pattern/short-a')
  await expect(page.getByRole('button').first()).toBeVisible()
  await page.goto('/#/story/the-cake')
  await page.getByRole('button', { name: 'Read by myself' }).click()
  await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeVisible()
})

/** Every way the arrow has been told to move since the page opened. */
async function watchArrow(page: Page) {
  await page.addInitScript(() => {
    const moves: string[] = []
    Object.assign(window, { arrowMoves: moves })
    const animate = Element.prototype.animate
    Element.prototype.animate = function (...how) {
      if (this.closest('.pointer')) moves.push(this.matches('.pointer') ? 'travels' : 'dips')
      return animate.apply(this, how)
    }
  })
  return () => page.evaluate(() => (window as unknown as { arrowMoves: string[] }).arrowMoves.splice(0))
}

test('the arrow dips when a screen opens, and not when the device is turned', async ({ page }) => {
  const newMoves = await watchArrow(page)
  await giveVoice(page)
  await addChild(page, 'Ada')
  await expect(page.getByTestId('pointer')).toBeVisible()
  expect(await newMoves()).toEqual(['dips'])
  const wood = page.locator('.wood-deep')
  const before = await wood.getAttribute('viewBox')
  const { width, height } = page.viewportSize()!
  await page.setViewportSize({ width: height, height: width })
  // The wood has been drawn again for the new shape, and the arrow with it.
  await expect(wood).not.toHaveAttribute('viewBox', before!)
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))))
  expect(await newMoves()).toEqual([])
})

test('the arrow travels only when the suggestion has changed for that child', async ({ page }) => {
  const newMoves = await watchArrow(page)
  await giveVoice(page)
  await addChild(page, 'Ada')
  await expect(page.getByTestId('pointer')).toBeVisible()
  expect(await newMoves()).toEqual(['dips'])
  await arrived(page)
  await page.getByRole('button', { name: 'Kindergarten' }).click()
  await expect.poll(newMoves).toEqual(['travels', 'dips'])
  // Another child's arrow starts afresh, though it points somewhere else.
  await addChild(page, 'Ben')
  await expect(page.getByTestId('pointer')).toBeVisible()
  expect(await newMoves()).toEqual(['dips'])
})

test('the arrow stays still for a child whose device asks for less motion', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const newMoves = await watchArrow(page)
  await giveVoice(page)
  await addChild(page, 'Ada')
  await arrived(page)
  await page.getByRole('button', { name: 'Kindergarten' }).click()
  await expect(page.getByRole('button', { name: 'Kindergarten' })).toHaveAttribute('aria-pressed', 'false')
  await expect(page.getByTestId('pointer')).toBeVisible()
  expect(await newMoves()).toEqual([])
})
