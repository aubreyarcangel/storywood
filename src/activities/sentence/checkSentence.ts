import type { Picture, Pieces, Sentence } from '../../content/types'

export function pictureKey(picture: Picture): string {
  return picture.kind === 'drawn' ? picture.id : `${picture.who} ${picture.relation} ${picture.place}`
}

/** Every way a sentence breaks the content rules in docs/activities/sentence.md. Empty means it is sound. */
export function checkSentence(sentence: Sentence, pieces: Pieces): string[] {
  const problems: string[] = []
  const words = sentence.words.map(({ text }) => text.toLowerCase())
  const count = (word: string) => words.filter((one) => one === word).length

  if (sentence.patternWords.length === 0) problems.push('no word uses the pattern')
  for (const word of [...sentence.patternWords, ...sentence.trickyWords.map(({ word }) => word.text.toLowerCase())]) {
    if (count(word) === 0) problems.push(`"${word}" is not in the sentence`)
  }

  if (sentence.wrong.length !== 3) problems.push(`needs 3 wrong pictures, has ${sentence.wrong.length}`)
  for (const { from, to } of sentence.wrong) {
    if (count(from) !== 1) problems.push(`"${from}" must be in the sentence exactly once`)
    if (from === to) problems.push(`"${from}" becomes itself`)
  }
  // Children call one animal *it* too, so a picture of one also fits.
  if (/^it('s)?$/.test(words[0] ?? '')) {
    for (const { to, picture } of sentence.wrong) {
      if (/^s?he('s)?$/.test(to)) problems.push(`the picture for "${to}" also fits "${words[0]}": ${pictureKey(picture)}`)
    }
  }
  const changed = new Set(sentence.wrong.map(({ from }) => from))
  if (changed.size < 2) problems.push('only one word ever changes, so the rest need not be read')
  if (!sentence.patternWords.some((word) => changed.has(word))) problems.push('no wrong picture changes a pattern word')

  // A dog smelling a cake didn't pick the rose either. Only another animal, or the word with n't, makes such a picture wrong.
  const notAt = words.findIndex((word) => word === 'not' || word.endsWith("n't"))
  for (const { from, to } of sentence.wrong) {
    if (notAt >= 0 && words.indexOf(from) > notAt) problems.push(`"${from}" becomes "${to}" after a not, so its picture could be right too`)
  }

  const pictures = [sentence.picture, ...sentence.wrong.map(({ picture }) => picture)]
  if (new Set(pictures.map(pictureKey)).size !== pictures.length) problems.push('two of the pictures are the same')
  for (const picture of pictures) problems.push(...checkPicture(picture, pieces))
  return problems
}

function checkPicture(picture: Picture, pieces: Pieces): string[] {
  if (picture.kind === 'drawn') return []
  // *wet-cat* is the piece *cat*, so it may go wherever a cat may.
  const isPiece = (id: string) => (piece: { id: string }) => piece.id === id || id.endsWith(`-${piece.id}`)
  const who = pieces.who.find(isPiece(picture.who))
  const place = pieces.places.find(isPiece(picture.place))
  if (!who) return [`there is no piece called "${picture.who}"`]
  if (picture.relation === 'has') {
    return place || pieces.who.some(isPiece(picture.place)) ? [] : [`there is no piece called "${picture.place}"`]
  }
  if (!place) return [`there is no place called "${picture.place}"`]
  return place[picture.relation].includes(who.kind) ? [] : [`"${pictureKey(picture)}" may not be shown`]
}
