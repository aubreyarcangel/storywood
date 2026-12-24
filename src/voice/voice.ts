import type { SoundId } from '../content/sounds'
import { clips } from './clips'
import { clipKey, type Speech } from './speech'

/**
 * How it went. `unheard` means the child heard nothing or only part of it, so a question asked this way must not be
 * scored. `cut` means something else was said instead.
 */
export type Heard = 'heard' | 'unheard' | 'cut'

/** Longer than this without a sound, and the child is not hearing it. */
const SILENCE_MS = 2500
/** Longer than any recording. */
const LONGEST_CLIP_MS = 15_000

// iPads allow one audio element to keep playing once a tap has started it, but not a new one each time.
let player: HTMLAudioElement | undefined
// Kept here because some browsers drop an utterance nobody holds, and then never say that it ended.
let utterance: SpeechSynthesisUtterance | undefined
let turn = 0
let stopCurrent: (() => void) | undefined
let started = 0

/** How many times anything has begun to sound. It tells whether the iPad is giving sound since some moment. */
export const soundsStarted = (): number => started

/** A tenth of a second of nothing. */
const SILENT_CLIP = `data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACA${'gICA'.repeat(266)}gA==`

/**
 * iPads stay silent until a tap has started each kind of sound, and a question is asked a moment after the tap, which is
 * too late. So the first taps anywhere start both with nothing to hear. Call this once, when the app opens.
 */
export function wakeOnFirstTap(): void {
  const wake = () => {
    if (stopCurrent) return
    if ('speechSynthesis' in window) speechSynthesis.speak(new SpeechSynthesisUtterance(''))
    player ??= new Audio()
    player.src = SILENT_CLIP
    player.play().then(
      () => removeEventListener('click', wake, true),
      () => {},
    )
  }
  addEventListener('click', wake, true)
}

/** Stops talking when the app goes out of sight. A question that was being asked counts as unheard. */
export function stopWhenHidden(): void {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopCurrent?.()
  })
}

/** Says these one after another. Whatever was being said stops. */
export async function say(...speech: readonly Speech[]): Promise<Heard> {
  hush()
  // Nobody is there to hear it.
  if (document.hidden) return 'unheard'
  const mine = turn
  for (const one of speech) {
    const heard = await sayOne(one)
    if (mine !== turn) return 'cut'
    if (!heard) return 'unheard'
  }
  return 'heard'
}

/** Whether anything can say this. A letter sound with no recording cannot be said. */
export const canSay = (speech: Speech): boolean => speech.kind !== 'sound' || clipKey(speech) in clips

/** Stops talking. */
export function hush(): void {
  turn += 1
  stopCurrent?.()
}

function sayOne(speech: Speech): Promise<boolean> {
  const clip = clips[clipKey(speech)]
  if (clip) return playClip(clip)
  // The device's voice reads a letter sound as a letter name, which would teach the wrong thing. Better to say nothing.
  return speech.kind === 'sound' ? Promise.resolve(false) : playPieces(speech.text)
}

/** Sounds as lines write them. The device's voice would read "aaa" as three letter names. */
const RESPELLED: Readonly<Record<string, SoundId>> = { aaa: 'a', shhh: 'sh', zzz: 'z', vvv: 'v', uh: 'uh', eh: 'e', oo: 'oo' }

/** STAND-IN until lines are recorded whole: the device's voice, with a recording for each sound inside the line. */
async function playPieces(text: string): Promise<boolean> {
  const mine = turn
  for (const piece of text.split(/\b(aaa|shhh|zzz|vvv|uh|eh|oo)\b/)) {
    if (!/[a-z0-9]/i.test(piece)) continue
    const sound = RESPELLED[piece]
    const clip = sound && clips[clipKey({ kind: 'sound', sound })]
    if (!(await (clip ? playClip(clip) : playDeviceVoice(piece))) || mine !== turn) return false
  }
  return true
}

function playClip(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    const audio = (player ??= new Audio())
    let ending: ReturnType<typeof setTimeout> | undefined
    const finish = once((heard: boolean) => {
      clearTimeout(silence)
      clearTimeout(ending)
      audio.onplaying = audio.onended = audio.onerror = null
      stopCurrent = undefined
      resolve(heard)
    })
    // Stopped, so that a slow recording does not start after the app has given up on it.
    const silence = setTimeout(() => stopCurrent?.(), SILENCE_MS)
    stopCurrent = () => {
      audio.pause()
      finish(false)
    }
    audio.onplaying = () => {
      started += 1
      clearTimeout(silence)
      clearTimeout(ending)
      // Locking an iPad or taking a call can pause a recording for good. The child then has to be able to ask again.
      ending = setTimeout(() => stopCurrent?.(), LONGEST_CLIP_MS)
    }
    audio.onended = () => finish(true)
    audio.onerror = () => finish(false)
    audio.src = url
    audio.play().catch(() => finish(false))
  })
}

function playDeviceVoice(text: string): Promise<boolean> {
  return new Promise((resolve) => {
    if (!('speechSynthesis' in window)) return resolve(false)
    utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-US'
    utterance.rate = 0.85
    let ending: ReturnType<typeof setTimeout> | undefined
    const finish = once((heard: boolean) => {
      clearTimeout(silence)
      clearTimeout(ending)
      stopCurrent = undefined
      resolve(heard)
    })
    const silence = setTimeout(() => {
      finish(false)
      speechSynthesis.cancel()
    }, SILENCE_MS)
    stopCurrent = () => {
      finish(false)
      speechSynthesis.cancel()
    }
    utterance.onstart = () => {
      started += 1
      clearTimeout(silence)
      // Some browsers never say that it ended. This is far longer than the words take.
      ending = setTimeout(() => finish(true), 4000 + text.length * 200)
    }
    utterance.onend = () => finish(true)
    utterance.onerror = () => finish(false)
    speechSynthesis.speak(utterance)
  })
}

function once<T>(run: (value: T) => void): (value: T) => void {
  let done = false
  return (value) => {
    if (done) return
    done = true
    run(value)
  }
}
