import written from '../../content/read-to-me.json'
import { isShown } from './optional'
import { allTrickyWords, patternsIn, patternsOf } from './spellings'
import { tokens } from './story'
import type { PatternId } from './types'
import { word } from './word'

/** Six words and a short page that a child reads to a grown-up, with no voice to help. */
export interface ReadToMeCheck {
  id: string
  words: readonly string[]
  page: { title: string; text: string }
  /** Its words that are nowhere else in the app. */
  newWords: readonly string[]
  /** The lesson that comes back when a word was hard. A tricky word has none. */
  lessonFor: ReadonlyMap<string, PatternId>
  /** Every pattern a child needs to read it. */
  patterns: readonly PatternId[]
  /** The tricky words on its page, which have to be taught first too. */
  trickyWords: readonly string[]
}

/** What its screens say. Only a grown-up needs to read them. */
export const readToMeLines = written.screens

/** Every pattern in one of its words. */
export const patternsInCheck = (spellings: Readonly<Record<string, string>>, text: string): readonly PatternId[] => {
  const parts = Object.hasOwn(spellings, text) ? spellings[text] : undefined
  return parts === undefined ? patternsIn(text) : patternsOf(word(parts))
}

/** The words of a page as they are looked up, each once. */
export const wordsOnPage = (text: string): string[] => [...new Set(tokens(text).flatMap(({ word: one }) => one ?? []))]

const tricky = new Set(allTrickyWords.map(({ word: { text } }) => text))

export const allReadToMeChecks: readonly ReadToMeCheck[] = written.checks.map(({ id, words, page, spellings, hard }) => ({
  id,
  words,
  page,
  newWords: Object.keys(spellings),
  lessonFor: new Map(Object.entries(hard)),
  patterns: [...new Set([...words, ...wordsOnPage(page.text)].filter((text) => !tricky.has(text)).flatMap((text) => patternsInCheck(spellings, text)))],
  trickyWords: wordsOnPage(page.text).filter((text) => tricky.has(text)),
}))

/** The checks a grown-up can open. The live site has none until the owner has approved them. */
export const readToMeChecks: readonly ReadToMeCheck[] = isShown('read-to-me.json') ? allReadToMeChecks : []
