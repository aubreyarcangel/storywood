import { expect, test, type Locator, type Page } from '@playwright/test'
import { arrived } from './arrived'
import { giveVoice } from './fakeVoice'

const board = (page: Page) => page.locator('[data-drop]')
const boxOf = async (what: Locator) => (await what.boundingBox())!

/** Picks a tile up by its middle, or by an edge as a child often does, and lets go with its middle here. */
async function dragTo(page: Page, tile: Locator, to: { x: number; y: number }, edge?: 'right' | 'top') {
  const box = await boxOf(tile)
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2]
  const held = { x: edge === 'right' ? box.width / 2 - 4 : 0, y: edge === 'top' ? 4 - box.height / 2 : 0 }
  await page.mouse.move(x + held.x, y + held.y)
  await page.mouse.down()
  await page.mouse.move(to.x + held.x, to.y + held.y, { steps: 5 })
  await page.mouse.up()
}

const middle = async (what: Locator) => {
  const { x, y, width, height } = await boxOf(what)
  return { x: x + width / 2, y: y + height / 2 }
}

/** Opens a lesson while its first line is still being said. */
async function openTalking(page: Page, id: string) {
  const voice = await giveVoice(page)
  await page.addInitScript(() => Object.assign((window as unknown as { fakeVoice: object }).fakeVoice, { holding: true }))
  await page.goto(`/#/pattern/${id}`)
  await expect(page.locator('.tile').first()).toBeVisible()
  await arrived(page)
  return voice
}

