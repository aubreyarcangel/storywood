import { expect, test, type Page } from '@playwright/test'
import written from '../content/homepage.json' with { type: 'json' }
import { addChild, reopen } from './children'
import { giveVoice } from './fakeVoice'
import { expectReadable } from './readable'
import { tapTwice } from './tapTwice'

const title = (page: Page) => page.getByRole('heading', { level: 1, name: written.opening.title.join(' ') })
const start = (page: Page) => page.getByRole('link', { name: written.start })
/** On an iPad or iPhone, which every device played here says it is, the big button shows how to add the icon first. */
const toTheIcon = (page: Page) => page.getByRole('button', { name: written.start })
const anyway = (page: Page) => page.getByRole('link', { name: written.ending.anyway })
const iconSteps = (page: Page) => page.getByRole('heading', { name: written.ending.icon.title })
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Safari/605.1.15'
const whoIsReading = (page: Page) => page.getByRole('heading', { name: 'Who is reading?' })

test('on an iPad or iPhone, the first button shows how to add the icon, and nobody starts in Safari without passing it', async ({ page }) => {
  await giveVoice(page)
  await page.goto('/')
  await expect(title(page)).toBeVisible()
  await expect(toTheIcon(page)).toBeInViewport({ ratio: 1 })
  await expect(start(page)).toHaveCount(0)
  await toTheIcon(page).click()
  await expect(iconSteps(page)).toBeInViewport({ ratio: 1 })
  await expect(title(page)).toBeAttached()
  await anyway(page).click()
  await expect(whoIsReading(page)).toBeVisible()
  // The homepage was read to its end, and the next screen begins at its top.
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await page.goBack()
  await expect(title(page)).toBeAttached()
})

test('a fast double tap on the first button only shows the icon steps', async ({ page }) => {
  await giveVoice(page)
  await page.goto('/')
  await expect(toTheIcon(page)).not.toHaveAttribute('data-arriving')
  await tapTwice(toTheIcon(page))
  await expect(iconSteps(page)).toBeInViewport()
  await expect(whoIsReading(page)).toHaveCount(0)
})

test.describe('on a computer', () => {
  test.use({ userAgent: MAC, hasTouch: false, isMobile: false })

  test('the first button and the last both start', async ({ page }) => {
    await giveVoice(page)
    await page.goto('/')
    await expect(start(page)).toHaveCount(2)
    await expect(anyway(page)).toHaveCount(0)
    for (const button of [start(page).first(), start(page).last()]) {
      await button.click()
      await expect(whoIsReading(page)).toBeVisible()
      await page.goBack()
      await expect(title(page)).toBeVisible()
    }
  })

  test('a fast double tap on the first button only opens the next screen', async ({ page }) => {
    await giveVoice(page)
    await page.goto('/')
    await expect(start(page).first()).not.toHaveAttribute('data-arriving')
    await tapTwice(start(page).first())
    await expect(whoIsReading(page)).toBeVisible()
    await expect(page).toHaveURL(/#\/children$/)
  })

  test('an iPad that says it is a Mac is still shown the icon first', async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'platform', { get: () => 'MacIntel' })
      Object.defineProperty(navigator, 'maxTouchPoints', { get: () => 5 })
    })
    await page.goto('/')
    await expect(toTheIcon(page)).toBeVisible()
    await expect(start(page)).toHaveCount(0)
  })
})

test('a device with a child on it opens in the wood, and the page for grown-ups leads to the homepage and back', async ({ page: first }) => {
  await giveVoice(first)
  await addChild(first, 'Ada')
  const { page } = await reopen(first, '/')
  await expect(page.getByRole('button', { name: 'Change child: Ada' })).toBeVisible()
  await page.goto('/#/grown-ups')
  await page.getByRole('link', { name: written.about }).click()
  await expect(title(page)).toBeInViewport()
  // There is no first lesson to find, and the icon would open without Ada's progress.
  await expect(toTheIcon(page)).toHaveCount(0)
  await expect(start(page)).toHaveCount(0)
  await expect(iconSteps(page)).toHaveCount(0)
  await expect(page.getByRole('heading', { name: written.ending.title })).toHaveCount(0)
  await page.getByRole('link', { name: 'Back to the wood' }).first().click()
  await expect(page.getByRole('button', { name: 'Change child: Ada' })).toBeVisible()
})

