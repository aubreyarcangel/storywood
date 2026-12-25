import recorded from './clips.json'
import starts from './smooth.json'

/**
 * Where each recording lives, by its `clipKey`. `tools/voice/record.py` writes the list. The device's own voice says
 * a word or a line that is not in it. It cannot say a letter sound, or sound a word out.
 */
export const clips: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(recorded).map(([key, path]) => [key, `${import.meta.env.BASE_URL}voice/${path}`]),
)

/** When each sound starts in a word sounded out in one stretch, in milliseconds, by its `clipKey`. */
export const soundStarts: Readonly<Record<string, readonly number[]>> = starts