test('a letter dropped while the voice is talking waits in the space, and counts when it has finished', async ({ page }) => {
  const voice = await openTalking(page, 'o_e')
  const tile = page.locator('.tile')
  const slot = page.locator('.slot[data-next]')
  await dragTo(page, tile, await middle(slot), 'right')
  await expect(tile).toHaveAttribute('data-waiting')
  const [rests, space] = [await middle(tile), await middle(slot)]
  expect(Math.hypot(rests.x - space.x, rests.y - space.y)).toBeLessThan(2)
  await expect(page.locator('.board')).toHaveAttribute('data-does', 'put')
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${test.info().project.name}-waiting.png` })
  await voice.hold(false)
  await expect(page.locator('.board')).toHaveAttribute('data-does', 'take')
})

test('a letter that waits can be taken back out of the space', async ({ page }) => {
  const voice = await openTalking(page, 'o_e')
  const tile = page.locator('.tile')
  const home = await middle(tile)
  await dragTo(page, tile, await middle(page.locator('.slot[data-next]')))
  await expect(tile).toHaveAttribute('data-waiting')
  await dragTo(page, tile, home)
  await expect(tile).not.toHaveAttribute('data-waiting')
  await voice.hold(false)
  await expect(tile).toHaveAttribute('data-hinted')
  await expect(page.locator('.board')).toHaveAttribute('data-does', 'put')
})

test('only the last of two letters dropped while the voice is talking counts', async ({ page }) => {
  const voice = await openTalking(page, 'dbl')
  const tiles = page.locator('.tile')
  await expect(tiles).toHaveText(['p', 'ing'])
  const onto = await middle(board(page))
  const home = await middle(tiles.nth(0))
  await dragTo(page, tiles.nth(0), onto)
  await expect(tiles.nth(0)).toHaveAttribute('data-waiting')
  await dragTo(page, tiles.nth(1), onto)
  await expect(tiles.nth(1)).toHaveAttribute('data-waiting')
  await expect(page.locator('.tile[data-waiting]')).toHaveCount(1)
  expect((await middle(tiles.nth(0))).y).toBeCloseTo(home.y, 0)
  await voice.hold(false)
  // The ending counted, too soon, so it is back and the p is still to do.
  await expect(page.locator('.tile[data-waiting]')).toHaveCount(0)
  await expect(page.locator('[data-two-moves]')).toHaveAttribute('aria-label', 'hop')
  await expect(tiles.nth(1)).toHaveAttribute('data-bounced')
  await expect(tiles.nth(0)).toHaveAttribute('data-hinted')
})

test('a letter dropped near the space goes in, and one that hardly moved goes back', async ({ page }) => {
  await giveVoice(page)
  await page.goto('/#/pattern/o_e')
  const tile = page.locator('.tile[data-hinted]')
  await expect(tile).toBeVisible()
  await arrived(page)
  const [on, size, home] = [await boxOf(board(page)), await boxOf(tile), await middle(tile)]
  await dragTo(page, tile, { x: home.x, y: home.y - 10 })
  await expect(page.locator('.board')).toHaveAttribute('data-does', 'put')
  // Above the board and not touching it.
  await dragTo(page, tile, { x: on.x + on.width / 2, y: on.y - size.height / 2 - 20 })
  await expect(page.locator('.board')).toHaveAttribute('data-does', 'take')
})

test('a letter held by its edge comes off the board', async ({ page }) => {
  const voice = await openTalking(page, 'nt')
  const letter = page.locator('.squeezes').getByRole('button', { name: 'o', exact: true })
  const on = await boxOf(board(page))
  // The finger is still on the board, and most of the letter is not.
  await dragTo(page, letter, { x: (await middle(letter)).x, y: on.y + on.height + 6 }, 'top')
  await expect(letter).toHaveAttribute('data-waiting')
  await expect(board(page)).toHaveAccessibleName('is not')
  await voice.hold(false)
  await expect(board(page)).toHaveAccessibleName('do not')
})

test('a waiting letter counts once when the voice stops under a resting finger, and still waits after a lost touch', async ({ page }) => {
  const voice = await openTalking(page, 'dbl')
  const ending = page.locator('.tile').filter({ hasText: /^ing$/ })
  await dragTo(page, ending, await middle(board(page)))
  await expect(ending).toHaveAttribute('data-waiting')

  // The iPad can take a touch away, as when it locks.
  const { x, y } = await middle(ending)
  await page.mouse.move(x, y)
  await page.mouse.down()
  await ending.dispatchEvent('pointercancel')
  await page.mouse.up()
  await expect(ending).toHaveAttribute('data-waiting')

  await page.mouse.down()
  await voice.hold(false)
  await expect(ending).not.toHaveAttribute('data-waiting')
  await expect(ending).toHaveAttribute('data-bounced')
  // The iPad gives the click to the letter that the finger went down on, wherever that is by now.
  await page.mouse.up()
  await expect(page.locator('[data-two-moves]')).toHaveAttribute('aria-label', 'hop')
  // Tapped again it is a new try. By the time that is answered, a second answer to the first would have been heard too.
  await ending.click()
  const early = async () => (await voice.spoken()).filter((line) => line === 'First, double the last letter.').length
  await expect.poll(early).toBeGreaterThan(1)
  await page.locator('.tile').filter({ hasText: /^p$/ }).click()
  await expect(page.locator('[data-two-moves]')).toHaveAttribute('aria-label', 'hopp')
  expect(await early()).toBe(2)
})

test('a letter taken off too early waits under the board, and never over the button that says the question', async ({ page }) => {
  const voice = await openTalking(page, 'nt')
  const letter = page.locator('.squeezes').getByRole('button', { name: 'o', exact: true })
  const on = await boxOf(board(page))
  // Let go just above the board, where the button is.
  await dragTo(page, letter, { x: on.x + on.width / 2, y: on.y - 40 })
  await expect(letter).toHaveAttribute('data-waiting')
  expect((await boxOf(letter)).y).toBeGreaterThanOrEqual(on.y + on.height)
  await voice.hold(false)
  await expect(board(page)).toHaveAccessibleName('do not')
})

test('a fast drop counts where the finger lifted, though the tile is still drawn further back', async ({ page }) => {
  await giveVoice(page)
  await page.goto('/#/pattern/o_e')
  const tile = page.locator('.tile[data-hinted]')
  await expect(tile).toBeVisible()
  await arrived(page)
  const on = await boxOf(board(page))
  const from = await middle(tile)
  // The tile touches the board and the finger does not. The last move and the lift come together, before the page can draw again.
  const to = { x: on.x + on.width / 2, y: on.y + on.height + 4 }
  await page.mouse.move(from.x, from.y)
  await page.mouse.down()
  await tile.evaluate(
    (button, { from, to }) => {
      const send = (type: string, { x, y }: { x: number; y: number }) =>
        button.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: 1, isPrimary: true, bubbles: true }))
      send('pointermove', { x: from.x, y: from.y - 10 })
      send('pointermove', to)
      send('pointerup', to)
    },
    { from, to },
  )
  await page.mouse.up()
  await expect(page.locator('.board')).toHaveAttribute('data-does', 'take')
})

/** Opens the first chain of magic e with a, cap, cape, tape, tap, and goes on to where the e comes off. */
async function openTakingAway(page: Page) {
  const voice = await giveVoice(page)
  await page.addInitScript(() => {
    const now = new Date()
    const on = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    const pattern = {
      metOn: on, metBy: 'lesson', practicedOn: on, steps: 0, gapFrom: on, passedCheck: false, wantsPractice: false,
      readings: [], misreadings: 0, place: { on, stepsDone: 1, chains: [0, 1] },
    }
    const record = { patterns: { a_e: pattern }, sentences: {}, stories: {}, bookmarks: {}, trickyWords: {} }
    localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children: [{ id: 'x', name: 'Ada', addedOn: on, record }], current: 'x' }))
  })
  await page.goto('/#/pattern/a_e')
  for (const [letter, word] of [['e', 'tape'], ['t', 'tap']]) {
    await page.getByRole('button', { name: letter!, exact: true }).click()
    await expect.poll(async () => (await voice.spoken()).at(-1)).toBe(`Make ${word}.`)
  }
  await expect(board(page)).toHaveAccessibleName('tape')
  await arrived(page)
  return voice
}

const offPlace = (page: Page) => page.locator('[data-off]')
const onBoard = (page: Page, letter: string) => board(page).getByRole('button', { name: letter, exact: true })
const look = async (page: Page, name: string) => {
  if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${test.info().project.name}-${name}.png` })
}

