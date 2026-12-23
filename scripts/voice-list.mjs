// Prints everything the voice says in the pattern lessons, as "name of the recording <tab> what it says".
// Give a pattern's id to see only that one: npm run voice:list short-a
import { runnerImport } from 'vite'

const { module: content } = await runnerImport('/src/content/patterns.ts')
const { module: script } = await runnerImport('/src/voice/script.ts')
const { module: speech } = await runnerImport('/src/voice/speech.ts')

const only = process.argv[2]
const lines = new Map()
for (const pattern of content.allPatterns.filter(({ id }) => !only || id === only)) {
  const sentence = content.allSentences.find(({ id }) => id === pattern.sentence)
  for (const one of script.scriptFor(pattern, sentence)) lines.set(speech.clipKey(one), one.text ?? `the sound ${one.sound}`)
}
for (const [key, text] of lines) console.log(`${key}\t${text}`)
