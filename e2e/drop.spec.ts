import { readFileSync } from 'node:fs'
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

/** Opens a lesson with no sound, as Safari does when nothing has been tapped yet or something else is using the sound. */
async function openSilent(page: Page, id: string) {
  const voice = await giveVoice(page)
  await page.addInitScript(() => Object.assign((window as unknown as { fakeVoice: object }).fakeVoice, { silent: true }))
  await page.goto(`/#/pattern/${id}`)
  await expect(page.locator('.hear-button[data-unheard]')).toBeVisible()
  await arrived(page)
  return voice
}

test('a letter dropped when the voice could not be heard has it said again, and then goes in', async ({ page }) => {
  const voice = await openSilent(page, 'o_e')
  await voice.silence(false)
  await dragTo(page, page.locator('.tile'), await middle(page.locator('.slot[data-next]')))
  await expect(page.locator('.board')).toHaveAttribute('data-does', 'take')
})

test('a letter never stays over its space when there is no sound, and can be tried again', async ({ page }) => {
  const voice = await openSilent(page, 'o_e')
  const tile = page.locator('.tile')
  const home = await middle(tile)
  const space = await middle(page.locator('.slot[data-next]'))
  await dragTo(page, tile, space)
  await expect(tile).not.toHaveAttribute('data-waiting')
  await expect.poll(async () => Math.round((await middle(tile)).y - home.y)).toBe(0)
  await expect(page.locator('.hear-button[data-unheard]')).toBeVisible()
  await expect(page.locator('.board')).toHaveAttribute('data-does', 'put')

  // A tap has it said again as well, and like every first tap in silence it does nothing else.
  await voice.silence(false)
  await tile.click()
  await expect(tile).toHaveAttribute('data-hinted')
  await expect(page.locator('.board')).toHaveAttribute('data-does', 'put')
  await tile.click()
  await expect(page.locator('.board')).toHaveAttribute('data-does', 'take')
})

