import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import type { Page } from '@playwright/test'

/** What each recording says, by the end of its address. A letter sound is written "/k/", and a word sounded out "/k-a-t/". */
const recorded = new Map<string, string>()
const clips = JSON.parse(readFileSync('src/voice/clips.json', 'utf8')) as Record<string, string>
for (const row of execFileSync('node', ['scripts/voice-list.mjs'], { encoding: 'utf8' }).trim().split('\n')) {
  const [key = '', text = ''] = row.split('\t')
  if (clips[key]) recorded.set(clips[key], /^(sound|smooth)\//.test(key) ? `/${key.slice(key.indexOf('/') + 1)}/` : text)
}

interface FakeVoice {
  spoken: () => Promise<string[]>
  silence: (on: boolean) => Promise<void>
  hang: (on: boolean) => Promise<void>
  /** Holds each word that is being sounded out this many milliseconds in. `null` lets it finish. */
  stopAt: (milliseconds: number | null) => Promise<void>
  /** Never finishes saying this word by itself. */
  holdOn: (word: string) => Promise<void>
}

/** Test browsers have no voice, so this one speaks at once. `spoken` lists what the child was told. */
export async function giveVoice(page: Page): Promise<FakeVoice> {
  await page.addInitScript(() => {
    let waiting: ReturnType<typeof setTimeout> | undefined
    const state = { spoken: [] as string[], silent: false, hanging: false, stopAt: null as number | null, holdOn: '' }
    Object.assign(window, { fakeVoice: state })
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        cancel() {
          clearTimeout(waiting)
        },
        speak(utterance: SpeechSynthesisUtterance) {
          if (utterance.text === '') return
          waiting = setTimeout(() => {
            if (state.silent) return utterance.onerror?.(new Event('error') as SpeechSynthesisErrorEvent)
            state.spoken.push(utterance.text)
            utterance.onstart?.(new Event('start') as SpeechSynthesisEvent)
            utterance.onend?.(new Event('end') as SpeechSynthesisEvent)
          }, 5)
        },
      },
    })
    // Nothing is really loaded. Loading a recording and dropping it at once now and then crashes the part of Safari's engine
    // that also carries React's own messages, and then the page stops changing.
    const sources = new WeakMap<HTMLMediaElement, string>()
    Object.defineProperty(HTMLMediaElement.prototype, 'src', {
      get() {
        return sources.get(this) ?? ''
      },
      set(url: string) {
        sources.set(this, new URL(url, location.href).href)
      },
    })
    HTMLMediaElement.prototype.play = function () {
      // The silent clip that wakes the voice up.
      if (this.src.startsWith('data:')) return Promise.resolve()
      // As on an iPad that holds the sound back: no error, and nothing to hear.
      if (state.hanging) return new Promise(() => {})
      setTimeout(() => {
        if (state.silent) return this.onerror?.(new Event('error'))
        state.spoken.push(this.src.replace(/^.*\/voice\//, ''))
        this.onplaying?.(new Event('playing'))
        const end = () => {
          if (state.stopAt !== null && this.src.includes('/smooth/')) return void setTimeout(end, 5)
          if (state.holdOn && this.src.includes(`/word/${state.holdOn}.`)) return void setTimeout(end, 5)
          this.onended?.(new Event('ended'))
        }
        end()
      }, 5)
      return Promise.resolve()
    }
    Object.defineProperty(HTMLMediaElement.prototype, 'currentTime', { get: () => (state.stopAt ?? 0) / 1000 })
  })
  type Fake = { fakeVoice: { spoken: string[]; silent: boolean; hanging: boolean; stopAt: number | null; holdOn: string } }
  return {
    spoken: async () => {
      const spoken = await page.evaluate(() => (window as unknown as Fake).fakeVoice.spoken)
      return spoken.map((one) => recorded.get(one) ?? one)
    },
    silence: (on) => page.evaluate((silent) => void ((window as unknown as Fake).fakeVoice.silent = silent), on),
    hang: (on) => page.evaluate((hanging) => void ((window as unknown as Fake).fakeVoice.hanging = hanging), on),
    stopAt: (at) => page.evaluate((stopAt) => void ((window as unknown as Fake).fakeVoice.stopAt = stopAt), at),
    holdOn: (word) => page.evaluate((holdOn) => void ((window as unknown as Fake).fakeVoice.holdOn = holdOn), word),
  }
}
