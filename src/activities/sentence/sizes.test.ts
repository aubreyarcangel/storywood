import { existsSync, readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { allSentences } from '../../content/patterns'

// Joining two sets of pictures once mixed two entries of sizes.json together, and nothing noticed.
it('has one size, and a file, for every whole picture a sentence asks for', () => {
  const folder = 'src/activities/sentence/pictures'
  const sizes = JSON.parse(readFileSync(`${folder}/sizes.json`, 'utf8')) as Record<string, { width: number; height: number }>
  const asked = allSentences.flatMap(({ picture, wrong }) => [picture, ...wrong.map((one) => one.picture)]).flatMap((one) => (one.kind === 'drawn' ? [one.id] : []))
  expect(asked.filter((id) => !existsSync(`${folder}/${id}.webp`))).toEqual([])
  expect(asked.filter((id) => !(sizes[id]?.width && sizes[id].height))).toEqual([])
  expect(Object.keys(sizes).filter((id) => !existsSync(`${folder}/${id}.webp`))).toEqual([])
})
