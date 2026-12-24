/**
 * Soft wooden notes, for a right answer. They are made here and not recorded, so that they can sound under the voice, which has the one
 * audio element that an iPad lets the app keep.
 */
export type Tune = 'answer' | 'finish'

/** Each note's pitch, in hertz. They go up: C, E, G, and on to the next C and E. */
const TUNES: Record<Tune, readonly number[]> = { answer: [523, 659, 784], finish: [523, 659, 784, 1047, 1319] }
const BETWEEN_NOTES = 0.08
const RINGS_FOR = 0.4
/** Well under the voice, which is saying the word at the same time. */
const LOUDNESS = 0.09

let context: AudioContext | undefined

/** An iPad lets sound start only in a tap, and stops it again after a call or a lock. So every tap sees to it. Call this once, when the app opens. */
export function readyChimeOnTap(): void {
  addEventListener(
    'click',
    () => {
      try {
        context ??= new AudioContext()
        if (context.state !== 'running') context.resume().catch(() => {})
      } catch {
        // A device without it goes on without a chime.
      }
    },
    true,
  )
}

/** Later than this, a chime would belong to nothing on the screen. */
const TOO_LATE_MS = 300

export function chime(tune: Tune): void {
  if (!context || document.hidden) return
  const now = context
  if (now.state === 'running') return ring(now, tune)
  // The answer was the first tap since the iPad was locked, and that tap is still waking the sound.
  const asked = Date.now()
  now.resume().then(
    () => Date.now() - asked < TOO_LATE_MS && ring(now, tune),
    () => {},
  )
}

function ring(context: AudioContext, tune: Tune) {
  for (const [i, pitch] of TUNES[tune].entries()) {
    const at = context.currentTime + i * BETWEEN_NOTES
    strike(context, pitch, at, LOUDNESS, RINGS_FOR)
    // The knock of the mallet: four times as high, and gone at once. It is what makes this sound like wood.
    strike(context, pitch * 4, at, LOUDNESS / 4, RINGS_FOR / 5)
  }
}

function strike(on: AudioContext, pitch: number, at: number, loudness: number, seconds: number) {
  const note = on.createOscillator()
  const volume = on.createGain()
  note.frequency.value = pitch
  volume.gain.setValueAtTime(0, at)
  volume.gain.linearRampToValueAtTime(loudness, at + 0.005)
  volume.gain.exponentialRampToValueAtTime(0.0001, at + seconds)
  note.connect(volume).connect(on.destination)
  note.start(at)
  note.stop(at + seconds)
}