/** What was saved here before the homepage was made, with only what the first version kept. */
async function savedBefore(page: Page, names: readonly string[], current: string | null) {
  await page.addInitScript(
    ([names, current]) => {
      if (localStorage.getItem('storywood')) return
      const record = { patterns: {}, sentences: {}, stories: {}, bookmarks: {}, trickyWords: {} }
      const children = names.map((name) => ({ id: name, name, addedOn: '2025-01-01', record }))
      localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children, current }))
    },
    [names, current] as const,
  )
}

test('someone who already has a child here never lands on the homepage: not on opening, on loading again, or in a new tab', async ({ page, context }) => {
  await giveVoice(page)
  await savedBefore(page, ['Ada', 'Ben'], 'Ben')
  const inTheWood = async (tab: Page) => {
    await expect(tab.getByRole('button', { name: 'Change child: Ben' })).toBeVisible()
    await expect(title(tab)).toHaveCount(0)
  }
  await page.goto('/')
  await inTheWood(page)
  // Loading over a page that is still fetching now and then crashes the part of Safari's engine that loads files (`reopen` in children.ts).
  await page.waitForLoadState('networkidle')
  await page.reload()
  await inTheWood(page)
  const later = await context.newPage()
  await giveVoice(later)
  await savedBefore(later, ['Ada', 'Ben'], 'Ben')
  await later.goto('/')
  await inTheWood(later)
})

test('with children here and none chosen, it asks who is reading', async ({ page }) => {
  await giveVoice(page)
  await savedBefore(page, ['Ada', 'Ben'], null)
  await page.goto('/')
  await expect(whoIsReading(page)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Ada', exact: true })).toBeVisible()
  await expect(title(page)).toHaveCount(0)
  // Nor does the homepage tell them to start over.
  await page.goto('/#/about')
  await expect(title(page)).toBeVisible()
  await expect(iconSteps(page)).toHaveCount(0)
  await page.getByRole('link', { name: 'Who is reading?' }).first().click()
  await expect(whoIsReading(page)).toBeVisible()
})

test('Back after adding a child does not lead to the homepage again', async ({ page }) => {
  await giveVoice(page)
  await page.goto('/')
  await anyway(page).click()
  await page.getByLabel('Name').fill('Ada')
  await page.getByRole('button', { name: 'Yes' }).click()
  await page.getByRole('button', { name: 'Back to the wood' }).click()
  await expect(page.getByRole('button', { name: 'Change child: Ada' })).toBeVisible()
  // The wood, the starting check, who is reading, and then the plain address.
  while (new URL(page.url()).hash) await page.goBack()
  await expect(page.getByRole('button', { name: 'Change child: Ada' })).toBeVisible()
  await expect(title(page)).toHaveCount(0)
})

test('the app on a home screen asks who is reading, not what Storywood is', async ({ page }) => {
  await giveVoice(page)
  await page.addInitScript(() => {
    const real = window.matchMedia.bind(window)
    window.matchMedia = (query) => (query === '(display-mode: standalone)' ? { ...real('all'), matches: true } : real(query))
  })
  await page.goto('/')
  await expect(whoIsReading(page)).toBeVisible()
})

test('a device that cannot save says so before anyone reads the homepage', async ({ page }) => {
  await giveVoice(page)
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError')
    }
    Storage.prototype.getItem = () => 'not what was saved'
  })
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('not saving')
})

