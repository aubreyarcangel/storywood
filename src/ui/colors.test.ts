import { globSync, readFileSync } from 'node:fs'
import { basename } from 'node:path'
import sharp from 'sharp'
import { expect, test } from 'vitest'

const base = readFileSync('src/ui/base.css', 'utf8')
const light = (color: string) => {
  const hex = color.startsWith('--') ? new RegExp(`${color}: #(\\w{6})`).exec(base)![1]! : color
  const [r = 0, g = 0, b = 0] = [0, 2, 4].map((at) => (parseInt(hex.slice(at, at + 2), 16) / 255) ** 2.2)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [dim, bright] = [light(a), light(b)].sort((x, y) => x - y) as [number, number]
  return (bright + 0.05) / (dim + 0.05)
}

test('the card behind cut-out pictures is between their darkest felt and their palest, so a crow and a sheep both show', () => {
  const [crow, sheep] = ['25252a', 'f0dcbc'] as const
  for (const felt of [crow, sheep]) expect(contrast('--picture-card', felt)).toBeGreaterThan(2.5)
})

/** These have to be gray: it is the word a child reads, or the color of the anchor in the story. Each is shown large. */
const GRAY = ['gray-book', 'gray-string', 'gray-anchor']

test('no cut-out picture is so close to the color of its card that it cannot be told from it', async () => {
  const card = new RegExp('--picture-card: #(\\w{6})').exec(base)![1]!
  const [r, g, b] = [0, 2, 4].map((at) => parseInt(card.slice(at, at + 2), 16)) as [number, number, number]
  const far = async (file: string) => {
    const pixels = await sharp(file).resize(48).ensureAlpha().raw().toBuffer()
    const apart: number[] = []
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3]! > 230) apart.push(Math.hypot(pixels[i]! - r, pixels[i + 1]! - g, pixels[i + 2]! - b))
    }
    // Half of the picture may be near it, such as the leaves of a green hat.
    return apart.sort((one, other) => one - other)[Math.floor(apart.length / 2)] ?? 999
  }
  const files = globSync('src/activities/pieces/pictures/*.webp')
  const measured = await Promise.all(files.map(async (file) => ({ name: basename(file, '.webp'), apart: await far(file) })))
  expect(measured.filter(({ name, apart }) => apart < 35 && !GRAY.includes(name))).toEqual([])
}, 30_000)

test('the green of a right answer stands out from all that it is put around', () => {
  // The last is the clearing's grass under its shade.
  for (const beside of ['--paper', '--wood-mid', '--water', '49601f']) expect(contrast('--right-on-paper', beside), beside).toBeGreaterThan(3)
})

test('every color a screen asks for has a value, so one that is taken away is not still in use', () => {
  const css = globSync('src/**/*.css').map((file) => readFileSync(file, 'utf8')).join('\n')
  const code = globSync('src/**/*.{ts,tsx}').map((file) => readFileSync(file, 'utf8')).join('\n')
  // Given a value in a style sheet, or in code: style={{ '--count': 5 }} and setProperty('--x', …).
  const given = new Set([...css.matchAll(/(--[a-z-]+):/g), ...code.matchAll(/['"](--[a-z-]+)['"]/g)].map(([, name]) => name))
  const asked = new Set([...css.matchAll(/var\((--[a-z-]+)\)/g)].map(([, name]) => name))
  expect([...asked].filter((name) => !given.has(name))).toEqual([])
})

// The build keeps only the last of two values for one thing, so a value for old iPads cannot be written before a new one.
test('no style sheet clips with `clip`, which Safari 15 does not know', () => {
  expect(globSync('src/**/*.css').filter((file) => /overflow(-[xy])?:\s*clip/.test(readFileSync(file, 'utf8')))).toEqual([])
})
