import { findPlace, findWho, mayBe } from './places'
import { wordsOf, type Picture, type Pieces, type Sentence } from './types'

/** Every way a sentence breaks the content rules in docs/activities/sentence.md. Empty means it is sound. */
export function checkSentence(sentence: Sentence, pieces: Pieces): string[] {
  const problems: string[] = []
  const words = wordsOf(sentence.text)
  const count = (word: string) => words.filter((w) => w === word.toLowerCase()).length

  if (!sentence.needs.includes(sentence.pattern)) problems.push('needs must include its own pattern')
  if (sentence.patternWords.length === 0) problems.push('no word uses the pattern')
  for (const word of [...sentence.patternWords, ...sentence.trickyWords]) {
    if (count(word) === 0) problems.push(`"${word}" is not in the sentence`)
  }

  if (sentence.wrong.length !== 3) problems.push(`needs 3 wrong pictures, has ${sentence.wrong.length}`)
  for (const { from, to } of sentence.wrong) {
    if (count(from) !== 1) problems.push(`"${from}" must be in the sentence exactly once`)
    if (wordsOf(to).length !== 1) problems.push(`"${from}" must become one word, not "${to}"`)
    if (from.toLowerCase() === to.toLowerCase()) problems.push(`"${from}" becomes itself`)
  }
  const changed = new Set(sentence.wrong.map(({ from }) => from.toLowerCase()))
  if (changed.size < 2) problems.push('the wrong pictures must change at least two different words')
  if (!sentence.patternWords.some((word) => changed.has(word.toLowerCase()))) {
    problems.push('no wrong picture changes a word that uses the pattern')
  }

  const pictures = [sentence.picture, ...sentence.wrong.map(({ picture }) => picture)]
  if (new Set(pictures.map(pictureKey)).size !== pictures.length) problems.push('two of the pictures are the same')
  for (const picture of pictures) problems.push(...checkPicture(picture, pieces))
  return problems
}

export function pictureKey(picture: Picture): string {
  return picture.kind === 'drawn' ? picture.id : `${picture.who} ${picture.relation} ${picture.place}`
}

function checkPicture(picture: Picture, pieces: Pieces): string[] {
  if (picture.kind === 'drawn') return []
  const who = findWho(pieces, picture.who)
  const place = findPlace(pieces, picture.place)
  if (!who) return [`there is no piece called "${picture.who}"`]
  if (!place) return [`there is no place called "${picture.place}"`]
  return mayBe(who, picture.relation, place) ? [] : [`"${pictureKey(picture)}" may not be shown`]
}