test('progress that could not be opened is told to a grown-up, not hidden behind the homepage', async ({ page }) => {
  await giveVoice(page)
  await page.addInitScript(() => localStorage.setItem('storywood', 'not what was saved'))
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('could not be read')
})

test('the h goes in and comes out again, and the voice says what changed', async ({ page }) => {
  const voice = await giveVoice(page)
  await page.goto('/')
  const word = page.locator('.home-board')
  await expect(word).toHaveAccessibleName('sip')
  await page.getByRole('button', { name: written.try.before.button }).click()
  await expect(word).toHaveAccessibleName('ship')
  await expect.poll(voice.spoken).toEqual(['s and h together say shhh, like a whisper: ship.'])
  await page.getByRole('button', { name: written.try.after.button }).click()
  await expect(word).toHaveAccessibleName('sip')
  await expect.poll(voice.spoken).toEqual(['s and h together say shhh, like a whisper: ship.', 'sip'])
})

test('the pictures wait until the sentence has been read, and the words tell which one matches', async ({ page }) => {
  await giveVoice(page)
  await page.goto('/')
  await page.getByRole('button', { name: written.opening.how }).click()
  await expect(page.getByRole('heading', { name: written.read.title })).toBeInViewport()
  await expect(page.locator('.home-sentence')).toBeInViewport({ ratio: 1 })
  const top = () => page.locator('.home-pattern').evaluate((next) => next.getBoundingClientRect().top + scrollY)
  const before = await top()
  const card = (name: string) => page.getByRole('button', { name, exact: true })
  const match = card('There is a fish in the tub.')
  await expect(match).toHaveCount(0)
  // The second tap of a double tap does not pick the picture that comes under it.
  await tapTwice(card('I read it!'), { at: 0.2 })
  await expect(match).toBeVisible()
  await expect(page.getByText(written.read.after)).toBeVisible()
  // The pictures took the place of the blank cards, and nothing moved.
  expect(Math.abs((await top()) - before)).toBeLessThan(1)
  await card('There is a dish in the tub.').click()
  await expect(card('There is a dish in the tub.')).toBeFocused()
  await expect(page.getByText(written.read.again)).toBeVisible()
  await match.click()
  await expect(page.getByText(written.read.right)).toBeVisible()
  await expect(card('There is a fish in the bus.')).toBeDisabled()
})

test('a fast double tap on the h leaves it in, and lets the voice finish', async ({ page }) => {
  await giveVoice(page)
  await page.goto('/')
  await tapTwice(page.getByRole('button', { name: written.try.before.button }))
  await expect(page.locator('.home-board')).toHaveAccessibleName('ship')
})

test('it can be read at every size, and nothing is wider than the screen', async ({ page }, info) => {
  test.skip(!/^(ipad|ipad-safari)$/.test(info.project.name), 'It sets its own sizes, so once in each engine is enough')
  await giveVoice(page)
  await page.goto('/')
  await expect(page.getByText(/^\d+ letter lessons, \d+ lessons on words and \d+ stories/)).toBeAttached()
  await expect(page.getByText(/[{}]/)).toHaveCount(0)
  for (const [name, width, height] of [['computer', 1440, 900], ['iPad', 1080, 810], ['iPad upright', 810, 1080], ['small phone', 320, 568]] as const) {
    await page.setViewportSize({ width, height })
    expect.soft(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), name).toBeLessThanOrEqual(0)
    await expectReadable(page, `the homepage on a ${name}`)
    if (process.env.LOOK) await page.screenshot({ path: `${process.env.LOOK}/${info.project.name}-home-${name.replace(' ', '-')}.png`, fullPage: true })
  }
})

test('it links to the page for grown-ups and to the privacy policy', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('link', { name: 'For grown-ups' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'For grown-ups' })).toBeVisible()
  await page.goto('/#/about')
  await page.getByRole('link', { name: written.ending.privacy }).click()
  await expect(page).toHaveURL(/\/privacy$/)
})
