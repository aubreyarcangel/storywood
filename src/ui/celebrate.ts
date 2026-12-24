import { cheers } from '../content/lines'
import { chime } from '../voice/chime'
import './celebrate.css'

/** How many, how far and how long are Spell Book's, or less. The owner likes how subtle it is there (2026-12-24). */
const SPARKLES = 8
const REACH = 36
/** As long as `cheer` in celebrate.css. */
const WORD_LASTS_MS = 1400

const SPARKLE = '<svg viewBox="-12 -12 24 24"><path d="M0-11Q2.5-2.5 11 0 2.5 2.5 0 11-2.5 2.5-11 0-2.5-2.5 0-11Z"/></svg>'

let cheersGiven = 0

/**
 * A few small sparkles around what the child got right, and one soft wooden note. With `cheer`, a short word as well. Nothing waits for
 * it, and it lets every tap through. It ends by itself. Call what it returns to end it sooner, such as when the next question comes.
 */
export function celebrate(around: Element | null, { cheer = false } = {}): () => void {
  chime()
  if (!around) return () => {}
  const { left, top, width, height } = around.getBoundingClientRect()

  const layer = document.createElement('div')
  layer.className = 'celebration'
  layer.setAttribute('aria-hidden', 'true')
  for (let i = 0; i < SPARKLES; i++) {
    const angle = ((i + 0.5) / SPARKLES) * 2 * Math.PI
    const [x, y] = [Math.cos(angle), Math.sin(angle)]
    const sparkle = document.createElement('span')
    sparkle.className = 'sparkle'
    sparkle.innerHTML = SPARKLE
    // From its edge and not its middle, so that nothing covers the word.
    sparkle.style.left = `${left + (width * (1 + x)) / 2}px`
    sparkle.style.top = `${top + (height * (1 + y)) / 2}px`
    sparkle.style.setProperty('--x', `${Math.round(x * REACH)}px`)
    sparkle.style.setProperty('--y', `${Math.round(y * REACH)}px`)
    layer.append(sparkle)
  }

  const word = cheer && cheers[cheersGiven++ % cheers.length]
  if (word) {
    const tag = document.createElement('p')
    tag.className = 'cheer'
    tag.textContent = word
    tag.style.left = `${left + width / 2}px`
    tag.style.top = `${top}px`
    layer.append(tag)
  }

  document.body.append(layer)
  const end = () => layer.remove()
  setTimeout(end, WORD_LASTS_MS)
  return end
}
