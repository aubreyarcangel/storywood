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
