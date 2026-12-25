import { expect, type Page } from '@playwright/test'

/**
 * Every letter on screen stands out from what is behind it. A light card on a dark page can take on the page's light text,
 * and then letters are there but nobody can see them. Not looked at: letters over a picture, what is typed in a box, and how
 * far a thing is faded on purpose, such as a wrong card.
 * Nothing is glaring either.
 */
export async function expectReadable(page: Page, place = 'this screen'): Promise<void> {
  const { faint, glaring } = await page.evaluate(() => {
    const numbers = (color: string) => (color.match(/[\d.]+/g) ?? []).map(Number)
    const light = (color: string) => {
      const [r = 0, g = 0, b = 0] = numbers(color).map((n) => (n / 255 <= 0.04045 ? n / 255 / 12.92 : ((n / 255 + 0.055) / 1.055) ** 2.4))
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const behind = (element: Element | null): string | undefined => {
      if (!element) return 'rgb(255, 255, 255)'
      const over = getComputedStyle(element, '::before')
      const own = getComputedStyle(element)
      // Felt has a color of its own under its picture, which is made from that color.
      if ((numbers(own.backgroundColor)[3] ?? 1) === 1) return own.backgroundColor
      if (own.backgroundImage !== 'none' || over.backgroundImage !== 'none') return undefined
      return behind(element.parentElement)
    }
    // Easy on the eyes in the evening: nothing large is near white, and the page behind, which colors Safari's bars, is dark.
    // The reading sheets are white because they are printed.
    const glaring = [...document.querySelectorAll('body *')]
      .filter((element) => {
        const { width, height } = element.getBoundingClientRect()
        const color = getComputedStyle(element).backgroundColor
        return width > 40 && height > 40 && (numbers(color)[3] ?? 1) > 0.5 && light(color) > 0.75 && !element.closest('.sheet')
      })
      .map((element) => `${element.className || element.tagName} is ${getComputedStyle(element).backgroundColor}`)
    const bars = getComputedStyle(document.body).backgroundColor
    if (light(bars) > 0.2) glaring.push(`the page behind is ${bars}`)
    const found: string[] = []
    const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    while (texts.nextNode()) {
      const text = texts.currentNode.textContent!.trim()
      const element = texts.currentNode.parentElement!
      // Emoji have their own colors, and the wood's letters are drawn on pictures.
      if (!/[\p{L}\d]/u.test(text) || !element.getClientRects().length || element.closest('svg, .visually-hidden')) continue
      if (getComputedStyle(element).visibility === 'hidden') continue
      const back = behind(element)
      if (!back) continue
      const [dim, bright] = [light(getComputedStyle(element).color), light(back)].sort((a, b) => a - b) as [number, number]
      const contrast = (bright + 0.05) / (dim + 0.05)
      if (contrast < 4.5) found.push(`"${text}" at ${contrast.toFixed(1)} to 1`)
    }
    return { faint: found, glaring }
  })
  expect.soft(faint, `letters too faint to see on ${place}`).toEqual([])
  expect.soft(glaring, `too bright for the evening on ${place}`).toEqual([])
}
