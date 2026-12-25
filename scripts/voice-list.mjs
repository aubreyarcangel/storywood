// Prints everything the voice says, as "name of the recording <tab> what it says". Two uses:
//   npm run voice:list short-a                    to read what one pattern lesson says
//   npm run -s voice:list > list.tsv              everything there is, for tools/voice/record.py
// src/voice/script.ts holds the list.
import { runnerImport } from 'vite'

// The build sets this. Drafts are recorded too, so that they can be heard before they are approved.
globalThis.__SHOW_DRAFTS__ = true
const load = async (path) => (await runnerImport(path)).module
const { fullScript, scriptFor } = await load('/src/voice/script.ts')
const { clipKey } = await load('/src/voice/speech.ts')
const { allPatterns, allSentences } = await load('/src/content/patterns.ts')

const only = allPatterns.find(({ id }) => id === process.argv[2])
if (process.argv[2] && !only) throw new Error(`There is no pattern called "${process.argv[2]}"`)
const said = only ? scriptFor(only, allSentences.find(({ id }) => id === only.sentence)) : fullScript().all

const nameOf = (one) => one.text ?? (one.sounds ? `${one.kind === 'beat' ? 'the beat' : 'sounded out:'} ${one.sounds.join(' ')}` : `the sound ${one.sound}`)
for (const one of said) console.log(`${clipKey(one)}\t${nameOf(one)}`)
