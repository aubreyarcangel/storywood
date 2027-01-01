import theLastBedOnTheTrain from '../../content/chapter-books/the-last-bed-on-the-train.json'
import { type StoryQuestion, tokens } from './story'
import type { Approval } from './types'

/** A longer book as it is written in content/chapter-books/. */
export interface ChapterBook {
  id: string
  title: string
  approval: Approval
  chapters: Chapter[]
}

export interface Chapter {
  title: string
  /** Its pictures, in order, by the end of the picture's name. `line` is read out beside it, word for word from the paragraphs. */
  pictures: { picture: string; line: string }[]
  paragraphs: string[]
  /** Two answered with pictures, by name, and then one answered in words. */
  questions: StoryQuestion[]
}

export const allChapterBooks: readonly ChapterBook[] = [theLastBedOnTheTrain as ChapterBook]

/** The answers that are sentences, right one first. The others are names of pictures. */
export const answersInWords = (questions: readonly StoryQuestion[]): string[] =>
  questions.flatMap(({ answer, wrong }) => (/[.!?]$/.test(answer) ? [answer, ...wrong] : []))

/** Every different word a child can tap in the book: its paragraphs, and the answers in words. */
export function wordsInBook({ chapters }: ChapterBook): string[] {
  const said = chapters.flatMap(({ paragraphs, questions }) => [...paragraphs, ...answersInWords(questions)])
  return [...new Set(said.flatMap((text) => tokens(text).flatMap(({ word }) => word ?? [])))]
}