for (const way of ['drag', 'tap'] as const) {
  test(`a letter of a word comes off by ${way}, and lies in the place that waited for it`, async ({ page }) => {
    const voice = await openTakingAway(page)
    await expect(offPlace(page)).toBeVisible()
    await expect(offPlace(page)).toHaveText('')
    await look(page, 'taking')
    // Until the voice has said the word, which here it never does, the next screen does not come.
    await voice.hold(true)
    if (way === 'drag') await dragTo(page, onBoard(page, 'e'), await middle(offPlace(page)))
    else await onBoard(page, 'e').click()
    await expect(board(page)).toHaveAccessibleName('tap')
    await expect(offPlace(page)).toHaveText('e')
    await look(page, `taken-by-${way}`)
  })
}

test('a wrong letter dragged off a word goes back to it', async ({ page }) => {
  const voice = await openTakingAway(page)
  await dragTo(page, onBoard(page, 'p'), await middle(offPlace(page)))
  await expect(onBoard(page, 'p')).toHaveAttribute('data-wrong')
  await expect(offPlace(page)).toHaveText('')
  await expect(board(page)).toHaveAccessibleName('tape')
  await expect.poll(voice.spoken).toContain('That one stays in the word.')
  await voice.hold(true)
  await onBoard(page, 'e').click()
  await expect(board(page)).toHaveAccessibleName('tap')
})

/** The empty place is under the board, and nobody has to scroll to it. */
async function placeFits(page: Page) {
  await arrived(page)
  const [place, on, screen] = [await boxOf(offPlace(page)), await boxOf(board(page)), page.viewportSize()!]
  expect(place.y).toBeGreaterThanOrEqual(on.y + on.height)
  expect(place.y + place.height).toBeLessThanOrEqual(screen.height)
  expect(place.x).toBeGreaterThanOrEqual(0)
  expect(place.x + place.width).toBeLessThanOrEqual(screen.width)
}

/** A phone on its side is the shortest screen. */
async function placeFitsOnItsSide(page: Page, name: string) {
  if (page.viewportSize()!.width > 600) return
  await page.setViewportSize({ width: 667, height: 375 })
  await placeFits(page)
  await look(page, `${name}-side`)
}

test('where a word loses a letter, the place for it is on the screen', async ({ page }) => {
  await openTakingAway(page)
  await placeFits(page)
  await placeFitsOnItsSide(page, 'taking')
})

// One letter, the longest ending, and two words that are squeezed into one.
for (const id of ['a_e', 'ness', 'nt']) {
  test(`in the lesson on ${id}, the place where letters come off to is lit and on the screen`, async ({ page }) => {
    await giveVoice(page)
    await page.goto(`/#/pattern/${id}`)
    if (id !== 'nt') await page.locator('.tile[data-hinted]').click()
    await expect(offPlace(page)).toHaveAttribute('data-next')
    await placeFits(page)
    await look(page, id)
    await placeFitsOnItsSide(page, id)
  })
}
