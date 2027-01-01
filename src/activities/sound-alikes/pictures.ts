const files = import.meta.glob<string>('./pictures/*.webp', { eager: true, query: '?url', import: 'default' })

export function pictureFor(name: string): string {
  const url = files[`./pictures/${name}.webp`]
  if (!url) throw new Error(`There is no picture of "${name}"`)
  return url
}
