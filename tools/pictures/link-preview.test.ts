import { existsSync, readFileSync } from 'node:fs'
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'

const html = readFileSync('index.html', 'utf8')
const tag = (name: string) => html.match(new RegExp(`<meta (?:property|name)="${name}" content="([^"]*)"`))?.[1]

describe('a shared link', () => {
  it('shows the title and description the owner chose', () => {
    expect(tag('og:title')).toBe('Storywood: a phonics and reading app for children')
    expect(tag('og:description')).toBe(
      'Short lessons teach one letter pattern at a time. Then children read sentences and stories about the animals of the wood. For kindergarten to 2nd grade.',
    )
  })

  // Apps that show links do not run the page, and most ignore an address that leaves out the site.
  it('names its picture by the full address of the live site', () => {
    expect(tag('og:url')).toBe('https://storywood-nine.vercel.app/')
    expect(tag('og:image')).toMatch(/^https:\/\/storywood-nine\.vercel\.app\/[\w.-]+$/)
  })

  it('has a picture of the size it says, small enough for every app', async () => {
    const file = `public${new URL(tag('og:image')!).pathname}`
    expect(existsSync(file)).toBe(true)
    const { width, height, format } = await sharp(file).metadata()
    expect({ width, height, format }).toEqual({ width: 1200, height: 630, format: 'jpeg' })
    expect([tag('og:image:width'), tag('og:image:height')]).toEqual(['1200', '630'])
    expect(readFileSync(file).length).toBeLessThan(300_000)
  })

  it('shows the picture large, and describes it for someone who cannot see it', () => {
    expect(tag('twitter:card')).toBe('summary_large_image')
    expect(tag('og:image:alt')).toBeTruthy()
  })
})