test('a letter that waits goes back when the voice stops partway', async ({ page }) => {
  const voice = await openTalking(page, 'o_e')
  const tile = page.locator('.tile')
  await dragTo(page, tile, await middle(page.locator('.slot[data-next]')))
  await expect(tile).toHaveAttribute('data-waiting')
  // As when a call or the microphone takes the sound.
  await voice.interrupt()
  await expect(tile).not.toHaveAttribute('data-waiting')
  await expect(page.locator('.hear-button[data-unheard]')).toBeVisible()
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

test('in the lesson, a letter and its ending dropped while the voice is talking wait together, and both count', async ({ page }) => {
  const voice = await openTalking(page, 'dbl')
  const tiles = page.locator('.tile')
  await expect(tiles).toHaveText(['p', 'ing'])
  const onto = await middle(board(page))
  await dragTo(page, tiles.nth(0), onto)
  await dragTo(page, tiles.nth(1), onto)
  await expect(page.locator('.tile[data-waiting]')).toHaveCount(2)
  await expect(page.locator('[data-two-moves]')).toHaveAttribute('aria-label', 'hop')
  await voice.hold(false)
  // *Hopping* is made, and only then does the next word come.
  await expect.poll(voice.spoken).toContain('hopping')
  await expect(page.locator('[data-two-moves]')).toHaveAttribute('aria-label', 'sit')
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
  await arrived(page)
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

test('on a phone on its side, a letter that waits under the board shows all of itself', async ({ page }) => {
  await page.setViewportSize({ width: 750, height: 342 })
  await openTalking(page, 'nt')
  const letter = page.locator('.squeezes .tile').first()
  await dragTo(page, letter, await middle(page.locator('[data-off]')))
  await expect(letter).toHaveAttribute('data-waiting')
  const [waits, on] = [await boxOf(letter), await boxOf(board(page))]
  expect(waits.y).toBeGreaterThanOrEqual(on.y + on.height)
  expect(waits.y + waits.height).toBeLessThanOrEqual(342)
})

test('a wrong letter that was dragged can be chosen with a keyboard afterwards', async ({ page }) => {
  const voice = await openTalking(page, 'dbl')
  await voice.hold(false)
  const ending = page.locator('.tile').filter({ hasText: /^ing$/ })
  await arrived(page)
  await dragTo(page, ending, await middle(board(page)))
  const early = async () => (await voice.spoken()).filter((line) => line === 'First, double the last letter.').length
  await expect.poll(early).toBeGreaterThan(0)
  await arrived(page)
  const before = await early()
  await ending.press('Enter')
  await expect.poll(early).toBe(before + 1)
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

/** Opens a lesson at the chain with this number. */
async function openChain(page: Page, id: string, chain: number) {
  const voice = await giveVoice(page)
  await page.addInitScript(({ id, chain }) => {
    const now = new Date()
    const on = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
    const pattern = {
      metOn: on, metBy: 'lesson', practicedOn: on, steps: 0, gapFrom: on, passedCheck: false, wantsPractice: false,
      readings: [], misreadings: 0, place: { on, stepsDone: 1, chains: [chain] },
    }
    const record = { patterns: { [id]: pattern }, sentences: {}, stories: {}, bookmarks: {}, trickyWords: {} }
    localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children: [{ id: 'x', name: 'Ada', addedOn: on, record }], current: 'x' }))
  }, { id, chain })
  await page.goto(`/#/pattern/${id}`)
  return voice
}

/** Magic e with a, cap, cape, tape, tap, at the point where the e comes off. */
async function openTakingAway(page: Page, talking = false) {
  const voice = await openChain(page, 'a_e', 0)
  await page.getByRole('button', { name: 'e', exact: true }).click()
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make tape.')
  if (talking) await voice.holdOn('/line/make-tap.')
  await page.getByRole('button', { name: 't', exact: true }).click()
  await expect(page.locator('.takes')).toHaveAccessibleName('tape')
  if (!talking) await expect.poll(async () => (await voice.spoken()).at(-1)).toBe('Make tap.')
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

test('a letter that waits in the place under the word can be put back on the board', async ({ page }) => {
  await openTakingAway(page, true)
  const letter = onBoard(page, 'e')
  const home = await middle(letter)
  await dragTo(page, letter, await middle(offPlace(page)))
  await expect(letter).toHaveAttribute('data-waiting')
  await look(page, 'taking-waits')
  await dragTo(page, letter, home)
  await expect(letter).not.toHaveAttribute('data-waiting')
  await expect(board(page)).toHaveAccessibleName('tape')
})

test('a letter leaves its print in the word while it is off, so that no other word shows', async ({ page }) => {
  await openTakingAway(page, true)
  const letter = onBoard(page, 'p')
  const print = board(page).locator('.print').filter({ hasText: /^p$/ })
  const home = await boxOf(letter)
  await expect(print).toBeHidden()
  // Under a finger, which is all a child sees of it once the voice has finished.
  await page.mouse.move(home.x + home.width / 2, home.y + home.height / 2)
  await page.mouse.down()
  await page.mouse.move(home.x + home.width / 2, home.y + home.height * 1.2, { steps: 5 })
  await expect(print).toBeVisible()
  await page.mouse.move(home.x + home.width / 2, home.y + home.height / 2)
  await page.mouse.up()
  await expect(print).toBeHidden()
  await dragTo(page, letter, await middle(offPlace(page)))
  await expect(letter).toHaveAttribute('data-waiting')
  await expect(print).toBeVisible()
  const left = await boxOf(print)
  expect(Math.abs(left.x - home.x) + Math.abs(left.y - home.y) + Math.abs(left.width - home.width)).toBeLessThan(3)
  await look(page, 'print')
})

test('a whole ending comes off a word in one piece', async ({ page }) => {
  const words = JSON.parse(readFileSync('content/patterns/ing_end.json', 'utf8')) as { chains: { start: string; steps: { word: string; decoy: string | null }[] }[] }
  // The chain where it comes off soonest.
  const soonest = words.chains.map(({ steps }, chain) => ({ chain, at: steps.findIndex(({ decoy }) => decoy === null) })).filter(({ at }) => at >= 0).sort((a, b) => a.at - b.at)[0]!
  const { start, steps } = words.chains[soonest.chain]!
  const voice = await openChain(page, 'ing_end', soonest.chain)
  for (const [i, { word }] of steps.slice(0, soonest.at).entries()) {
    await expect.poll(async () => (await voice.spoken()).at(-1)).toBe(`Make ${word}.`)
    const from = i === 0 ? start : steps[i - 1]!.word
    const tiles = page.locator('.tray .tile')
    for (const tile of await tiles.allTextContents()) {
      if (from + tile === word || (word.length === from.length && word === tile + from.slice(tile.length))) await tiles.filter({ hasText: new RegExp(`^${tile}$`) }).click()
    }
  }
  const { word } = steps[soonest.at]!
  await expect.poll(async () => (await voice.spoken()).at(-1)).toBe(`Make ${word}.`)
  await arrived(page)
  await look(page, 'ending')
  await voice.hold(true)
  await dragTo(page, onBoard(page, 'ing'), await middle(offPlace(page)))
  await expect(board(page)).toHaveAccessibleName(word)
  await expect(offPlace(page)).toHaveText('ing')
  await look(page, 'ending-off')
})
