import { readFileSync } from 'node:fs'
import sharp from 'sharp'
import { expect, test } from 'vitest'

test('the felt under the words is the color of the paper, so a new color needs `npm run felt`', async () => {
  const paper = /--paper: #(\w{6});/.exec(readFileSync('src/ui/base.css', 'utf8'))![1]!
  const { channels } = await sharp('src/ui/pictures/felt-paper.webp').stats()
  for (const [i, { mean }] of channels.slice(0, 3).entries()) {
    expect(Math.abs(mean - parseInt(paper.slice(i * 2, i * 2 + 2), 16))).toBeLessThan(4)
  }
})

test('the card behind cut-out pictures is between their darkest felt and their palest, so a crow and a sheep both show', () => {
  const card = /--picture-card: #(\w{6});/.exec(readFileSync('src/ui/base.css', 'utf8'))![1]!
  const light = (hex: string) => {
    const [r = 0, g = 0, b = 0] = [0, 2, 4].map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b
  }
  const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
  const [crow, sheep] = ['25252a', 'f0dcbc']
  for (const felt of [crow!, sheep!]) expect(contrast(light(card), light(felt))).toBeGreaterThan(2.5)
})
