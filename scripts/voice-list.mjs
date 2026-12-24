// Prints everything the voice says, as "name of the recording <tab> what it says". Two uses:
//   npm run voice:list short-a                    to read what one pattern lesson says
//   npm run -s voice:list > list.tsv              everything there is, for tools/voice/record.py
import { runnerImport } from 'vite'

// The build sets this. Drafts are recorded too, so that they can be heard before they are approved.
globalThis.__SHOW_DRAFTS__ = true
const load = async (path) => (await runnerImport(path)).module
const { allPatterns, allSentences } = await load('/src/content/patterns.ts')
const { scriptFor } = await load('/src/voice/script.ts')
const { clipKey, sayLine, saySmooth, saySound } = await load('/src/voice/speech.ts')

const only = process.argv[2]
const said = allPatterns
  .filter(({ id }) => !only || id === only)
  .flatMap((pattern) => scriptFor(pattern, allSentences.find(({ id }) => id === pattern.sentence)))

if (!only) {
  const { SOUNDS } = await load('/src/content/sounds.ts')
  const { checkLines, line, mixLines, sentenceLines } = await load('/src/content/lines.ts')
  const { buildLines } = await load('/src/content/building.ts')
  const { allPieces } = await load('/src/content/pieces.ts')
  const { allStories, lines: storyLines } = await load('/src/content/stories.ts')
  const { spelled } = await load('/src/content/spellings.ts')
  const { allTrickyWordPractice } = await load('/src/content/tricky-word-practice.ts')
  const { default: words } = await load('/content/words.json')
  const { default: meanings } = await load('/content/word-meanings.json')
  const { default: tricky } = await load('/content/tricky-words.json')
  const { whoChoices, relationChoices, placeChoices, sillyHalves } = await load('/src/activities/sentence/silly.ts')

  const usable = { who: allPieces.who.filter(({ silly }) => silly), places: allPieces.places.filter(({ silly }) => silly) }
  const silly = whoChoices(usable).flatMap((who) =>
    relationChoices(usable, who).flatMap((relation) =>
      placeChoices(usable, { who, relation }).flatMap((place) => sillyHalves({ who, relation, place })),
    ),
  )
  const everyWord = [...Object.keys(words), ...tricky.words.map(({ word }) => word)]
  said.push(
    ...Object.keys(SOUNDS).map(saySound),
    ...everyWord.map((text) => ({ kind: 'word', text })),
    // Every word is sounded out in one stretch, and so is each try that does not make a word.
    ...everyWord.map((text) => saySmooth(spelled(text).parts.map(({ sound }) => sound))),
    ...allPatterns.flatMap(({ otherSound }) => (otherSound?.words ?? []).map(({ firstTry }) => saySmooth(firstTry))),
    ...[
      ...tricky.words.map(({ line }) => line),
      ...meanings.words.map(({ line }) => line),
      ...allSentences.map(({ text }) => text),
      ...Object.values(checkLines),
      mixLines.begin,
      ...allTrickyWordPractice.flatMap(({ tricky: { word }, others, spelling }) => [
        ...['pairAsk', 'yes', ...(spelling ? ['spellAsk'] : [])].map((name) => line(name, word)),
        ...others.map((other) => line('pairMiss', other)),
      ]),
      ...Object.entries(storyLines).filter(([name, line]) => name !== 'approval' && !line.includes('{')).map(([, line]) => line),
      ...allStories.flatMap(({ title, pages, questions }) => [
        title,
        ...pages.map(({ text }) => text),
        ...questions.map(({ ask }) => ask),
      ]),
      ...Object.values(sentenceLines),
      ...Object.values(buildLines),
      ...silly,
    ].map(sayLine),
  )
}

const list = new Map(said.map((one) => [clipKey(one), one.text ?? (one.sounds ? `sounded out: ${one.sounds.join(' ')}` : `the sound ${one.sound}`)]))
for (const [key, text] of list) console.log(`${key}\t${text}`)
