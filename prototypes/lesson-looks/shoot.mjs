// Photographs the real lesson wearing each look. Start `npx vite --port 5199` first, then, from the top of the repository:
//   node prototypes/lesson-looks/shoot.mjs <folder> [looks] [screens] [devices]
import { chromium } from '@playwright/test'
import { giveVoice } from '../../e2e/fakeVoice.ts'

const [folder, looks = 'today,1-clearing,2-felt-board,3-maple-table', screens = 'pair,chain,tricky,read,lesson,spelling', devices = 'ipad,phone'] = process.argv.slice(2)
const SIZES = { ipad: { width: 1080, height: 810 }, phone: { width: 390, height: 700 } }
/** How many steps after the lesson each screen comes. The warm-up looks just like `pair`. */
const SEED = Number(process.env.SEED ?? 95028)
const STEP = { lesson: -1, pair: 0, chain: 1, read: 2, spelling: 5, tricky: 7 }

const browser = await chromium.launch()
const shots = devices.split(',').flatMap((device) => looks.split(',').flatMap((look) => screens.split(',').map((screen) => [device, look, screen])))
async function shoot([device, look, screen]) {
  const page = await browser.newPage({ viewport: SIZES[device], deviceScaleFactor: 2 })
  await giveVoice(page)
  await page.addInitScript(([stepsDone, start]) => {
    // One fixed shuffle, so that every look shows the same words.
    let seed = start
    Math.random = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    const now = new Date()
    const on = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
    const a_e = { metOn: on, metBy: 'lesson', practicedOn: on, steps: 0, gapFrom: on, passedCheck: false, wantsPractice: false, readings: [], misreadings: 0, place: { on, stepsDone } }
    const record = { patterns: stepsDone < 0 ? {} : { a_e }, sentences: {}, stories: {}, bookmarks: {}, trickyWords: {} }
    localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children: [{ id: 'x', name: 'Ada', addedOn: on, record }], current: 'x' }))
  }, [STEP[screen], SEED])
  await page.goto('http://localhost:5199/#/pattern/a_e')
  if (look !== 'today') await page.addStyleTag({ url: `/prototypes/lesson-looks/${look}.css` })
  await page.locator('.question').waitFor()
  if (screen === 'read') {
    await page.locator('.read-word[data-ready]').waitFor()
    await page.locator('.read-word[data-ready]').click()
    await page.waitForTimeout(1800)
  }
  if (screen === 'lesson') await page.locator('.sounded-word').first().click()
  if (screen === 'spelling') await page.waitForTimeout(300)
  // On to the word that this comparison is about.
  if (screen === 'chain')
    for (const letter of ['k', 'l', 't']) {
      await page.getByRole('button', { name: letter, exact: true }).click()
      await page.getByRole('button', { name: letter, exact: true }).waitFor({ state: 'detached' })
    }
  await page.waitForTimeout(900)
  const wide = await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight])
  console.log(device, look, screen, (await page.locator('.question').innerText()).replace(/\s+/g, ' '), 'overflow', wide.join())
  await page.screenshot({ path: `${folder}/${device}-${look}-${screen}.png` })
  await page.close()
}
// Four at a time
await Promise.all([0, 1, 2, 3].map(async () => {
  while (shots.length) await shoot(shots.shift())
}))
await browser.close()
