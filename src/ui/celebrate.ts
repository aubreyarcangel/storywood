import { cheers } from '../content/lines'
import { chime } from '../voice/chime'
import './celebrate.css'

/** Shorter than any "Yes! cat.", which take 860 ms or more, so it is gone before the next question comes. */
const LASTS_MS = 800

const STAR = '<path d="M0-13 3.8-4.6 12.6-3.8 6 2.2 7.9 11 0 6.4-7.9 11-6 2.2-12.6-3.8-3.8-4.6Z"/>'
const FLOWER = '<path d="M0-12a5.6 5.6 0 0 1 5.4 6.6A5.6 5.6 0 0 1 9.6 5 5.6 5.6 0 0 1 0 9a5.6 5.6 0 0 1-9.6-4 5.6 5.6 0 0 1 4.2-10.4A5.6 5.6 0 0 1 0-12Z"/><circle r="3.4"/>'
const STITCH = '<path d="M0-9V9"/>'
const BITS = [
  { kind: 'star', shape: STAR },
  { kind: 'stitch', shape: STITCH },
  { kind: 'flower', shape: FLOWER },
  { kind: 'stitch', shape: STITCH },
]

const SIZES = {
  answer: { bits: 12, reach: 80, cheers: true, tune: 'answer' },
  picture: { bits: 12, reach: 80, cheers: false, tune: 'answer' },
  finish: { bits: 24, reach: 150, cheers: false, tune: 'finish' },
} as const

let cheersGiven = 0

/**
 * Felt stars and stitches fly out from what the child got right, with a chime. `answer` is for a word and shows a cheer too.
 * `picture` is for a picture, where a cheer would cover the sentence above it. `finish` is for the end of a pattern or a check. It takes no time from the child: nothing waits for it, and it lets every tap through.
 * It is outside React, so that it lives on when the question it is about has gone.
 */
export function celebrate(around: Element | null, size: keyof typeof SIZES = 'answer'): void {
  chime(SIZES[size].tune)
  if (!around) return
  const { left, top, width, height } = around.getBoundingClientRect()
  const middle = { x: left + width / 2, y: top + height / 2 }
  const { bits, reach } = SIZES[size]

  const layer = document.createElement('div')
  layer.className = 'celebration'
  layer.setAttribute('aria-hidden', 'true')
  layer.style.setProperty('--lasts', `${LASTS_MS}ms`)
  for (let i = 0; i < bits; i++) {
    const { kind, shape } = BITS[i % BITS.length]!
    const angle = ((i + 0.5) / bits) * 2 * Math.PI
    // From its edge and not its middle, so that nothing covers the word.
    const [x, y] = [Math.cos(angle), Math.sin(angle)]
    // Every other one goes less far, which makes it a burst and not a ring.
    const far = i % 2 ? reach * 0.7 : reach
    const bit = document.createElement('span')
    bit.className = `bit is-${kind}`
    bit.innerHTML = `<svg viewBox="-15 -15 30 30">${shape}</svg>`
    bit.style.left = `${middle.x + (x * width) / 2}px`
    bit.style.top = `${middle.y + (y * height) / 2}px`
    bit.style.setProperty('--x', `${Math.round(x * far)}px`)
    bit.style.setProperty('--y', `${Math.round(y * far)}px`)
    // A stitch points the way it flies.
    bit.style.setProperty('--turn', `${kind === 'stitch' ? (angle * 180) / Math.PI + 90 : i * 40}deg`)
    layer.append(bit)
  }

  const cheer = SIZES[size].cheers && cheers[cheersGiven++ % cheers.length]
  if (cheer) {
    const tag = document.createElement('p')
    tag.className = 'cheer'
    tag.textContent = cheer
    tag.style.left = `${middle.x}px`
    tag.style.top = `${top}px`
    layer.append(tag)
  }

  document.body.append(layer)
  setTimeout(() => layer.remove(), LASTS_MS)
}
