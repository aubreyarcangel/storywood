import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { expect, type Page } from '@playwright/test'

/** What each recording says, by the end of its address. A letter sound is written "/k/", and a word sounded out "/k-a-t/". */
const recorded = new Map<string, string>()
const clips = JSON.parse(readFileSync('src/voice/clips.json', 'utf8')) as Record<string, string>
for (const row of execFileSync('node', ['scripts/voice-list.mjs'], { encoding: 'utf8' }).trim().split('\n')) {
  const [key = '', text = ''] = row.split('\t')
  if (clips[key]) recorded.set(clips[key], /^(sound|smooth)\//.test(key) ? `/${key.slice(key.indexOf('/') + 1)}/` : text)
}

interface FakeVoice {
  spoken: () => Promise<string[]>
  /** When each of them started, in milliseconds. */
  startedAt: () => Promise<number[]>
  /** `true` for no sound at all, or part of a recording's address when only that one will not play. */
  silence: (on: boolean | string) => Promise<void>
  hang: (on: boolean) => Promise<void>
  /** While on, a recording starts and does not end, as when a child acts partway through it. */
  hold: (on: boolean) => Promise<void>
  /** Holds each word that is being sounded out this many milliseconds in. `null` lets it finish. */
  stopAt: (milliseconds: number | null) => Promise<void>
  /** Never finishes saying this word by itself, or the recording with this in its address, such as "/line/first.". */
  holdOn: (word: string) => Promise<void>
  /** Pauses what is being said, as an iPad does when a call or the microphone takes the sound. It never ends after that. */
  interrupt: () => Promise<void>
}

/**
 * Test browsers have no voice, so this one speaks at once. `spoken` lists what the child was told.
 * A test fails if the app says a word or a line that has no recording, because the device's own voice would read it. Either it is
 * not in `src/voice/script.ts`, or it is there and nobody has recorded it yet.
 */
export async function giveVoice(page: Page): Promise<FakeVoice> {
  await page.exposeFunction('saidWithoutRecording', (text: string) => expect.soft(text, 'said by the device, because it has no recording').toBe(''))
  await page.addInitScript(() => {
    let waiting: ReturnType<typeof setTimeout> | undefined
    const state = { spoken: [] as string[], startedAt: [] as number[], silent: false as boolean | string, hanging: false, holding: false, plays: 0, stopAt: null as number | null, holdOn: '' }
    Object.assign(window, { fakeVoice: state })
    Object.defineProperty(window, 'speechSynthesis', {
      value: {
        cancel() {
          clearTimeout(waiting)
        },
        speak(utterance: SpeechSynthesisUtterance) {
          if (utterance.text === '') return
          void (window as unknown as { saidWithoutRecording: (text: string) => Promise<void> }).saidWithoutRecording(utterance.text)
          waiting = setTimeout(() => {
            if (state.silent === true) return utterance.onerror?.(new Event('error') as SpeechSynthesisErrorEvent)
            state.spoken.push(utterance.text)
            state.startedAt.push(performance.now())
            utterance.onstart?.(new Event('start') as SpeechSynthesisEvent)
            utterance.onend?.(new Event('end') as SpeechSynthesisEvent)
          }, 5)
        },
      },
    })
    // Nothing is fetched ahead either, so every recording is played by its own address. e2e/voice.spec.ts plays the real ones.
    const realFetch = window.fetch
    window.fetch = (what, how) => (String(what).includes('/voice/') ? Promise.reject(new TypeError('No recordings here')) : realFetch(what, how))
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
    // The one that is being said. The app has a single player.
    let pause = () => {}
    Object.assign(state, {
      interrupt() {
        state.plays += 1
        pause()
      },
    })
    HTMLMediaElement.prototype.play = function () {
      // The silent clip that wakes the voice up.
      if (this.src.startsWith('data:')) return Promise.resolve()
      // As on an iPad that holds the sound back: no error, and nothing to hear.
      if (state.hanging) return new Promise(() => {})
      const mine = (state.plays += 1)
      pause = () => void this.onpause?.(new Event('pause'))
      setTimeout(() => {
        if (typeof state.silent === 'string' ? this.src.includes(state.silent) : state.silent) return this.onerror?.(new Event('error'))
        state.spoken.push(this.src.replace(/^.*\/voice\//, ''))
        state.startedAt.push(performance.now())
        this.onplaying?.(new Event('playing'))
        const end = () => {
          // Something else plays now.
          if (mine !== state.plays) return
          if (state.holding) return void setTimeout(end, 5)
          if (state.stopAt !== null && this.src.includes('/smooth/')) return void setTimeout(end, 5)
          if (state.holdOn && this.src.includes(state.holdOn.includes('/') ? state.holdOn : `/word/${state.holdOn}.`)) return void setTimeout(end, 5)
          this.onended?.(new Event('ended'))
        }
        end()
      }, 5)
      return Promise.resolve()
    }
    Object.defineProperty(HTMLMediaElement.prototype, 'currentTime', { get: () => (state.stopAt ?? 0) / 1000 })
  })
  type Fake = { fakeVoice: { spoken: string[]; startedAt: number[]; silent: boolean | string; hanging: boolean; holding: boolean; stopAt: number | null; holdOn: string; interrupt: () => void } }
  return {
    spoken: async () => {
      const spoken = await page.evaluate(() => (window as unknown as Fake).fakeVoice.spoken)
      return spoken.map((one) => recorded.get(one) ?? one)
    },
    startedAt: () => page.evaluate(() => (window as unknown as Fake).fakeVoice.startedAt),
    silence: (on) => page.evaluate((silent) => void ((window as unknown as Fake).fakeVoice.silent = silent), on),
    hang: (on) => page.evaluate((hanging) => void ((window as unknown as Fake).fakeVoice.hanging = hanging), on),
    hold: (on) => page.evaluate((holding) => void ((window as unknown as Fake).fakeVoice.holding = holding), on),
    stopAt: (at) => page.evaluate((stopAt) => void ((window as unknown as Fake).fakeVoice.stopAt = stopAt), at),
    holdOn: (word) => page.evaluate((holdOn) => void ((window as unknown as Fake).fakeVoice.holdOn = holdOn), word),
    interrupt: () => page.evaluate(() => (window as unknown as Fake).fakeVoice.interrupt()),
  }
}
