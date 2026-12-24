import { appendFileSync, readFileSync, readdirSync } from 'node:fs'
import { test, type Page } from '@playwright/test'
import { giveVoice } from './fakeVoice'
import { playToTheEnd } from './zz-play'
const OUT = process.env.OUT ?? '/tmp/out'
const SCREENS = [[1080, 810], [1024, 672], [768, 928], [507, 672], [390, 664], [750, 342], [320, 454]] as const
const ids = readdirSync('content/patterns').map((f) => JSON.parse(readFileSync(`content/patterns/${f}`, 'utf8'))).filter((p) => p.order > 12).sort((a, b) => a.order - b.order)
const problems = (page: Page) => page.evaluate(() => {
  const out: string[] = []
  if (document.documentElement.scrollWidth > innerWidth) out.push(`wide ${document.documentElement.scrollWidth}`)
  const all = [...document.querySelectorAll<HTMLElement>('.question button, .question .board, .question .pattern-letters, .question .sentence, .question .tricky-word')].filter((e) => getComputedStyle(e).visibility !== 'hidden')
  const name = (e: Element) => `${e.className} ${e.getAttribute('aria-label') ?? e.textContent}`
  for (const el of all) {
    const b = el.getBoundingClientRect()
    if (b.left < 0 || b.right > innerWidth + 1) out.push(`off side: ${name(el)}`)
    if (el.matches('button:not(.sounded-word)') && Math.min(b.width, b.height) < 40) out.push(`small ${Math.round(b.width)}x${Math.round(b.height)}: ${name(el)}`)
    const range = document.createRange(); range.selectNodeContents(el.matches('.read-word') ? el.querySelector('.read-letters')! : el)
    const t = range.getBoundingClientRect()
    if (t.width && (t.left < b.left - 1 || t.right > b.right + 1)) out.push(`spills by ${Math.round(Math.max(b.left - t.left, t.right - b.right))}: ${name(el)}`)
  }
  const lone = all.filter((e) => e.matches('button') )
  for (const [i, a] of lone.entries()) for (const c of lone.slice(i + 1)) {
    const x = a.getBoundingClientRect(), y = c.getBoundingClientRect()
    if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 1 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 1 && !a.matches('.sounded-word')) out.push(`overlap: ${name(a)} / ${name(c)}`)
  }
  const last = Math.max(0, ...all.map((e) => e.getBoundingClientRect().bottom + scrollY))
  if (document.querySelector('.board') && last > innerHeight + 1) out.push(`board step scrolls by ${Math.round(last - innerHeight)}`)
  return out
})
for (const p of ids) test(`${p.order} ${p.id}`, async ({ page, browserName }) => {
  test.setTimeout(900_000)
  page.on('pageerror', (e) => appendFileSync(`${OUT}/found.txt`, `${p.id} ERROR ${e.message}\n`))
  const voice = await giveVoice(page)
  await page.goto(`/#/pattern/${p.id}`)
  const shot = new Map<string, number>()
  await playToTheEnd(page, voice.spoken, async (name) => {
    for (const [width, height] of SCREENS) {
      await page.setViewportSize({ width, height })
      const what = (await page.locator('.question').innerText()).replace(/\s+/g, ' ').slice(0, 40)
      for (const one of await problems(page)) appendFileSync(`${OUT}/found.txt`, `${browserName} ${p.id} | ${name} | ${width}x${height} | ${one} | ${what}\n`)
      const key = `${name} ${width}`
      if ((shot.get(key) ?? 0) < 1 && [1080, 390].includes(width)) { shot.set(key, 1); await page.screenshot({ path: `${OUT}/${browserName}-${p.order}-${p.id}-${width}-${name.replace(/ /g, '_')}.jpg`, type: 'jpeg', quality: 60, scale: 'css' }) }
    }
    await page.setViewportSize({ width: 1080, height: 810 })
  })
  appendFileSync(`${OUT}/found.txt`, `${browserName} ${p.id} FINISHED\n`)
})
