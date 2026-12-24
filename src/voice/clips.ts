import { SOUNDS } from '../content/sounds'

/**
 * Where each recording lives, by its `clipKey`. The chosen voice adds its words and lines here. Until then the device's
 * own voice says them, and only the letter sounds are recorded (see `public/voice/stand-in/README.md`).
 */
const NOT_RECORDED = ['uu', 'dh', 'zh']

export const clips: Readonly<Record<string, string>> = Object.fromEntries(
  Object.keys(SOUNDS)
    .filter((sound) => !NOT_RECORDED.includes(sound))
    .map((sound) => [`sound/${sound}`, `${import.meta.env.BASE_URL}voice/stand-in/sounds/${sound}.mp3`]),
)
