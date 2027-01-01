import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import { patterns } from '../../content'
import { writable } from '../../content/writing'
import type { WrittenPage } from '../../record'
import { isMade } from '../sentence/ScenePicture'
import { sillyPicture } from '../sentence/silly'
import { animalsIn, booksOf, CHOICES, everyPageToWrite, everyScene, offered, placesFor, scenesFor, spellingOf, textOf } from './pages'

const met = (last: string) => new Set(patterns.slice(0, patterns.findIndex(({ id }) => id === last) + 1).map(({ id }) => id))
const page = (id: string, who = 'fox', relation = 'in', place = 'tub'): WrittenPage => ({ id, who, relation, place, on: '2026-01-01' })

it('has a picture, and tiles that can spell it, for every page a child can write', () => {
  for (const scene of everyScene) {
    expect(isMade(sillyPicture(scene)), textOf(scene)).toBe(true)
    for (const piece of [scene.who, scene.place]) {
      const { word, tiles } = spellingOf(piece)
      const left = [...tiles]
      for (const letter of word.text) expect(left.splice(left.indexOf(letter), 1), `${letter} for ${word.text}`).toEqual([letter])
    }
  }
})

it('has only animals, in places where the pictures of silly sentences put animals', () => {
  for (const { who, relation, place } of everyScene) {
    expect(who.kind).toBe('animal')
    expect(who.silly && place.silly, place.id).toBe(true)
    expect(place[relation], place.id).toContain('animal')
  }
})

it('has each place once, so that only in or only on is right for it, and leaves out only what there is', () => {
  const places = writable.places.map(({ place }) => place)
  expect(new Set(places).size).toBe(places.length)
  // People ride on a bus, a ship and a plane, and in them, so either word would be right.
  for (const both of ['bus', 'ship', 'plane']) expect(places).not.toContain(both)
  for (const [animal, out] of Object.entries(writable.notTogether)) {
    expect(writable.animals).toContain(animal)
    for (const place of out) expect(places).toContain(place)
  }
  // The bug is red, and on green it looks like a holiday. `sentence.test.ts` holds written sentences to that.
  for (const green of ['box', 'shed']) expect(writable.notTogether.bug).toContain(green)
})

it('lists every page for the owner to read', async () => {
  await expect(everyPageToWrite()).toMatchFileSnapshot('../../../content/every-page-to-write.md')
})

it('offers only words of patterns the child has met, and nothing until there is a choice', () => {
  expect(scenesFor(new Set())).toEqual([])
  expect(scenesFor(met('short-a'))).toEqual([])
  // *In* and *on* are not read yet, though two animals are.
  expect(scenesFor(new Set(['short-a', 'sh']))).toEqual([])
  const early = met('short-vowels')
  const scenes = scenesFor(early)
  expect(animalsIn(scenes).length).toBeGreaterThanOrEqual(CHOICES)
  for (const { who, place } of scenes) expect(early.has(who.pattern) && early.has(place.pattern), textOf({ who, place, relation: 'in' })).toBe(true)
})

it('always has a choice of places, whatever is met', () => {
  for (const { id } of patterns) {
    const scenes = scenesFor(met(id))
    for (const who of animalsIn(scenes)) expect(placesFor(scenes, who).length, `${who.id} after ${id}`).toBeGreaterThanOrEqual(2)
  }
})

it('offers what the book does not have yet first', () => {
  expect(offered(['a', 'b', 'c', 'd', 'e', 'f'], (one) => 'abc'.includes(one))).toEqual(['d', 'e', 'f', 'a'])
})

it('makes books of four, and passes over a page it cannot show', () => {
  const books = booksOf([page('a'), page('b', 'yak'), page('c'), page('d', 'fox', 'under'), page('listed nowhere', 'fish', 'on', 'bed'), page('on, not in', 'fox', 'on', 'van'), page('e'), page('f'), page('g')])
  expect(books.map((book) => book.map(({ id }) => id))).toEqual([['a', 'c', 'e', 'f'], ['g']])
})

it('styles nothing outside its own screens, because every screen has every style', () => {
  const css = readFileSync(new URL('./writing.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const selectors = [...css.matchAll(/([^{}]+)\{/g)].map(([, text]) => text!.split(';').at(-1)!.trim()).filter((text) => !text.startsWith('@')).flatMap((text) => text.split(',').map((one) => one.trim()))
  expect(selectors.length).toBeGreaterThan(30)
  expect(selectors.filter((one) => !/^\.writing(?![\w-])/.test(one))).toEqual([])
})
