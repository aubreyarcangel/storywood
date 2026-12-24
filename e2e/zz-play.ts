import { expect, type Page } from '@playwright/test'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
/** Answers whatever is on screen, by listening like a child would, until the end. */
export async function playToTheEnd(page: Page, spoken: () => Promise<string[]>, look: (name: string) => Promise<void>) {
  const seen = new Set<string>()
  const lookOnce = async (name: string) => {
    await look(name)
    seen.add(name)
  }
  let answered = 0
  const missedOnce = new Set<string>()
  const nextAsk = async (kind: RegExp) => {
    let word = ''
    await expect
      .poll(async () => {
        const asks = (await spoken()).filter((said) => /^(Tap|Make|Spell) \w+\.$/.test(said))
        const last = asks.length > answered ? asks.at(-1)! : ''
        word = kind.exec(last)?.[1] ?? ''
        if (word) answered = asks.length
        return word
      })
      .not.toBe('')
    return word
  }

  for (let turn = 0; turn < 400; turn++) {
    const screen = page.locator('.question')
    if (await screen.locator('.done').isVisible()) return
    if (await screen.locator('.lesson-words').isVisible()) {
      await lookOnce((await screen.locator('.pattern-letters').isVisible()) ? 'lesson' : 'other sound')
      const words = screen.locator('.sounded-word')
      for (let i = 0; i < (await words.count()); i++) {
        await words.nth(i).click()
        await expect(screen.locator('[data-tapped]')).toHaveCount(i + 1)
      }
      await button(page, 'Next').click()
    } else if (await screen.locator('.pair').isVisible()) {
      const word = await nextAsk(/^Tap (\w+)\.$/)
      await lookOnce('pair')
      const w = screen.locator('.word-card').filter({ hasNotText: new RegExp(`^${word}$`) })
      if (!missedOnce.has('p'+word)) { missedOnce.add('p'+word); await w.click(); await look('pair missed') }
      await button(page, word).click()
      await expect.poll(async () => (await spoken()).at(-1)).not.toBe(`Tap ${word}.`)
    } else if (await screen.locator('.read-words').isVisible()) {
      await expect(screen.locator('[data-ready]')).toBeVisible({ timeout: 9000 })
      await lookOnce('read')
      const words = screen.locator('.read-word')
      // A word must first be there to try, and only later be ready to check.
      await screen.locator('.read-words').evaluate((list) => {
        const tried = new Set([list.querySelector('[data-ready]')])
        new MutationObserver(() => {
          const now = list.querySelector('[aria-current]')
          if (now?.hasAttribute('data-ready') && !tried.has(now)) list.setAttribute('data-too-soon', now.textContent!)
          tried.add(now)
        }).observe(list, { attributes: true, subtree: true, attributeFilter: ['aria-current', 'data-ready'] })
      })
      for (let i = 0; i < (await words.count()); i++) {
        await expect(words.nth(i)).toHaveAttribute('data-ready', 'true', { timeout: 9000 })
        await words.nth(i).click()
        await expect(words.nth(i)).toHaveAttribute('data-read', 'true')
      }
      await expect(screen.locator('[data-too-soon]')).toHaveCount(0)
      await button(page, 'Next').click()
    } else if (await screen.locator('.tricky-word').isVisible()) {
      await lookOnce('tricky')
      await button(page, 'Next').click()
    } else if (await screen.locator('.sentence').isVisible()) {
      await button(page, 'I read it').click()
      await expect(button(page, 'Next')).toBeVisible()
      await lookOnce('sentence')
      await button(page, 'Next').click()
    } else if (await screen.locator('.board .slot[data-next]').isVisible()) {
      const word = await nextAsk(/^Spell (\w+)\.$/)
      for (const [i, letter] of [...word].entries()) {
        if (i === 1) await lookOnce('spelling')
        await screen.locator('.tile:not([data-gone])', { hasText: letter }).first().click()
      }
    } else if (await screen.locator('.board').isVisible()) {
      const word = await nextAsk(/^Make (\w+)\.$/)
      const board = screen.locator('.board')
      if (await board.locator('button').first().isVisible()) {
        await lookOnce('taking a letter away')
        const from = (await board.getAttribute('aria-label'))!
        const without = (place: number) => from.slice(0, place) + from.slice(place + 1)
        const place = [...from].findIndex((_, i) => without(i) === word)
        // Where no single letter does it, a whole ending comes off, and it comes last.
        await board.locator('button').nth(place < 0 ? from.length - 1 : place).click()
      } else {
        await lookOnce('chain')
        const [before, after] = await board.evaluate((el) => {
          const letters = [...el.children]
          const slot = letters.findIndex((letter) => letter.classList.contains('slot'))
          const text = (part: Element[]) => part.map((letter) => letter.textContent).join('')
          return [text(letters.slice(0, slot)), text(letters.slice(slot + 1))]
        })
        const letters = word.slice(before!.length, word.length - after!.length)
        await screen.locator('.tile').filter({ hasNotText: new RegExp(`^${letters}$`) }).click(); await look('chain missed')
        await screen.getByRole('button', { name: letters, exact: true }).click()
      }
      await expect.poll(async () => (await spoken()).at(-1)).not.toBe(`Make ${word}.`)
    }
    await page.waitForTimeout(40)
  }
  throw new Error('The lesson never ended')
}

