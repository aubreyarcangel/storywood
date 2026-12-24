/**
 * One soft wooden note, for a right answer. It is made here and not recorded, so that it can sound under the voice, which has the one
 * audio element that an iPad lets the app keep. It is no longer or louder than the beep that Spell Book makes there.
 */
const PITCH = 784
const LASTS = 0.08
const LOUDNESS = 0.06
/** Later than this, the note would belong to nothing on the screen. */
const TOO_LATE_MS = 300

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
        // A device without it goes on without a note.
      }
    },
    true,
  )
}

export function chime(): void {
  if (!context || document.hidden) return
  const now = context
  if (now.state === 'running') return knock(now)
  // The answer was the first tap since the iPad was locked, and that tap is still waking the sound.
  const asked = Date.now()
  now.resume().then(
    () => Date.now() - asked < TOO_LATE_MS && knock(now),
    () => {},
  )
}

/** It starts at once and dies away, as a struck block of wood does. */
function knock(on: AudioContext) {
  const at = on.currentTime
  const note = on.createOscillator()
  const volume = on.createGain()
  note.type = 'sine'
  note.frequency.value = PITCH
  volume.gain.setValueAtTime(0, at)
  volume.gain.linearRampToValueAtTime(LOUDNESS, at + 0.004)
  volume.gain.exponentialRampToValueAtTime(0.0001, at + LASTS)
  note.connect(volume).connect(on.destination)
  note.start(at)
  note.stop(at + LASTS)
}
