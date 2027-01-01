import theLastBedOnTheTrain from '../../content/chapter-books/the-last-bed-on-the-train.json'
import bookLines from '../../content/chapter-books/lines.json'
import { allPatterns } from './patterns'
import { canGoLive, patternsShown } from './ready'
import { type Story, type StoryQuestion, storiesFor, tokens } from './story'
import type { Approval, PatternId } from './types'

/** A book in chapters as it is written in content/chapter-books/. */
export interface ChapterBook {
  id: string
  title: string
  approval: Approval
  /** Set until every picture is made. The live site leaves the book out. */
  waitsFor?: 'pictures'
  /** Every pattern that any chapter uses. */
  patterns: PatternId[]
  chapters: Chapter[]
}

export interface Chapter {
  title: string
  patterns: PatternId[]
  /** Words taught by themselves before the chapter is read. */
  trickyWords: string[]
  /** Its pictures, in order, by the end of the picture's name. `line` is read out beside it, word for word from the paragraphs. */
  pictures: { picture: string; line: string }[]
  paragraphs: string[]
  /** Two answered with pictures, by name, and then one answered in words. */
  questions: StoryQuestion[]
}

/** A chapter as the rest of the app reads it: a story with a few things of its own. */
export type ChapterStory = Story & Required<Pick<Story, 'book' | 'chapter'>>

/** Every book in chapters written so far, drafts too. */
export const allChapterBooks: readonly ChapterBook[] = [theLastBedOnTheTrain as ChapterBook]

/** What a child can see here: a book is shown only where every pattern it uses is. */
export const chapterBooks: readonly ChapterBook[] = __SHOW_DRAFTS__ ? allChapterBooks : storiesFor(allChapterBooks.filter(canGoLive), patternsShown(allPatterns, false))

/** What the screens of a book in chapters say besides what those of a story do. */
export const chapterLines = bookLines

const fill = (text: string, number: number): string => text.replace(/\{\w+\}/, String(number))
export const chapterCount = ({ chapters }: ChapterBook): string => fill(bookLines.chapters, chapters.length)
export const nextChapterLine = (chapter: number): string => fill(bookLines.nextChapter, chapter)
export const chapterName = (chapter: number): string => fill(bookLines.chapter, chapter)
export const youReadLine = (chapter: number): string => fill(bookLines.youRead, chapter)
export const readNextLine = (chapter: number): string => fill(bookLines.readNext, chapter)

/** The chapters as stories, so that reading one is saved and counted as reading a story is. The address and the record use these ids. */
export const chaptersOf = (book: ChapterBook): ChapterStory[] =>
  book.chapters.map(({ title, patterns, trickyWords, pictures, paragraphs, questions }, i) => ({
    id: `${book.id}-${i + 1}`,
    book: book.id,
    title,
    approval: book.approval,
    source: '',
    patterns,
    trickyWords,
    pages: paragraphs.map((text) => ({ text, picture: '' })),
    questions: questions.filter((question) => !isInWords(question)),
    chapter: {
      number: i + 1,
      of: book.chapters.length,
      bookTitle: book.title,
      inWords: questions.find(isInWords)!,
      pictures: pictures.map(({ picture, line }) => ({ name: `${book.id}-${picture}`, line })),
    },
  }))

/** An answer that is a sentence is words to read. The others are names of pictures. */
const isInWords = ({ answer }: StoryQuestion): boolean => /[.!?]$/.test(answer)

/** The answers that are sentences, right one first. */
export const answersInWords = (questions: readonly StoryQuestion[]): string[] =>
  questions.filter(isInWords).flatMap(({ answer, wrong }) => [answer, ...wrong])

/** Every different word a child can tap in the book: its paragraphs, and the answers in words. */
export function wordsOfBook({ chapters }: ChapterBook): string[] {
  const said = chapters.flatMap(({ paragraphs, questions }) => [...paragraphs, ...answersInWords(questions)])
  return [...new Set(said.flatMap((text) => tokens(text).flatMap(({ word }) => word ?? [])))]
}
