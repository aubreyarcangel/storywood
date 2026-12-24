import { appendFileSync, readFileSync, readdirSync } from 'node:fs'
import { test, expect } from '@playwright/test'
import { giveVoice } from './fakeVoice'
const OUT = process.env.OUT ?? '/tmp/out'
const all = readdirSync('content/patterns').map((f) => JSON.parse(readFileSync(`content/patterns/${f}`, 'utf8')))
const tricky = Object.fromEntries(all.flatMap((p) => p.sentences.flatMap((s: { trickyWords: string[] }) => s.trickyWords)).map((w) => [w, '2026-01-01']))
for (const p of all.filter((p) => p.order > 12).sort((a, b) => a.order - b.order)) test(`sentences ${p.id}`, async ({ page, browserName }) => {
  test.setTimeout(300_000)
  const note = (t: string) => appendFileSync(`${OUT}/sentences.txt`, `${browserName} ${p.id} | ${t}\n`)
  page.on('pageerror', (e) => note(`ERROR ${e.message}`))
  await giveVoice(page)
  await page.addInitScript(({ ids, tricky }) => {
    const day = '2026-01-01'
    const one = { metOn: day, metBy: 'lesson', finishedOn: day, practicedOn: day, steps: 0, gapFrom: day, passedCheck: false, wantsPractice: false, readings: [], misreadings: 0 }
    const record = { patterns: Object.fromEntries(ids.map((i) => [i, one])), sentences: {}, stories: {}, bookmarks: {}, trickyWords: tricky }
    localStorage.setItem('storywood', JSON.stringify({ app: 'storywood', version: 1, children: [{ id: 'x', name: 'Ada', addedOn: day, record }], current: 'x' }))
  }, { ids: all.map((q) => q.id), tricky })
  await page.goto(`/#/sentences/${p.id}`)
  const check = async (where: string) => {
    for (const [width, height] of [[1024, 672], [768, 928], [390, 664], [320, 454]]) {
      await page.setViewportSize({ width: width!, height: height! })
      for (const one of await page.evaluate(() => {
        const out: string[] = []
        if (document.documentElement.scrollWidth > innerWidth) out.push('wide')
        for (const e of document.querySelectorAll('.sentence-line, .sentence-line button, .picture, .steps button')) { const b = e.getBoundingClientRect(); if (b.left < 0 || b.right > innerWidth + 1) out.push(`off side ${e.className} ${e.textContent}`) }
        return out
      })) note(`${where} ${width} ${one}`)
    }
  }
  const seen: string[] = []
  for (let i = 0; i < 10; i++) {
    const back = page.getByRole('button', { name: 'Back to reading' })
    await expect(page.getByRole('button', { name: 'I read it!' }).or(back)).toBeVisible()
    if (await back.isVisible()) await back.click()
    const text = (await page.locator('.sentence-line').innerText()).replace(/\s+/g, ' ')
    seen.push(text)
    await check(text)
    await page.getByRole('button', { name: 'I read it!' }).click()
    await expect(page.locator('.picture')).toHaveCount(4)
    await expect(page.locator('.picture').first()).toBeEnabled()
    await check(`${text} pictures`)
    const s = p.sentences.find((s: { text: string }) => s.text.replace(/\s/g, '') === text.replace(/\s/g, ''))
    if (!s) { note(`other lesson's sentence ${text}`) }
    const right = page.getByRole('button', { name: s?.text ?? text, exact: true })
    const labels = await page.locator('.picture').evaluateAll((l) => l.map((e) => e.getAttribute('aria-label')))
    const wrong = labels.find((l) => l !== (s?.text ?? text))!
    await page.getByRole('button', { name: wrong, exact: true }).click()
    await expect(page.locator('.sentence-line .is-glowing').first()).toBeVisible()
    await right.click()
    await page.getByRole('button', { name: 'Next' }).click()
  }
  note(`FINISHED ${new Set(seen).size} sentences`)
})
